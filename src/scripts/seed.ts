import "dotenv/config";
import db from "../config/db.ts";
import { userModel } from "../models/user.model.ts";
import { priceTierModel } from "../models/priceTier.model.ts";
import { hashPassword } from "../utils/bcrypt.ts";

try {
    const adminEmail = process.env.SEED_ADMIN_EMAIL;
    const adminPassword = process.env.SEED_ADMIN_PASSWORD;
    const employeeEmail = process.env.SEED_EMPLOYEE_EMAIL;
    const employeePassword = process.env.SEED_EMPLOYEE_PASSWORD;

    if (!adminEmail || !adminPassword || !employeeEmail || !employeePassword) {
        throw new Error("Faltan variables SEED_* en el .env");
    }

    const hashedAdminPassword = await hashPassword(adminPassword);
    const hashedEmployeePassword = await hashPassword(employeePassword);

    await db
        .insert(priceTierModel)
        .values([
            { up_to_minutes: 20, price: "3.00" },
            { up_to_minutes: 30, price: "4.00" },
            { up_to_minutes: 35, price: "4.50" },
            { up_to_minutes: 40, price: "5.00" },
            { up_to_minutes: 45, price: "6.00" },
            { up_to_minutes: 50, price: "7.00" },
            { up_to_minutes: 55, price: "7.50" },
            { up_to_minutes: 60, price: "8.00" },
        ])
        .onConflictDoNothing({ target: priceTierModel.up_to_minutes });

    await db
        .insert(userModel)
        .values([
            {
                name: "Administrador",
                email: adminEmail,
                password: hashedAdminPassword,
                is_admin: true,
            },
            {
                name: "Empleado",
                email: employeeEmail,
                password: hashedEmployeePassword,
                is_admin: false,
            },
        ])
        .onConflictDoNothing({ target: userModel.email });

    console.log("✅ Usuarios iniciales creados (o ya existentes)");
    process.exit(0);
} catch (error) {
    console.error("❌ Error en el seed:", error);
    process.exit(1);
}
