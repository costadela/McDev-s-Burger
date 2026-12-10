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

// ─────────────────────────────────────────────
// POST /cart: adiciona um produto (ou soma +1 se já estiver no carrinho)
// body: { productId }
// ─────────────────────────────────────────────
export async function addCartItem(req: Request, res: Response) {
  try {
    const userId = req.user!.id;
    const { productId } = req.body;

    // 400: o front não mandou qual produto
    if (!productId) {
      return res.status(400).json({ message: "Produto não informado" });
    }

    // Confere no banco se o produto existe e está à venda (não confia no front)
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.available) {
      return res.status(404).json({ message: "Produto não encontrado" });
    }

    // upsert = "atualiza se existe, cria se não existe"
    const cartItem = await prisma.cartItem.upsert({
      where: { userId_productId: { userId, productId } }, // nome gerado pelo @@unique do schema
      update: { quantity: { increment: 1 } },             // já estava no carrinho → +1
      create: { userId, productId },                      // não estava → cria com quantity 1
      include: { product: true },
    });

    return res.status(201).json(cartItem);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erro interno, tente novamente" });
  }
}

// ─────────────────────────────────────────────
// PATCH /cart/:productId: muda a quantidade (botões + e −)
// body: { quantity }
// ─────────────────────────────────────────────
export async function updateCartItem(req: Request<{ productId: string }>, res: Response) {
  try {
    const userId = req.user!.id;
    const { productId } = req.params;
    const { quantity } = req.body;

    // 400: quantidade precisa ser inteira e no mínimo 1 (para tirar, usa o DELETE)
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Quantidade inválida" });
    }

    // userId no filtro: ninguém altera o carrinho de outra pessoa
    const result = await prisma.cartItem.updateMany({
      where: { userId, productId },
      data: { quantity },
    });

    // count 0 = esse produto não está no carrinho deste usuário
    if (result.count === 0) {
      return res.status(404).json({ message: "Item não está no carrinho" });
    }

    return res.status(200).json({ message: "Quantidade atualizada" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erro interno, tente novamente" });
  }
}

// ─────────────────────────────────────────────
// DELETE /cart/:productId: remove o item (lixeira)
// ─────────────────────────────────────────────
export async function removeCartItem(req: Request<{ productId: string }>, res: Response) {
  try {
    const userId = req.user!.id;
    const { productId } = req.params;

    const result = await prisma.cartItem.deleteMany({
      where: { userId, productId },
    });

    if (result.count === 0) {
      return res.status(404).json({ message: "Item não está no carrinho" });
    }

    // 204 = deu certo, sem conteúdo para devolver
    return res.status(204).send();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erro interno, tente novamente" });
  }
}