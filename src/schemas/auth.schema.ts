import z from "zod";

export const loginSchema = z.object({
    email: z.string().trim().email("Email inválido").toLowerCase(),
    password: z.string().nonempty("La contraseña es obligatoria"),
})

export const updatePasswordSchema = z.object({
    currentPassword: z.string().nonempty("La contraseña es obligatoria"),
    newPassword: z.string().min(9, "La nueva contraseña debe tener al menos 9 caracteres"),
})

export const updateProfileSchema = z.object({
    name: z.string().trim().nonempty("El nombre es obligatorio"),
    email: z.string().trim().email("Email inválido").toLowerCase(),
})