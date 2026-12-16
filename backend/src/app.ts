import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { router } from "./routes.ts";

const app = express();

app.disable("x-powered-by"); // Não anuncia "Express" nas respostas: é pista de graça para atacantes
app.set("trust proxy", 2); // Cloudflare + Traefik ficam na frente do Express: o IP real do visitante vem depois deles

// Usada pelo Coolify para saber se a API está no ar.
// Responde só "ok", sem consultar o banco e sem informações internas.
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true })); // Permite requisições do front
app.use(express.json()); // Lê JSON no corpo das requisições (POST/PUT/PATCH)
app.use(cookieParser()); // Lê os cookies das requisições (precisa vir ANTES das rotas)
app.use(router); // Rotas da aplicação (sempre por último)

export default app;