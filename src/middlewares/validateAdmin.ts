import { Request, Response, NextFunction } from "express";
import { sendError } from "../utils/apiResponse.ts";

export const validateAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
        return sendError(res, "No autorizado", 401);
    }

    if (!req.user.is_admin) {
        return sendError(res, "Acceso denegado", 403);
    }

    next();
};
