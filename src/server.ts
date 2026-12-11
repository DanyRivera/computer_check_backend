import express from "express"
import authRouter from "./routes/authRouter.ts"
import computersRouter from "./routes/computersRouter.ts"

const app = express();

app.use(express.json());

app.use('/api/auth', authRouter)
app.use('/api/computers', computersRouter)


export default app;