import type { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { ValidationError } from "../utils/app-error.js";

// Rejects route params that are not valid MongoDB ObjectIds before they reach the database.
export function validateId(param: string) {
    return (req: Request, _res: Response, next: NextFunction) => {
        if (!isValidObjectId(req.params[param])) return next(new ValidationError(`Invalid ${param}`));
        next();
    };
}
