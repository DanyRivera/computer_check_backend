import { asc, eq } from "drizzle-orm"
import db from "../config/db.ts"
import { computerModel } from "../models/computer.model.ts"
import { ticketModel } from "../models/tickets.model.ts"
import { AppError } from "../utils/AppError.ts"
import { priceTierModel } from "../models/priceTier.model.ts"
import { getBillableMinutes, calculateInternetCost } from "../utils/calculateCost.ts"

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

    static closeTicket = async (ticketId: number, extraCost: number = 0) => {

        const [ticket] = await db
            .select({
                id: ticketModel.id,
                started_at: ticketModel.started_at,
                ended_at: ticketModel.ended_at,
                computer_id: ticketModel.computer_id
            })
            .from(ticketModel)
            .where(eq(ticketModel.id, ticketId))
            .limit(1)

        //Validar que el ticket exista
        if (!ticket) {
            throw new AppError('El ticket no existe', 404);
        }

        if (ticket.ended_at !== null) {
            throw new AppError("Este ticket ya está cerrado", 409);
        }

        //Consultar tabla de precios
        const rawPrices = await db
            .select({ up_to_minutes: priceTierModel.up_to_minutes, price: priceTierModel.price })
            .from(priceTierModel)
            .orderBy(asc(priceTierModel.up_to_minutes));

        //Convertir prices en NUMBER
        const prices = rawPrices.map((p) => ({
            up_to_minutes: p.up_to_minutes,
            price: Number(p.price),
        }));

        //Calcular costo final
        const ended_at = new Date();
        const minutes = getBillableMinutes(ticket.started_at, ended_at);

        const internetCost = calculateInternetCost(minutes, prices);

        //Actualizar el ticket y liberar computadora con TRANSACTION
        const ticketClosed = await db.transaction(async (tx) => {
            const [ticketUpdated] = await tx
                .update(ticketModel)
                .set({
                    internet_cost: internetCost.toFixed(2),
                    extra_cost: extraCost.toFixed(2),
                    ended_at,
                    updated_at: new Date()
                })
                .where(eq(ticketModel.id, ticket.id))
                .returning()

            await tx
                .update(computerModel)
                .set({ status: 'free', updated_at: new Date() })
                .where(eq(computerModel.id, ticket.computer_id))

            return ticketUpdated;
        })

        return {
            ...ticketClosed,
            minutes,
            total_cost: Number((internetCost + extraCost).toFixed(2)),
        };
    }

}