import { Router } from "express";
import { TicketsController } from "../controllers/TicketsController.ts";
import { authenticate } from "../middlewares/authentication.ts";
import { validateAdmin } from "../middlewares/validateAdmin.ts";
import { validateId } from "../middlewares/validateId.ts";
import { validateSchema } from "../middlewares/validateSchema.ts";
import { openTicketSchema, closeTicketSchema, updateTicketSchema } from "../schemas/tickets.schema.ts";

const router = Router();

router.post('/', authenticate, validateSchema(openTicketSchema), TicketsController.openTicket)
router.post('/:id/close', authenticate, validateId, validateSchema(closeTicketSchema), TicketsController.closeTicket)
router.patch('/:id', authenticate, validateId, validateSchema(updateTicketSchema), TicketsController.updateTicket)
router.delete('/:id', authenticate, validateAdmin, validateId, TicketsController.deleteTicket)
router.get('/:id', authenticate, validateId, TicketsController.getTicketById)
router.get('/', authenticate, TicketsController.getTickets)

export default router;