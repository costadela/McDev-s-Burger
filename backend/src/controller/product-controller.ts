import type { Request, Response } from "express";
import { prisma, Prisma } from "../db.ts";

// ─────────────────────────────────────────────
// CARDÁPIO DO CLIENTE: só o que está disponível
// ─────────────────────────────────────────────
export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      where: { available: true }, // só o que está no cardápio
      orderBy: { createdAt: "asc" },
    });

    // Array vazio NÃO é falsy em JS, por isso testamos o length
    if (products.length === 0) {
      return res.status(404).json({ message: "Nenhum produto encontrado" });
    }

    return res.status(200).json(products);
  } catch (error) {
    console.error("Erro ao buscar produtos:", error);
    return res.status(500).json({ message: "Erro interno do servidor" });
  }
};

// ─────────────────────────────────────────────
// CARDÁPIO DO ADMIN: todos os produtos, ativos e inativos
// ─────────────────────────────────────────────
export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "asc" }, 
    });

    // Aqui lista vazia não é erro: o admin só ainda não cadastrou nada
    return res.status(200).json(products);
  } catch (error) {
    console.error("Erro ao buscar produtos (admin):", error);
    return res.status(500).json({ message: "Erro interno do servidor" });
  }
};

// ─────────────────────────────────────────────
// ATUALIZAR PRODUTO: por enquanto só ativa/desativa (campo available)
// ─────────────────────────────────────────────
export const updateProduct = async (req: Request, res: Response) => {

  const id = String(req.params.id);
  const { available } = req.body;

  if (typeof available !== "boolean") {
    return res.status(400).json({ message: "Campo 'available' deve ser true ou false" });
  }

  try {
    const product = await prisma.product.update({
      where: { id },
      data: { available },
    });

    return res.status(200).json(product);
  } catch (error) {

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return res.status(404).json({ message: "Produto não encontrado" });
    }

    console.error("Erro ao atualizar produto:", error);
    return res.status(500).json({ message: "Erro interno do servidor" });
  }
};