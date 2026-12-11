import { pgEnum, pgTable, serial, timestamp, integer } from "drizzle-orm/pg-core"

export const computerStatus = pgEnum('status', ['free' , 'in_use', 'disabled']);

export const computerModel = pgTable('computers', {
    id: serial("id").primaryKey(),
    number: integer("number").notNull().unique(),
    status: computerStatus().default('free').notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
})
