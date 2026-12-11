import z from "zod"

export const openTicketSchema = z.object({
    computer_id: z
        .number({ error: "Id no válido" })
        .int("Id no válido")
        .positive("Id no válido")
})