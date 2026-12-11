import { Request, Response, NextFunction } from "express";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken"
import db from "../config/db.ts";
import { userModel } from "../models/user.model.ts";
import { sendError } from "../utils/apiResponse.ts";
import { verifyJWT } from "../utils/jwt.ts";

export type AuthUser = {
    id: number;
    name: string;
    email: string;
    is_admin: boolean;
};

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    const bearer = req.headers.authorization;

    //Verificar que es bearer
    if (!bearer || !bearer.startsWith("Bearer ")) {
        return sendError(res, "No autorizado", 401)
    }

    const [, token] = bearer.split(" ");

    //Validando que exista el jwt en el bearer
    if (!token) {
        return sendError(res, "No autorizado", 401);
    }

    try {

        //Validando el token
        const { id } = verifyJWT(token);

        //Validar que el user exista
        const [user] = await db
            .select({
                id: userModel.id,
                name: userModel.name,
                email: userModel.email,
                is_admin: userModel.is_admin
            })
            .from(userModel)
            .where(eq(userModel.id, id))
            .limit(1);

        if (!user) {
            return sendError(res, "No autorizado", 401);
        }

        req.user = user;

        next();

    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return sendError(res, "Token inválido o expirado", 401);
        }
        // console.error(error);
        return sendError(res, "Hubo un error en el servidor", 500);
    }
}