import { Router } from "express";
import { validateId } from "../middleware/validate-id.js";
import * as meetingsService from "../services/meetings-service.js";

export const meetingsRouter = Router();

// GET /api/meetings/:id — one meeting
meetingsRouter.get("/:id", validateId("id"), async (req, res) => {
    res.json(await meetingsService.getOneMeeting(req.params.id as string));
});

// POST /api/meetings — add a meeting
meetingsRouter.post("/", async (req, res) => {
    res.status(201).json(await meetingsService.addMeeting(req.body));
});

// PUT /api/meetings/:id — update a meeting
meetingsRouter.put("/:id", validateId("id"), async (req, res) => {
    res.json(await meetingsService.updateMeeting(req.params.id as string, req.body));
});

// DELETE /api/meetings/:id — delete a meeting
meetingsRouter.delete("/:id", validateId("id"), async (req, res) => {
    await meetingsService.deleteMeeting(req.params.id as string);
    res.sendStatus(204);
});
