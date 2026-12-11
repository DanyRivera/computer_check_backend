import { Request, Response, NextFunction } from "express";
import z from "zod"
import { sendError } from "../utils/apiResponse.ts";

const idSchema = z.coerce
    .number({error: "Id no válido"})
    .int("Id no válido")
    .positive("Id no válido")

export const validateId = (req: Request, res: Response, next: NextFunction) => {
    const result = idSchema.safeParse(req.params.id);

    if(!result.success) {
        return sendError(res, "Id no válido", 400);
    }

    next();
}