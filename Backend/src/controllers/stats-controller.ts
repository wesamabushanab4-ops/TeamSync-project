import { Router } from "express";
import * as statsService from "../services/stats-service.js";

export const statsRouter = Router();

// GET /api/stats — dashboard summary
statsRouter.get("/", async (_req, res) => {
    res.json(await statsService.getStats());
});
