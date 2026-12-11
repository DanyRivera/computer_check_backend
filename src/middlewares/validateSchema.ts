import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";
import { sendError } from "../utils/apiResponse.ts";

export const validateSchema = (schema: ZodType) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            const firstIssue = result.error.issues[0];
            return sendError(res, firstIssue?.message ?? "Datos inválidos", 400)
        }

        req.body = result.data;
        next();
    }
}