import { AppError } from "./AppError.ts";

export type PriceTier = {
    up_to_minutes: number;
    price: number;
};

//Calcula los minutos cobrables entre dos fechas, redondeando segundos hacia arriba.
export const getBillableMinutes = (startedAt: Date, endedAt: Date): number => {
    const diffMs = endedAt.getTime() - startedAt.getTime();

    if (diffMs < 0) {
        throw new AppError("La hora de salida no puede ser anterior a la hora de entrada", 400);
    }

    return Math.ceil(diffMs / 60_000);
};


//Calcula el costo del internet a partir de los minutos y la tabla de cobro (price_tiers).
//Función pura: no consulta la BD, por lo que es fácil de probar.

export const calculateInternetCost = (minutes: number, tiers: PriceTier[]): number => {
    if (minutes < 0) {
        throw new AppError("Los minutos no pueden ser negativos", 400);
    }

    if (tiers.length === 0) {
        throw new AppError("La tabla de precios no está configurada", 500);
    }

    // Ordenamos una copia de menor a mayor por si los tramos no vienen ordenados
    const sortedTiers = [...tiers].sort((a, b) => a.up_to_minutes - b.up_to_minutes);
    const hourTier = sortedTiers[sortedTiers.length - 1];

    let total = 0;
    let remaining = minutes;

    // Cada 60 minutos (el tramo máximo) el conteo se reinicia
    while (remaining > hourTier.up_to_minutes) {
        total += hourTier.price;
        remaining -= hourTier.up_to_minutes;
    }

    // El sobrante (0 a 60) se cobra con el primer tramo cuyo límite superior lo cubra
    const matchingTier = sortedTiers.find((tier) => remaining <= tier.up_to_minutes);

    if (!matchingTier) {
        throw new AppError("No se encontró un tramo de precio válido", 500);
    }

    total += matchingTier.price;

    // Evita imprecisiones de punto flotante (ej. 4.5 + 7.5)
    return Number(total.toFixed(2));
};
