// API tests. Run: npm test (uses the separate meetings_db_test database, which is wiped before each test).
import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import { app } from "../app.js";
import { GroupModel } from "../models/group-model.js";
import { MeetingModel } from "../models/meeting-model.js";
import { RoomLockModel } from "../models/room-lock-model.js";

const HOUR = 60 * 60 * 1000;
const inHours = (h: number) => new Date(Date.now() + h * HOUR).toISOString();

let groupId: string;

function meeting(overrides: Record<string, unknown> = {}) {
    return { groupId, start: inHours(24), end: inHours(25), description: "Planning", room: "Blue Room", ...overrides };
}

describe("CORS", () => {
    it("allows the localhost and loopback frontend origins", async () => {
        for (const origin of ["http://localhost:5173", "http://127.0.0.1:5173"]) {
            await request(app)
                .options("/api/groups")
                .set("Origin", origin)
                .set("Access-Control-Request-Method", "GET")
                .expect("Access-Control-Allow-Origin", origin)
                .expect(204);
        }
    });
});

before(() => mongoose.connect(process.env.TEST_MONGO_URI ?? "mongodb://127.0.0.1:27017/meetings_db_test"));
after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
});
beforeEach(async () => {
    await Promise.all([GroupModel.deleteMany({}), MeetingModel.deleteMany({}), RoomLockModel.deleteMany({})]);
    const [group] = await GroupModel.insertMany([{ name: "UI Team" }, { name: "Mobile Team" }]);
    groupId = group._id.toString();
});

describe("GET /api/groups", () => {
    it("returns all groups sorted by name", async () => {
        const res = await request(app).get("/api/groups").expect(200);
        assert.deepEqual(res.body.map((g: { name: string }) => g.name), ["Mobile Team", "UI Team"]);
    });
});

describe("GET /api/groups/:groupId/meetings", () => {
    it("returns only that group's meetings, sorted by start", async () => {
        const other = await GroupModel.findOne({ name: "Mobile Team" });
        await MeetingModel.insertMany([
            meeting({ start: inHours(50), end: inHours(51), room: "A" }),
            meeting({ start: inHours(10), end: inHours(11), room: "B" }),
            meeting({ groupId: other!._id, room: "C" }),
        ]);
        const res = await request(app).get(`/api/groups/${groupId}/meetings`).expect(200);
        assert.equal(res.body.length, 2);
        assert.deepEqual(res.body.map((m: { room: string }) => m.room), ["B", "A"]);
        assert.equal(res.body[0].groupId.name, "UI Team");
    });

    it("404s for an unknown group and 400s for a bad id", async () => {
        await request(app).get(`/api/groups/${new mongoose.Types.ObjectId()}/meetings`).expect(404);
        await request(app).get("/api/groups/abc/meetings").expect(400);
    });
});

