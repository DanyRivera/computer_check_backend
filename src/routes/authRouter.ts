import { Router } from "express";
import { AuthController } from "../controllers/AuthController.ts";
import { authenticate } from "../middlewares/authentication.ts";
import { validateSchema } from "../middlewares/validateSchema.ts";
import { loginSchema, updatePasswordSchema, updateProfileSchema } from "../schemas/auth.schema.ts";

const router = Router();

router.post('/login', validateSchema(loginSchema), AuthController.login)
router.get('/profile', authenticate, AuthController.profile)
router.patch('/update-password', authenticate, validateSchema(updatePasswordSchema), AuthController.updatePassword)
router.patch('/profile', authenticate, validateSchema(updateProfileSchema), AuthController.updateProfile)

export default router;