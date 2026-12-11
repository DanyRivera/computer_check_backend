import { Request, Response } from "express";
import { and, eq, ne } from "drizzle-orm";
import db from "../config/db.ts";
import { sendError, sendSuccess } from "../utils/apiResponse.ts";
import { hashPassword, validatePassword } from "../utils/bcrypt.ts";
import { createJWT } from "../utils/jwt.ts";
import { userModel } from "../models/user.model.ts";

export class AuthController {
    static login = async (req: Request, res: Response) => {

        const { email, password } = req.body;

        try {

            //Validate is user exist
            const [user] = await db
                .select({ id: userModel.id, password: userModel.password })
                .from(userModel)
                .where(eq(userModel.email, email))
                .limit(1)

            if (!user) {
                return sendError(res, "El correo o contraseña es incorrecto", 401);
            }
            //Compare password
            const isPasswordCorrect = await validatePassword(user.password, password);
            if (!isPasswordCorrect) {
                return sendError(res, "El correo o contraseña es incorrecto", 401);
            }
            //Generate JWT
            const jwt = createJWT(user.id)

            //Return jwt
            return sendSuccess(res, "Logueado con éxito", 200, { jwt })

        } catch (error) {
            // console.log(error)
            return sendError(res, "Hubo un error en el servidor", 500);
        }


    }

    static profile = async (req: Request, res: Response) => {
        return sendSuccess(res, "Usuario obtenido con éxito", 200, req.user)
    }

    static updatePassword = async (req: Request, res: Response) => {
        const { currentPassword, newPassword } = req.body;

        if (!req.user) {
            return sendError(res, "No autorizado", 401);
        }
        const { id } = req.user;

        try {

            const [user] = await db
                .select({ password: userModel.password })
                .from(userModel)
                .where(eq(userModel.id, id))
                .limit(1);

            //Validar que el user exista y cosultando su password
            if (!user) {
                return sendError(res, "Usuario no encontrado", 404);
            }

            //Validar que el password actual es correcto
            const isPasswordCorrect = await validatePassword(user.password, currentPassword);

            if (!isPasswordCorrect) {
                return sendError(res, "La contraseña es incorrecta", 401);
            }

            //Hashear el nuevo password
            const newPasswordHashed = await hashPassword(newPassword);

            //Actualiza el password
            await db
                .update(userModel)
                .set({ password: newPasswordHashed, updated_at: new Date() })
                .where(eq(userModel.id, id))

            return sendSuccess(res, "Contraseña actualizada correctamente", 200)

        } catch (error) {
            // console.log(error);
            return sendError(res, "Hubo un error en el servidor", 500)
        }

    }

    static updateProfile = async (req: Request, res: Response) => {
        const { name, email } = req.body;

        if (!req.user) {
            return sendError(res, "No autorizado", 401);
        }
        const { id } = req.user;

        try {

            //Validar que el correo no este en uso
            const [user] = await db
                .select({ id: userModel.id })
                .from(userModel)
                .where(and(eq(userModel.email, email), ne(userModel.id, id)))
                .limit(1)

            if (user) {
                return sendError(res, "Ese correo ya esta en uso", 409);
            }

            const [updatedUser] = await db
                .update(userModel)
                .set({ name, email, updated_at: new Date() })
                .where(eq(userModel.id, id))
                .returning({
                    id: userModel.id,
                    name: userModel.name,
                    email: userModel.email,
                    is_admin: userModel.is_admin
                })
            
            return sendSuccess(res, "Perfil actualizado con éxito", 200, updatedUser)

        } catch (error) {
            // console.log(error)
            return sendError(res, "Hubo un error en el servidor", 500)
        }
    }
}

