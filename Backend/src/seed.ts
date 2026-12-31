// Recreates meetings_db with sample groups and meetings. Run: npm run seed
import mongoose from "mongoose";
import { config } from "./config.js";
import { GroupModel } from "./models/group-model.js";
import { MeetingModel } from "./models/meeting-model.js";

const DAY = 24 * 60 * 60 * 1000;

// Returns a date `days` from today at the given hour:minute (negative days = past).
function at(days: number, hour: number, minute = 0) {
    const d = new Date(Date.now() + days * DAY);
    d.setHours(hour, minute, 0, 0);
    return d;
}

await mongoose.connect(config.mongoUri);
await Promise.all([GroupModel.deleteMany({}), MeetingModel.deleteMany({})]);

const [ui, mobile, react, backend] = await GroupModel.insertMany([
    { name: "UI Team" },
    { name: "Mobile Team" },
    { name: "React Team" },
    { name: "Backend Team" },
]);

await MeetingModel.insertMany([
    { groupId: ui._id, start: at(-7, 10), end: at(-7, 11), description: "Design system review", room: "Blue Room" },
    { groupId: ui._id, start: at(-2, 14), end: at(-2, 15, 30), description: "Usability test results", room: "New York Room" },
    { groupId: ui._id, start: at(3, 9, 30), end: at(3, 10, 15), description: "Dark mode kickoff", room: "Blue Room" },
    { groupId: mobile._id, start: at(-5, 11), end: at(-5, 12), description: "iOS release retrospective", room: "Large Board Room" },
    { groupId: mobile._id, start: at(2, 13), end: at(2, 14), description: "Push notifications planning", room: "Tel Aviv Room" },
    { groupId: mobile._id, start: at(9, 16), end: at(9, 17, 30), description: "Android performance deep-dive", room: "Blue Room" },
    { groupId: react._id, start: at(-3, 9), end: at(-3, 9, 15), description: "Daily stand-up", room: "Green Room" },
    { groupId: react._id, start: at(1, 15), end: at(1, 17), description: "Migration to React Router v7", room: "New York Room" },
    { groupId: react._id, start: at(6, 10), end: at(6, 12, 30), description: "Code review workshop", room: "Large Board Room" },
    { groupId: backend._id, start: at(-10, 12), end: at(-10, 13), description: "Database indexing review", room: "Green Room" },
    { groupId: backend._id, start: at(4, 11), end: at(4, 12, 45), description: "API security audit", room: "Large Board Room" },
]);

console.log("Seeded meetings_db: 4 groups, 11 meetings");
await mongoose.disconnect();
