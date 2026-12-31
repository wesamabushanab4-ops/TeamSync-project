import { GroupModel } from "../models/group-model.js";

export function getAllGroups() {
    return GroupModel.find().sort({ name: 1 }).lean();
}

export async function groupExists(groupId: string) {
    return (await GroupModel.exists({ _id: groupId })) !== null;
}
