import { Request, Response } from "express"

import { sendError, sendSuccess } from "../utils/apiResponse.ts"
import { TicketsService } from "../services/Tickets.service.ts";
import { AppError } from "../utils/AppError.ts";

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
}