import { Types } from "mongoose";
import { MeetingModel } from "../models/meeting-model.js";
import { ConflictError, NotFoundError, ValidationError } from "../utils/app-error.js";
import { meetingInputSchema, type MeetingInput } from "../utils/meeting-schema.js";
import { withRoomLock } from "../utils/room-lock.js";
import { groupExists } from "./groups-service.js";

function parseInput(body: unknown) {
    const result = meetingInputSchema.safeParse(body);
    if (!result.success) {
        const issue = result.error.issues[0];
        const code = issue.path[0] === "end" && issue.code === "custom" ? "START_AFTER_END" : "VALIDATION";
        throw new ValidationError(result.error.issues.map((i) => i.message).join(", "), code);
    }
    return result.data;
}

async function assertGroupExists(groupId: string) {
    if (!(await groupExists(groupId))) throw new NotFoundError(`Group ${groupId} not found`);
}

// A room can't host two meetings whose time ranges overlap (touching end-to-start is fine).
async function assertRoomFree(input: MeetingInput, excludeId?: string) {
    const clash = await MeetingModel.findOne({
        room: input.room,
        start: { $lt: input.end },
        end: { $gt: input.start },
        ...(excludeId && { _id: { $ne: new Types.ObjectId(excludeId) } }),
    })
        .collation({ locale: "en", strength: 2 }) // case-insensitive room match
        .populate<{ groupId: { name: string } }>("groupId", "name")
        .lean();

    if (clash) {
        throw new ConflictError(
            `${input.room} is already booked by ${clash.groupId.name} from ${clash.start.toISOString()} to ${clash.end.toISOString()}`,
            "ROOM_TAKEN",
            { room: clash.room, group: clash.groupId.name, start: clash.start, end: clash.end }
        );
    }
}

export async function getMeetingsByGroup(groupId: string) {
    await assertGroupExists(groupId);
    return MeetingModel.find({ groupId }).sort({ start: 1 }).populate("groupId", "name").lean();
}

export async function getOneMeeting(id: string) {
    const meeting = await MeetingModel.findById(id).populate("groupId", "name").lean();
    if (!meeting) throw new NotFoundError(`Meeting ${id} not found`);
    return meeting;
}

export async function addMeeting(body: unknown) {
    const input = parseInput(body);
    // New meetings may not start in the past.
    if (input.start.getTime() < Date.now()) throw new ValidationError("Start time cannot be in the past", "START_IN_PAST");
    await assertGroupExists(input.groupId);
    // The lock keeps two simultaneous requests from both finding the room free.
    return withRoomLock(input.room, async () => {
        await assertRoomFree(input);
        return MeetingModel.create(input);
    });
}

export async function updateMeeting(id: string, body: unknown) {
    // Updating a meeting that already took place is allowed.
    const input = parseInput(body);
    await assertGroupExists(input.groupId);
    if (!(await MeetingModel.exists({ _id: id }))) throw new NotFoundError(`Meeting ${id} not found`);
    return withRoomLock(input.room, async () => {
        await assertRoomFree(input, id);
        // Writes every field, so two simultaneous edits can't mix one's room with the other's time.
        const meeting = await MeetingModel.findByIdAndUpdate(id, { $set: input }, { returnDocument: "after", runValidators: true });
        if (!meeting) throw new NotFoundError(`Meeting ${id} not found`);
        return meeting;
    });
}

export async function deleteMeeting(id: string) {
    const deleted = await MeetingModel.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundError(`Meeting ${id} not found`);
}
