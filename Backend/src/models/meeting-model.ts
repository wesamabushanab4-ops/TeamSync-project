import { Schema, model, type InferSchemaType } from "mongoose";

// Meeting. Primary key: _id (the meeting code). groupId is a foreign key to the groups collection.
const meetingSchema = new Schema(
    {
        groupId: { type: Schema.Types.ObjectId, ref: "Group", required: true, index: true },
        start: { type: Date, required: true },
        end: {
            type: Date,
            required: true,
            validate: {
                validator(this: { start: Date }, end: Date) {
                    return !this.start || end > this.start;
                },
                message: "End time must be after start time",
            },
        },
        description: { type: String, required: true, trim: true, maxlength: 1000 },
        room: { type: String, required: true, trim: true, maxlength: 100 },
    },
    { versionKey: false }
);

export type Meeting = InferSchemaType<typeof meetingSchema>;

export const MeetingModel = model("Meeting", meetingSchema, "meetings");
