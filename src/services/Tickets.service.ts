import { eq } from "drizzle-orm"
import db from "../config/db.ts"
import { computerModel } from "../models/computer.model.ts"
import { ticketModel } from "../models/tickets.model.ts"
import { AppError } from "../utils/AppError.ts"

export class TicketsService {

    static openTicket = async (computer_id: number) => {
        const [computer] = await db
            .select({ id: computerModel.id, status: computerModel.status })
            .from(computerModel)
            .where(eq(computerModel.id, computer_id))
            .limit(1)

        //Validar si existe la computadora
        if (!computer) {
            throw new AppError("Computadora no encontrada", 404);
        }

        //Que el status NO SEA in_use o disabled
        if (computer.status === "in_use" || computer.status === "disabled") {
            throw new AppError("La computadora debe estar libre para abrir el ticket", 409);
        }

        //Guardar el ticket y actualizar computadora con TRANSACTIONS
        const newTicket = await db.transaction(async (tx) => {
            const [ticket] = await tx
                .insert(ticketModel)
                .values({
                    computer_id
                })
                .returning();

            await tx
                .update(computerModel)
                .set({
                    status: 'in_use',
                    updated_at: new Date()
                })
                .where(eq(computerModel.id, computer_id))

            return ticket
        })

        return newTicket;
    }

}