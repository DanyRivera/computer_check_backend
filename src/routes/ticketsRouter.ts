import { Router } from "express";
import { TicketsController } from "../controllers/TicketsController.ts";
import { authenticate } from "../middlewares/authentication.ts";
import { validateAdmin } from "../middlewares/validateAdmin.ts";
import { validateId } from "../middlewares/validateId.ts";
import { validateSchema } from "../middlewares/validateSchema.ts";
import { openTicketSchema, closeTicketSchema } from "../schemas/tickets.schema.ts";

const router = Router();

router.post('/', authenticate, validateSchema(openTicketSchema), TicketsController.openTicket)
router.post('/:id/close', authenticate, validateId, validateSchema(closeTicketSchema), TicketsController.closeTicket)

export default router;