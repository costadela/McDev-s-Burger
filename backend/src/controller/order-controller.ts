import type { Request, Response } from "express";
import { prisma, Prisma } from "../db.ts";

// ─────────────────────────────────────────────
// POST /orders: transforma o carrinho do usuário em um pedido
// ─────────────────────────────────────────────
export async function createOrder(req: Request, res: Response) {
  try {
    // 1. QUEM está pedindo: vem do cookie, validado pelo authMiddleware
    const userId = req.user!.id;

    // 2. O QUE está sendo pedido: o carrinho do usuário, com o produto junto
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true }, // precisamos do preço de cada produto
    });

    // 3. Carrinho vazio não vira pedido
    if (cartItems.length === 0) {
      return res.status(400).json({ message: "Carrinho vazio" });
    }

    // 4. Algum produto foi desativado pelo admin depois de ir para o carrinho?
    const unavailable = cartItems.filter((item) => !item.product.available);
    if (unavailable.length > 0) {
      return res.status(400).json({
        message: "Alguns itens não estão mais disponíveis",
        items: unavailable.map((item) => item.product.name),
      });
    }

    // 5. Calcula o total com o preço do BANCO (nunca do front)
    //    Decimal: conta de dinheiro exata, sem erro de arredondamento
    let totalPrice = new Prisma.Decimal(0);
    for (const item of cartItems) {
      // preço × quantidade, somado ao total
      totalPrice = totalPrice.plus(item.product.price.times(item.quantity));
    }

    // 6. Cria o pedido E esvazia o carrinho numa transação:
    //    ou as duas coisas acontecem, ou nenhuma acontece
    const order = await prisma.$transaction(async (tx) => {
      // 6a. Cria o Order e, junto, um OrderItem para cada item do carrinho
      const newOrder = await tx.order.create({
        data: {
          userId,
          totalPrice,
          orderItems: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.product.price, // congela o preço de agora
            })),
          },
        },
        include: {
          orderItems: { include: { product: true } }, // devolve os itens com o produto
        },
      });

      // 6b. Apaga do carrinho SÓ os itens que viraram pedido
      await tx.cartItem.deleteMany({
        where: { id: { in: cartItems.map((item) => item.id) } },
      });

      return newOrder;
    });

    // 201 = criado
    return res.status(201).json(order);
  } catch (error) {
    console.error("Erro ao criar pedido:", error);
    return res.status(500).json({ message: "Erro ao criar pedido" });
  }
}

// ─────────────────────────────────────────────
// GET /orders: lista os pedidos do usuário logado (mais recentes primeiro)
// ─────────────────────────────────────────────
export async function getOrders(req: Request, res: Response) {
  try {
    const userId = req.user!.id;

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        orderItems: { include: { product: true } }, // itens + nome/foto do produto
      },
      orderBy: { createdAt: "desc" }, // o pedido mais novo aparece primeiro
    });

    // Lista vazia não é erro: devolve 200 com []
    return res.status(200).json(orders);
  } catch (error) {
    console.error("Erro ao buscar pedidos:", error);
    return res.status(500).json({ message: "Erro interno do servidor" });
  }
}