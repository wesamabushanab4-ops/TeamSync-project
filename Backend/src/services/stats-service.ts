import { GroupModel } from "../models/group-model.js";
import { MeetingModel } from "../models/meeting-model.js";

// Dashboard numbers: per-group counts and total booked minutes, plus the next upcoming meeting.
export async function getStats() {
    const now = new Date();

    const [perGroup, next] = await Promise.all([
        GroupModel.aggregate<{ _id: unknown; name: string; total: number; upcoming: number; minutes: number }>([
            { $lookup: { from: "meetings", localField: "_id", foreignField: "groupId", as: "meetings" } },
            {
                $project: {
                    name: 1,
                    total: { $size: "$meetings" },
                    upcoming: { $size: { $filter: { input: "$meetings", cond: { $gt: ["$$this.start", now] } } } },
                    minutes: {
                        $round: [{ $divide: [{ $sum: { $map: { input: "$meetings", in: { $subtract: ["$$this.end", "$$this.start"] } } } }, 60_000] }, 0],
                    },
                },
            },
            { $sort: { name: 1 } },
        ]),
        MeetingModel.findOne({ start: { $gt: now } }).sort({ start: 1 }).populate("groupId", "name").lean(),
    ]);

    const sum = (key: "total" | "upcoming" | "minutes") => perGroup.reduce((acc, g) => acc + g[key], 0);
    const total = sum("total");
    const upcoming = sum("upcoming");

    return {
        totals: { groups: perGroup.length, meetings: total, upcoming, past: total - upcoming, minutes: sum("minutes") },
        perGroup: perGroup.map((g) => ({ ...g, past: g.total - g.upcoming })),
        nextMeeting: next,
    };
}
