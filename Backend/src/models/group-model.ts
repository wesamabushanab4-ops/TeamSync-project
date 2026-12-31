import { Schema, model, type InferSchemaType } from "mongoose";

// Development group. Primary key: _id (the group code).
const groupSchema = new Schema(
    {
        name: { type: String, required: true, trim: true, unique: true, maxlength: 50 },
    },
    { versionKey: false }
);

export type Group = InferSchemaType<typeof groupSchema>;

export const GroupModel = model("Group", groupSchema, "groups");
