import { Router } from "express";
import { validateId } from "../middleware/validate-id.js";
import * as groupsService from "../services/groups-service.js";
import * as meetingsService from "../services/meetings-service.js";

export const groupsRouter = Router();

// GET /api/groups — all development groups
groupsRouter.get("/", async (_req, res) => {
    res.json(await groupsService.getAllGroups());
});

// GET /api/groups/:groupId/meetings — all meetings of one group
groupsRouter.get("/:groupId/meetings", validateId("groupId"), async (req, res) => {
    res.json(await meetingsService.getMeetingsByGroup(req.params.groupId as string));
});
