import "dotenv/config";
import { eq } from "drizzle-orm";
import db from "../config/db.ts";
import { userModel } from "../models/user.model.ts";
import { hashPassword } from "../utils/bcrypt.ts";

try {
    const [, , rawEmail, newPassword] = process.argv;

    if (!rawEmail || !newPassword) {
        console.error("❌ Uso: npx tsx src/scripts/reset-password.ts <email> <nueva_contraseña>");
        process.exit(1);
    }

    const email = rawEmail.trim().toLowerCase();

    if (newPassword.length < 9) {
        console.error("❌ La nueva contraseña debe tener al menos 9 caracteres");
        process.exit(1);
    }

    const hashedPassword = await hashPassword(newPassword);

    const [updatedUser] = await db
        .update(userModel)
        .set({ password: hashedPassword, updated_at: new Date() })
        .where(eq(userModel.email, email))
        .returning({ id: userModel.id, email: userModel.email });

    if (!updatedUser) {
        console.error(`❌ No se encontró ningún usuario con el correo: ${email}`);
        process.exit(1);
    }

    console.log(`✅ Contraseña restablecida con éxito para: ${updatedUser.email}`);
    process.exit(0);
} catch (error) {
    console.error("❌ Error al restablecer la contraseña:", error);
    process.exit(1);
}
