import z from "zod"

export const openTicketSchema = z.object({
    computer_id: z
        .number({ error: "Id no válido" })
        .int("Id no válido")
        .positive("Id no válido")
})

export const closeTicketSchema = z.object({
    extra_cost: z
        .number({error: "El costo debe ser un número"})
        .min(0, "El costo extra no puede ser negativo")
        .default(0)
})