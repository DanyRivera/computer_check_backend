import { and, asc, eq, gte, isNotNull, lte, sql, SQL } from "drizzle-orm";
import db from "../config/db.ts"
import { ticketModel } from "../models/tickets.model.ts";
import { computerModel } from "../models/computer.model.ts";

type FiltersType = {
    to?: Date;
    from?: Date;
}

export class StatsService {

    private static buildConditions = (filters: FiltersType) => {
        const conditions: SQL[] = [isNotNull(ticketModel.ended_at)];

        if (filters.from) {
            conditions.push(gte(ticketModel.started_at, filters.from));
        }
        if (filters.to) {
            conditions.push(lte(ticketModel.started_at, filters.to));
        }

        return conditions;
    }

    static getSummary = async (filters: FiltersType) => {
        const conditions = this.buildConditions(filters);
        const [summary] = await db
            .select({
                total_sessions: sql<number>`COUNT(*)::int`,
                internet_revenue: sql<number>`COALESCE(SUM(${ticketModel.internet_cost}), 0)::float`,
                extra_revenue: sql<number>`COALESCE(SUM(${ticketModel.extra_cost}), 0)::float`,
                total_revenue: sql<number>`COALESCE(SUM(${ticketModel.internet_cost} + ${ticketModel.extra_cost}), 0)::float`,
                avg_duration_minutes: sql<number>`COALESCE(ROUND(AVG(EXTRACT(EPOCH FROM (${ticketModel.ended_at} - ${ticketModel.started_at})) / 60)),   
            0)::int`,
                edited_tickets: sql<number>`COUNT(*) FILTER (WHERE ${ticketModel.edited} = true)::int`,
            })
            .from(ticketModel)
            .where(and(...conditions));

        return summary
    }

    static getStatsByHour = async (filters: FiltersType) => {
        const conditions = this.buildConditions(filters);
        const hourExpr = sql<number>`EXTRACT(HOUR FROM ${ticketModel.started_at} AT TIME ZONE 'America/Mexico_City')::int`;

        const rows = await db
            .select({
                hour: hourExpr,
                sessions: sql<number>`COUNT(*)::int`,
                total_revenue: sql<number>`COALESCE(SUM(${ticketModel.internet_cost} + ${ticketModel.extra_cost}), 0)::float`,
            })
            .from(ticketModel)
            .where(and(...conditions))
            .groupBy(hourExpr)
            .orderBy(hourExpr);

        return rows;
    }

    static getStatsByDay = async (filters: FiltersType) => {
        const conditions = this.buildConditions(filters);
        const dayExpr = sql<number>`EXTRACT(ISODOW FROM ${ticketModel.started_at} AT TIME ZONE 'America/Mexico_City')::int`;

        const rows = await db
            .select({
                day_of_week: dayExpr,
                sessions: sql<number>`COUNT(*)::int`,
                internet_revenue: sql<number>`COALESCE(SUM(${ticketModel.internet_cost}), 0)::float`,
                extra_revenue: sql<number>`COALESCE(SUM(${ticketModel.extra_cost}), 0)::float`,
                total_revenue: sql<number>`COALESCE(SUM(${ticketModel.internet_cost} + ${ticketModel.extra_cost}), 0)::float`,
            })
            .from(ticketModel)
            .where(and(...conditions))
            .groupBy(dayExpr)
            .orderBy(dayExpr);

        return rows;
    }

    static getStatsByComputer = async (filters: FiltersType) => {
        const conditions = this.buildConditions(filters);

        const rows = await db
            .select({
                computer_id: computerModel.id,
                computer_number: computerModel.number,
                sessions: sql<number>`COUNT(${ticketModel.id})::int`,
                total_minutes: sql<number>`COALESCE(ROUND(SUM(EXTRACT(EPOCH FROM (${ticketModel.ended_at} - ${ticketModel.started_at})) / 60)), 0)::int`,
                internet_revenue: sql<number>`COALESCE(SUM(${ticketModel.internet_cost}), 0)::float`,
                extra_revenue: sql<number>`COALESCE(SUM(${ticketModel.extra_cost}), 0)::float`,
                total_revenue: sql<number>`COALESCE(SUM(${ticketModel.internet_cost} + ${ticketModel.extra_cost}), 0)::float`,
            })
            .from(computerModel)
            .leftJoin(
                ticketModel,
                and(eq(ticketModel.computer_id, computerModel.id), ...conditions)
            )
            .groupBy(computerModel.id, computerModel.number)
            .orderBy(asc(computerModel.number));

        return rows;
    }

}   