describe("POST /api/meetings", () => {
    it("creates a meeting", async () => {
        const res = await request(app).post("/api/meetings").send(meeting()).expect(201);
        assert.ok(res.body._id);
        assert.equal(await MeetingModel.countDocuments(), 1);
    });

    it("rejects missing fields", async () => {
        const res = await request(app).post("/api/meetings").send({ groupId }).expect(400);
        assert.equal(res.body.code, "VALIDATION");
    });

    it("rejects a start time in the past", async () => {
        const res = await request(app).post("/api/meetings").send(meeting({ start: inHours(-2), end: inHours(-1) })).expect(400);
        assert.equal(res.body.code, "START_IN_PAST");
    });

    it("rejects a start time after the end time", async () => {
        const res = await request(app).post("/api/meetings").send(meeting({ start: inHours(5), end: inHours(4) })).expect(400);
        assert.equal(res.body.code, "START_AFTER_END");
    });

    it("rejects an overlapping booking of the same room (case-insensitive)", async () => {
        await request(app).post("/api/meetings").send(meeting()).expect(201);
        const res = await request(app)
            .post("/api/meetings")
            .send(meeting({ start: inHours(24.5), end: inHours(26), room: "blue room" }))
            .expect(409);
        assert.equal(res.body.code, "ROOM_TAKEN");
    });

    it("accepts only one of many simultaneous bookings of the same room", async () => {
        const responses = await Promise.all(
            Array.from({ length: 10 }, (_, i) =>
                request(app).post("/api/meetings").send(meeting({ room: i % 2 ? "Blue Room" : "blue room" }))
            )
        );
        assert.deepEqual(responses.map((r) => r.status).sort(), [201, ...Array(9).fill(409)]);
        assert.equal(await MeetingModel.countDocuments(), 1);
        assert.equal(await RoomLockModel.countDocuments(), 0);
    });

    it("takes over an expired lock left by a crashed server", async () => {
        await RoomLockModel.create({ _id: "blue room", token: "crashed", expiresAt: new Date(Date.now() - 1000) });
        await request(app).post("/api/meetings").send(meeting()).expect(201);
    });

    it("allows back-to-back bookings and other rooms at the same time", async () => {
        await request(app).post("/api/meetings").send(meeting()).expect(201);
        await request(app).post("/api/meetings").send(meeting({ start: inHours(25), end: inHours(26) })).expect(201);
        await request(app).post("/api/meetings").send(meeting({ room: "Green Room" })).expect(201);
    });

    it("404s for an unknown group", async () => {
        await request(app).post("/api/meetings").send(meeting({ groupId: new mongoose.Types.ObjectId().toString() })).expect(404);
    });
});

describe("GET / PUT / DELETE /api/meetings/:id", () => {
    it("gets one meeting", async () => {
        const created = await MeetingModel.create(meeting());
        const res = await request(app).get(`/api/meetings/${created._id}`).expect(200);
        assert.equal(res.body.description, "Planning");
    });

    it("updates a meeting, including moving it into the past", async () => {
        const created = await MeetingModel.create(meeting());
        const res = await request(app)
            .put(`/api/meetings/${created._id}`)
            .send(meeting({ start: inHours(-3), end: inHours(-2), description: "Moved" }))
            .expect(200);
        assert.equal(res.body.description, "Moved");
    });

    it("does not treat a meeting as clashing with itself when updated", async () => {
        const created = await MeetingModel.create(meeting());
        await request(app).put(`/api/meetings/${created._id}`).send(meeting({ end: inHours(26) })).expect(200);
    });

    it("accepts only one of two simultaneous updates into the same slot", async () => {
        const [a, b] = await MeetingModel.create([meeting({ room: "A" }), meeting({ room: "B" })]);
        const responses = await Promise.all([a, b].map((m) => request(app).put(`/api/meetings/${m._id}`).send(meeting())));
        assert.deepEqual(responses.map((r) => r.status).sort(), [200, 409]);
        assert.equal(await MeetingModel.countDocuments({ room: "Blue Room" }), 1);
    });

    it("rejects an update with start after end", async () => {
        const created = await MeetingModel.create(meeting());
        await request(app).put(`/api/meetings/${created._id}`).send(meeting({ start: inHours(5), end: inHours(4) })).expect(400);
    });

    it("deletes a meeting, then 404s", async () => {
        const created = await MeetingModel.create(meeting());
        await request(app).delete(`/api/meetings/${created._id}`).expect(204);
        await request(app).get(`/api/meetings/${created._id}`).expect(404);
        await request(app).delete(`/api/meetings/${created._id}`).expect(404);
    });
});

describe("GET /api/stats", () => {
    it("summarises meetings per group", async () => {
        await MeetingModel.insertMany([
            meeting(),
            meeting({ start: inHours(-5), end: inHours(-4.5), room: "Green Room" }),
        ]);
        const res = await request(app).get("/api/stats").expect(200);
        assert.deepEqual(res.body.totals, { groups: 2, meetings: 2, upcoming: 1, past: 1, minutes: 90 });
        const ui = res.body.perGroup.find((g: { name: string }) => g.name === "UI Team");
        assert.equal(ui.total, 2);
        assert.equal(res.body.nextMeeting.description, "Planning");
    });
});
