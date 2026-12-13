import express from "express"
import authRouter from "./routes/authRouter.ts"
import computersRouter from "./routes/computersRouter.ts"
import ticketsRouter from "./routes/ticketsRouter.ts"
import cors from "cors" 

const app = express();

app.use(express.json());

app.use(cors({
    origin: process.env.FRONTEND_URL
}))

app.use('/api/auth', authRouter)
app.use('/api/computers', computersRouter)
app.use('/api/tickets', ticketsRouter)


export default app;