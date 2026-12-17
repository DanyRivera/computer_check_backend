import "dotenv/config"
import server from "./server.ts"
import { connectDB } from "./config/db.ts";

await connectDB();

const port = process.env.PORT || 4000;

server.listen(port, () => {
    console.log(`Servidor corriendo en el puerto: ${port}`)
})


///AGREGAR LIMITE POR PETICIÓN