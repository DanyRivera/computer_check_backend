import z from "zod";

export const createComputerSchema = z.object({
    number: z.number({ error: "El número de computadora es obligatorio" })
        .int("El número de computadora debe ser un entero")
        .positive("El número de computadora debe ser mayor a 0"),
    status: z.enum(["free", "disabled"], {
        error: "El estado debe ser 'free' o 'disabled'",
    }).default("free"),
});

export const updateComputerSchema = z.object({
    number: z.number({ error: "El número de computadora es obligatorio" })
        .int("El número de computadora debe ser un entero")
        .positive("El número de computadora debe ser mayor a 0")
        .optional(),
    status: z.enum(["free", "disabled"], {
        error: "El estado debe ser 'free' o 'disabled'",
    }).optional()

}).refine((data) => data.number !== undefined || data.status !== undefined, {
    message: "Debes enviar al menos un campo para actualizar",
});
