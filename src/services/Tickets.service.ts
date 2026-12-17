import { and, asc, desc, eq, gte, isNotNull, isNull, lte } from "drizzle-orm"
import db from "../config/db.ts"
import { SQL } from "drizzle-orm"

import { computerModel } from "../models/computer.model.ts"
import { ticketModel } from "../models/tickets.model.ts"
import { AppError } from "../utils/AppError.ts"
import { priceTierModel } from "../models/priceTier.model.ts"
import { getBillableMinutes, calculateInternetCost } from "../utils/calculateCost.ts"

type UpdateTicketType = {
    started_at?: Date;
    ended_at?: Date;
    extra_cost?: number;
}

type TicketsFiltersType = {
    status?: "open" | "closed";
    computer_id?: number;
    to?: Date;
    from?: Date;
}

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
                extra_cost: ticketModel.extra_cost,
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

        const finalExtraCost = Number(ticket.extra_cost) + extraCost;

        //Actualizar el ticket y liberar computadora con TRANSACTION
        const ticketClosed = await db.transaction(async (tx) => {
            const [ticketUpdated] = await tx
                .update(ticketModel)
                .set({
                    internet_cost: internetCost.toFixed(2),
                    extra_cost: finalExtraCost.toFixed(2),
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
            total_cost: Number((internetCost + finalExtraCost).toFixed(2)),
        };
    }

    static updateTicket = async (ticketId: number, data: UpdateTicketType) => {

        const [ticket] = await db
            .select({
                id: ticketModel.id,
                started_at: ticketModel.started_at,
                ended_at: ticketModel.ended_at,
                extra_cost: ticketModel.extra_cost,
                internet_cost: ticketModel.internet_cost
            })
            .from(ticketModel)
            .where(eq(ticketModel.id, ticketId))
            .limit(1)

        //Validar que el ticket exista
        if (!ticket) {
            throw new AppError('El ticket no existe', 404);
        }

        if (ticket.ended_at === null && data.ended_at !== undefined) {
            throw new AppError("Usa el cierre de sesión para cerrar un ticket abierto", 409);
        }

        const hoursChanged = data.started_at !== undefined || data.ended_at !== undefined;
        const newStartedAt = data.started_at ?? ticket.started_at;
        const newEndedAt = data.ended_at ?? ticket.ended_at;

        const now = new Date();

        if (newStartedAt > now) {
            throw new AppError("La hora de entrada no puede ser futura", 400);
        }

        if (newEndedAt && newEndedAt > now) {
            throw new AppError("La hora de salida no puede ser futura", 400);
        }

        if (newEndedAt && newEndedAt < newStartedAt) {
            throw new AppError("La hora de salida no puede ser anterior a la de entrada", 400);
        }

        let newInternetCost;
        if (hoursChanged && newEndedAt !== null) {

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

            const minutes = getBillableMinutes(newStartedAt, newEndedAt);
            newInternetCost = calculateInternetCost(minutes, prices);
        }

        const [ticketUpdated] = await db
            .update(ticketModel)
            .set({
                ...(data.started_at !== undefined && { started_at: data.started_at }),
                ...(data.ended_at !== undefined && { ended_at: data.ended_at }),
                ...(data.extra_cost !== undefined && { extra_cost: data.extra_cost.toFixed(2) }),
                ...(newInternetCost !== undefined && { internet_cost: newInternetCost.toFixed(2) }),
                ...(hoursChanged && { edited: true }),
                updated_at: new Date(),
            })
            .where(eq(ticketModel.id, ticketId))
            .returning();

        return ticketUpdated;
    }

    static deleteTicket = async (ticketId: number) => {

        const [ticket] = await db
            .select({
                id: ticketModel.id,
                computer_id: ticketModel.computer_id,
                ended_at: ticketModel.ended_at
            })
            .from(ticketModel)
            .where(eq(ticketModel.id, ticketId))
            .limit(1)

        if (!ticket) {
            throw new AppError("El ticket no existe", 404)
        }

        await db.transaction(async (tx) => {
            await tx.delete(ticketModel).where(eq(ticketModel.id, ticketId));

            if (ticket.ended_at === null) {
                await tx.update(computerModel).set({ status: "free", updated_at: new Date() }).where(eq(computerModel.id, ticket.computer_id))
            }
        })

    }

    static getTicketById = async (ticketId: number) => {
        const [ticket] = await db
            .select({
                id: ticketModel.id,
                internet_cost: ticketModel.internet_cost,
                extra_cost: ticketModel.extra_cost,
                started_at: ticketModel.started_at,
                ended_at: ticketModel.ended_at,
                edited: ticketModel.edited,
                computer_id: ticketModel.computer_id
            })
            .from(ticketModel)
            .where(eq(ticketModel.id, ticketId))
            .limit(1)

        if (!ticket) {
            throw new AppError("El ticket no existe", 404)
        }

        return ticket;
    }

    static getTickets = async (filters: TicketsFiltersType) => {

        // En la validación del rango:
        if (filters.from && filters.to && filters.to < filters.from) {
            throw new AppError("La fecha final no puede ser anterior a la inicial", 400);
        }

        const conditions: SQL[] = [];

        if (filters.status === "open") {
            conditions.push(isNull(ticketModel.ended_at));
        } else if (filters.status === "closed") {
            conditions.push(isNotNull(ticketModel.ended_at));
        }

        if (filters.computer_id !== undefined) {
            conditions.push(eq(ticketModel.computer_id, filters.computer_id));
        }

        if (filters.from !== undefined) {
            conditions.push(gte(ticketModel.started_at, filters.from));
        }

        if (filters.to !== undefined) {
            conditions.push(lte(ticketModel.started_at, filters.to));
        }

        const tickets = await db
            .select({
                id: ticketModel.id,
                internet_cost: ticketModel.internet_cost,
                extra_cost: ticketModel.extra_cost,
                started_at: ticketModel.started_at,
                ended_at: ticketModel.ended_at,
                edited: ticketModel.edited,
                computer_id: ticketModel.computer_id,
                computer_number: computerModel.number,
            })
            .from(ticketModel)
            .innerJoin(computerModel, eq(ticketModel.computer_id, computerModel.id))
            .where(conditions.length > 0 ? and(...conditions) : undefined)
            .orderBy(desc(ticketModel.started_at));

        return tickets;
    }
}