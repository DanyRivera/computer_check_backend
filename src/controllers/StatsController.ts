import { Request, Response } from "express"

import { sendSuccess, sendError } from "../utils/apiResponse.ts";
import { getSummarySchema } from "../schemas/stats.schema.ts";
import { AppError } from "../utils/AppError.ts";
import { StatsService } from "../services/Stats.service.ts";

export class StatsController {

    static getSummary = async (req: Request, res: Response) => {

        const result = getSummarySchema.safeParse(req.query);

        if (!result.success) {
            const firstIssue = result.error.issues[0];
            return sendError(res, firstIssue?.message ?? "Filtros inválidos", 400)
        }

        try {
            const data = await StatsService.getSummary(result.data);
            return sendSuccess(res, "Resumen obtenido con éxito", 200, data);
        } catch (error) {
            // console.log(error)
            if (error instanceof AppError) {
                return sendError(res, error.message, error.statusCode);
            }
            return sendError(res, "Hubo un error en el servidor", 500)
        }
    }

    static getStatsByHour = async (req: Request, res: Response) => {

        const result = getSummarySchema.safeParse(req.query);

        if (!result.success) {
            const firstIssue = result.error.issues[0];
            return sendError(res, firstIssue?.message ?? "Filtros inválidos", 400)
        }

        try {
            const data = await StatsService.getStatsByHour(result.data);
            return sendSuccess(res, "Estadísticas por hora obtenidas con éxito", 200, data);
        } catch (error) {
            // console.log(error)
            if (error instanceof AppError) {
                return sendError(res, error.message, error.statusCode);
            }
            return sendError(res, "Hubo un error en el servidor", 500)
        }
    }

    static getStatsByDay = async (req: Request, res: Response) => {

        const result = getSummarySchema.safeParse(req.query);

        if (!result.success) {
            const firstIssue = result.error.issues[0];
            return sendError(res, firstIssue?.message ?? "Filtros inválidos", 400)
        }

        try {
            const data = await StatsService.getStatsByDay(result.data);
            return sendSuccess(res, "Estadísticas por día obtenidas con éxito", 200, data);
        } catch (error) {
            // console.log(error)
            if (error instanceof AppError) {
                return sendError(res, error.message, error.statusCode);
            }
            return sendError(res, "Hubo un error en el servidor", 500)
        }
    }

    static getStatsByComputer = async (req: Request, res: Response) => {

        const result = getSummarySchema.safeParse(req.query);

        if (!result.success) {
            const firstIssue = result.error.issues[0];
            return sendError(res, firstIssue?.message ?? "Filtros inválidos", 400)
        }

        try {
            const data = await StatsService.getStatsByComputer(result.data);
            return sendSuccess(res, "Estadísticas por computadora obtenidas con éxito", 200, data);
        } catch (error) {
            // console.log(error)
            if (error instanceof AppError) {
                return sendError(res, error.message, error.statusCode);
            }
            return sendError(res, "Hubo un error en el servidor", 500)
        }
    }
}