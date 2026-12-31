import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { RoomLockModel } from "../models/room-lock-model.js";
import { AppError } from "./app-error.js";

const LEASE_MS = 10_000; // a lock left behind by a crashed server can be taken over after this
const WAIT_MS = 5_000; // how long a request waits for its turn
const RETRY_MS = 25;

// "Blue Room" and "blue room" are the same room, so they must share one lock.
const roomKey = (room: string) => room.trim().normalize("NFKC").toLowerCase();

const isDuplicateKey = (err: unknown) => (err as { code?: number } | null)?.code === 11000;

async function tryLock(key: string, token: string) {
    const now = Date.now();
    try {
        // Matches only an expired lock. If the lock is still held, the upsert tries to insert
        // a second document with the same _id and MongoDB rejects it with a duplicate-key error.
        await RoomLockModel.updateOne(
            { _id: key, expiresAt: { $lte: new Date(now) } },
            { $set: { token, expiresAt: new Date(now + LEASE_MS) } },
            { upsert: true }
        );
        return true;
    } catch (err) {
        if (isDuplicateKey(err)) return false;
        throw err;
    }
}

// Runs `work` while holding the room's lock, so checking a room and saving the booking
// can't interleave with another request for the same room. Other rooms are not blocked.
export async function withRoomLock<T>(room: string, work: () => Promise<T>): Promise<T> {
    const key = roomKey(room);
    const token = randomUUID();
    const deadline = Date.now() + WAIT_MS;

    while (!(await tryLock(key, token))) {
        if (Date.now() >= deadline) throw new AppError(503, `${room} is busy, please try again`, "ROOM_BUSY");
        await sleep(RETRY_MS);
    }

    try {
        return await work();
    } finally {
        // The token makes sure we only release our own lock. If releasing fails, the lock simply expires.
        await RoomLockModel.deleteOne({ _id: key, token }).catch((err) => console.error("Could not release room lock", err));
    }
}
