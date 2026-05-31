import express from "express";
import cors from "cors";
import { Database } from "./src/database.js";
import { getSeedData } from "./src/seed.js";
import { createAuthRouter } from "./src/routes/auth.js";
import { createCasesRouter } from "./src/routes/cases.js";
import { createDevRouter } from "./src/routes/dev.js";

const app = express();
const PORT = 3000;

const db = new Database();
db.seed(...Object.values(getSeedData()));

app.use(cors());
//Normalmente se configuraria el cors para que solo se permitan las peticiones desde el frontend en prod en caso de ser un sistema privado sin apis publicas, para apis publicas se podria utilizar un middleware de express que se encargue de verificar el origen de la peticion y si es valido permitirla ademas de controlar el contenido de la peticion y la respuesta y un limite de peticiones por ip para evitar ataques de fuerza bruta o demas peticiones no autorizadas.

app.use(express.json());

//Api de pruebas rapida para verificar si el servidor esta funcionando.
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", createAuthRouter(db));
app.use("/api/cases", createCasesRouter(db));
app.use("/api/dev", createDevRouter(db));

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`Vanguardia Jurídica API running on http://localhost:${PORT}`);
});
