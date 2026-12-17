import { Request, Response } from "express";
import { and, asc, eq, ne, isNull } from "drizzle-orm";

import { sendError, sendSuccess } from "../utils/apiResponse.ts";
import db from "../config/db.ts";
import { computerModel } from "../models/computer.model.ts";
import { ticketModel } from "../models/tickets.model.ts";

export class ComputersController {
    static createComputer = async (req: Request, res: Response) => {
        try {
            const { number, status } = req.body;

            // Validar que ese número no exista
            const [computer] = await db
                .select({ id: computerModel.id })
                .from(computerModel)
                .where(eq(computerModel.number, number))
                .limit(1);

            if (computer) {
                return sendError(res, "Ya existe una computadora con ese número", 409);
            }

            const [newComputer] = await db
                .insert(computerModel)
                .values({
                    number,
                    status,
                })
                .returning();

            return sendSuccess(res, "Computadora creada con éxito", 201, newComputer);
        } catch (error) {
            // console.log(error);
            return sendError(res, "Hubo un error en el servidor", 500);
        }
    };

    static updateComputer = async (req: Request, res: Response) => {
        const { number, status } = req.body;
        const id = Number(req.params.id);

        try {
            const [computer] = await db
                .select({ id: computerModel.id, status: computerModel.status })
                .from(computerModel)
                .where(eq(computerModel.id, id))
                .limit(1);

            // Validar que la computadora exista
            if (!computer) {
                return sendError(res, "Computadora no encontrada", 404);
            }

            // Validar que el status no esté en in_use
            if (computer.status === "in_use") {
                return sendError(res, "No se puede editar una computadora en uso", 409);
            }

            // Si mandan number, validar que no pertenezca a otra computadora
            if (number !== undefined) {
                const [computerWithNumberInUse] = await db
                    .select({ id: computerModel.id })
                    .from(computerModel)
                    .where(and(eq(computerModel.number, number), ne(computerModel.id, id)))
                    .limit(1);

                if (computerWithNumberInUse) {
                    return sendError(res, "Ya existe una computadora con ese número", 409);
                }
            }

            const [computerUpdated] = await db
                .update(computerModel)
                .set({
                    ...(number !== undefined && { number }),
                    ...(status !== undefined && { status }),
                    updated_at: new Date(),
                })
                .where(eq(computerModel.id, id))
                .returning({
                    id: computerModel.id,
                    number: computerModel.number,
                    status: computerModel.status,
                });

            return sendSuccess(res, "Computadora actualizada correctamente", 200, computerUpdated);

        } catch (error) {
            // console.log(error);
            return sendError(res, "Hubo un error en el servidor", 500);
        }
    };

    static deleteComputer = async (req: Request, res: Response) => {
        const id = Number(req.params.id)

        try {

            const [computer] = await db
                .select({ id: computerModel.id, status: computerModel.status })
                .from(computerModel)
                .where(eq(computerModel.id, id))
                .limit(1)

            if (!computer) {
                return sendError(res, "No se ha encontrado la computadora", 404);
            }

            if (computer.status === "in_use") {
                return sendError(res, "No se puede eliminar una computadora en uso", 409);
            }

            const [deletedComputer] = await db
                .delete(computerModel)
                .where(eq(computerModel.id, id))
                .returning({
                    number: computerModel.number
                })

            return sendSuccess(res, `La computadora ${deletedComputer.number} ha sido eliminada correctamente`, 200)

        } catch (error) {
            // console.log(error)
            return sendError(res, "Hubo un error en el servidor", 500)
        }

        //Validar que exista esa computadora

    }

    static getComputers = async (req: Request, res: Response) => {
        try {

            const computers = await db
                .select({
                    id: computerModel.id,
                    number: computerModel.number,
                    status: computerModel.status,
                    created_at: computerModel.created_at,
                    updated_at: computerModel.updated_at,
                    active_ticket_id: ticketModel.id,
                    active_ticket_extra_cost: ticketModel.extra_cost
                })
                .from(computerModel)
                .leftJoin(
                    ticketModel,
                    and(
                        eq(ticketModel.computer_id, computerModel.id),
                        isNull(ticketModel.ended_at)
                    )
                )
                .orderBy(asc(computerModel.number));

            sendSuccess(res, "Computadoras obtenidas con éxito", 200, computers);

        } catch (error) {
            // console.log(error)
            return sendError(res, "Hubo un error en el servidor", 500)
        }
    }
}
