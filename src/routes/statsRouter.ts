import { Router } from "express"

import { authenticate } from "../middlewares/authentication.ts";
import { validateAdmin } from "../middlewares/validateAdmin.ts";
import { StatsController } from "../controllers/StatsController.ts";

const router = Router();

//Solo contar tickets cerrados
router.get('/summary', authenticate, validateAdmin, StatsController.getSummary);
router.get('/by-hour', authenticate, validateAdmin, StatsController.getStatsByHour);
router.get('/by-day', authenticate, validateAdmin, StatsController.getStatsByDay);
router.get('/by-computer', authenticate, validateAdmin, StatsController.getStatsByComputer);

export default router;