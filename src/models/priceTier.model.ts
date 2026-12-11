import { pgTable, serial, integer, numeric } from "drizzle-orm/pg-core";

export const priceTierModel = pgTable("price_tiers", {
    id: serial("id").primaryKey(),
    up_to_minutes: integer("up_to_minutes").notNull().unique(),
    price: numeric("price", { precision: 10, scale: 2 }).notNull(),
});