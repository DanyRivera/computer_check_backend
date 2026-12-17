import { Request, Response } from "express"

import { sendError, sendSuccess } from "../utils/apiResponse.ts"
import { TicketsService } from "../services/Tickets.service.ts";
import { AppError } from "../utils/AppError.ts";
import { getTicketsQuerySchema } from "../schemas/tickets.schema.ts";

export class TicketsController {

    static openTicket = async (req: Request, res: Response) => {

        const { computer_id } = req.body;

        try {

            const newTicket = await TicketsService.openTicket(computer_id);
            return sendSuccess(res, "Ticket creado correctamente", 201, newTicket);

        } catch (error) {
            // console.log(error)

            if (error instanceof AppError) {
                return sendError(res, error.message, error.statusCode);
            }
            return sendError(res, "Hubo un error en el servidor", 500)
        }
    }

    static closeTicket = async (req: Request, res: Response) => {
        const { extra_cost } = req.body;
        const id = Number(req.params.id)

        try {

            const ticketClosed = await TicketsService.closeTicket(id, extra_cost);
            return sendSuccess(res, "Ticket cerrado correctamente", 200, ticketClosed);

        } catch (error) {
            // console.log(error)

            if (error instanceof AppError) {
                return sendError(res, error.message, error.statusCode);
            }
            return sendError(res, "Hubo un error en el servidor", 500)
        }
    }

    static updateTicket = async (req: Request, res: Response) => {
        const id = Number(req.params.id)

        try {

            const ticketUpdated = await TicketsService.updateTicket(id, req.body);
            return sendSuccess(res, "Ticket actualizado correctamente", 200, ticketUpdated);

        } catch (error) {
            // console.log(error)

            if (error instanceof AppError) {
                return sendError(res, error.message, error.statusCode);
            }
            return sendError(res, "Hubo un error en el servidor", 500)
        }
    }

    static deleteTicket = async (req: Request, res: Response) => {
        const id = Number(req.params.id)

        try {

            await TicketsService.deleteTicket(id);
            return sendSuccess(res, "Ticket eliminado correctamente", 200);

        } catch (error) {
            // console.log(error)

            if (error instanceof AppError) {
                return sendError(res, error.message, error.statusCode);
            }
            return sendError(res, "Hubo un error en el servidor", 500)
        }
    }

    static getTicketById = async (req: Request, res: Response) => {
        const id = Number(req.params.id)
        try {
            const ticket = await TicketsService.getTicketById(id);
            return sendSuccess(res, "Ticket obtenido con éxito", 200, ticket);
        } catch (error) {
            // console.log(error)
            if (error instanceof AppError) {
                return sendError(res, error.message, error.statusCode);
            }
            return sendError(res, "Hubo un error en el servidor", 500)
        }
    }

    static getTickets = async (req: Request, res: Response) => {

        const result = getTicketsQuerySchema.safeParse(req.query);

        if (!result.success) {
            const firstIssue = result.error.issues[0];
            return sendError(res, firstIssue?.message ?? "Filtros inválidos", 400)
        }

        const filters = { ...result.data };
  
        if (!req.user?.is_admin) {
            const today = new Intl.DateTimeFormat("en-CA", {
                timeZone: "America/Mexico_City",
            }).format(new Date()); // "YYYY-MM-DD"

            filters.from = new Date(`${today}T00:00:00-06:00`);
            filters.to = new Date(`${today}T23:59:59.999-06:00`);
        }

        try {
            const tickets = await TicketsService.getTickets(result.data);
            return sendSuccess(res, "Tickets obtenidos con éxito", 200, tickets);
        } catch (error) {
            // console.log(error)
            if (error instanceof AppError) {
                return sendError(res, error.message, error.statusCode);
            }
            return sendError(res, "Hubo un error en el servidor", 500)
        }
    }
}