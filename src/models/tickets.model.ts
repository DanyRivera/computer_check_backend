import { pgTable, serial, timestamp, boolean, numeric, integer } from "drizzle-orm/pg-core";
import { computerModel } from "./computer.model.ts";

export const ticketModel = pgTable("tickets", {
    id: serial("id").primaryKey(),
    internet_cost: numeric("internet_cost", { precision: 10, scale: 2 }),
    extra_cost: numeric("extra_cost", { precision: 10, scale: 2 }).default("0.00").notNull(),
    started_at: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
    ended_at: timestamp("ended_at", { withTimezone: true }),
    edited: boolean("edited").default(false).notNull(),
    computer_id: integer("computer_id")
        .notNull()
        .references(() => computerModel.id, { onDelete: "restrict" }),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});