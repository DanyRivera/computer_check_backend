import { Response } from "express"

export const sendSuccess = (res: Response, message: string, statusCode = 200, data?: unknown) => {
    return res.status(statusCode).json({
        success: true,
        message,
        ...(data !== undefined && { data })
    });
}

export const sendError = (res: Response, message: string, statusCode = 500) => {
    return res.status(statusCode).json({
        success: false,
        message,
    });
}