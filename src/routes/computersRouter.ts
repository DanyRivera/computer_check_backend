import { Router } from "express";
import { validateSchema } from "../middlewares/validateSchema.ts";
import { authenticate } from "../middlewares/authentication.ts";
import { validateAdmin } from "../middlewares/validateAdmin.ts";
import { validateId } from "../middlewares/validateId.ts";
import { ComputersController } from "../controllers/ComputersController.ts";
import { createComputerSchema, updateComputerSchema } from "../schemas/computers.schema.ts";

const router = Router();

router.post('/',
    authenticate,
    validateAdmin,
    validateSchema(createComputerSchema),
    ComputersController.createComputer
)

router.patch('/:id',
    authenticate,
    // validateAdmin,
    validateId,
    validateSchema(updateComputerSchema),
    ComputersController.updateComputer
)

router.delete('/:id',
    authenticate,
    validateAdmin,
    validateId,
    ComputersController.deleteComputer
)

router.get('/',
    authenticate,
    ComputersController.getComputers
)

export default router;