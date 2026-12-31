import { Schema, model } from "mongoose";

// Short-lived lock on one room. Primary key: _id (the room key), so MongoDB allows only one lock per room.
const roomLockSchema = new Schema(
    {
        _id: { type: String, required: true },
        token: { type: String, required: true },
        expiresAt: { type: Date, required: true },
    },
    { versionKey: false }
);

export const RoomLockModel = model("RoomLock", roomLockSchema, "room_locks");
