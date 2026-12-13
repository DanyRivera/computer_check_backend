import z from "zod"

export const openTicketSchema = z.object({
    computer_id: z
        .number({ error: "Id no válido" })
        .int("Id no válido")
        .positive("Id no válido")
})

export const closeTicketSchema = z.object({
    extra_cost: z
        .number({ error: "El costo debe ser un número" })
        .min(0, "El costo extra no puede ser negativo")
        .default(0)
})

export const updateTicketSchema = z.object({
    started_at: z.
        iso.datetime({ offset: true, error: "La hora de entrada no es válida" })
        .transform((v) => new Date(v))
        .optional(),
    ended_at: z.
        iso.datetime({ offset: true, error: "La hora de salida no es válida" })
        .transform((v) => new Date(v))
        .optional(),
    extra_cost: z
        .number({ error: "El costo debe ser un número" })
        .min(0, "El costo extra no puede ser negativo")
        .optional()
}).refine(
    (data) =>
        data.started_at !== undefined ||
        data.ended_at !== undefined ||
        data.extra_cost !== undefined,
    { message: "Debes enviar al menos un campo para actualizar" }
)

export const getTicketsQuerySchema = z.object({
    status: z.enum(["open", "closed"]).optional(),
    computer_id: z.coerce.number().int().positive().optional(),
    from: z.iso.datetime({ offset: true }).transform((v) => new Date(v)).optional(),
    to: z.iso.datetime({ offset: true }).transform((v) => new Date(v)).optional(),
});