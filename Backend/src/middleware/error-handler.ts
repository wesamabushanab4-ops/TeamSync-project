import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { AppError } from "../utils/app-error.js";

export function routeNotFound(req: Request, res: Response) {
    res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
    if (err instanceof AppError) return res.status(err.status).json({ error: err.message, code: err.code, details: err.details });
    if (err instanceof mongoose.Error.ValidationError) {
        return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(", ") });
    }
    if (err instanceof SyntaxError) return res.status(400).json({ error: "Malformed JSON body" });

    console.error(err);
    res.status(500).json({ error: "Internal server error" });
}
