import type { Request, Response } from "express";
import { prisma } from "../db.ts";

// ─────────────────────────────────────────────
// GET /cart: lista os itens do carrinho do usuário logado
// ─────────────────────────────────────────────
export async function getCartItems(req: Request, res: Response) {
  try {
    // O authMiddleware já validou o cookie e colocou o usuário em req.user
    const userId = req.user!.id;

    const cartItems = await prisma.cartItem.findMany({
      where: { userId },             // só os itens DESTE usuário
      include: { product: true },    // traz o produto junto (o "JOIN")
      orderBy: { createdAt: "asc" }, // ordem em que foram adicionados
    });

    return res.status(200).json(cartItems);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erro interno, tente novamente" });
  }
}

