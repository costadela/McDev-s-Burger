import { Router } from "express";
import { login, cadastro, auth, logout } from "./controller/userController.ts";
import { getProducts, getAllProducts, updateProduct } from "./controller/product-controller.ts";
import { forgotPassword, resetPassword } from "./controller/passwordController.ts";
import { getCartItems, addCartItem, updateCartItem, removeCartItem } from "./controller/cart-controller.ts";
import authMiddleware from "./middleware/auth.ts";
import adminMiddleware from "./middleware/admin.ts";
import { loginLimiter, signupLimiter, forgotPasswordLimiter, resetPasswordLimiter } from "./middleware/rateLimit.ts";
// import { createOrder, getOrders } from "./controller/order-controller.ts"; // Ainda não existe

export const router = Router();

// Rotas públicas (não precisa estar logado)
router.post("/login", loginLimiter, login);
router.post("/cadastro", signupLimiter, cadastro);
router.post("/esqueci-senha", forgotPasswordLimiter, forgotPassword);
router.post("/redefinir-senha", resetPasswordLimiter, resetPassword);

// Rotas protegidas (o middleware verifica o cookie antes)
router.get("/me", authMiddleware, auth);
router.post("/logout", authMiddleware, logout);

// Rotas de produtos
// Pública: o cardápio do cliente, só com os produtos ativos
router.get("/products", getProducts);

// Admin: todas as rotas de produtos, protegidas por auth + admin
router.get("/admin/products", authMiddleware, adminMiddleware, getAllProducts); // todos, ativos e inativos
router.patch("/products/:id", authMiddleware, adminMiddleware, updateProduct);  // PATCH = alterar parte do produto

// Rotas do carrinho: todas exigem login (o authMiddleware coloca o usuário em req.user)
router.get("/cart", authMiddleware, getCartItems);                 // lista os itens
router.post("/cart", authMiddleware, addCartItem);                 // adiciona (ou +1)
router.patch("/cart/:productId", authMiddleware, updateCartItem);  // muda a quantidade
router.delete("/cart/:productId", authMiddleware, removeCartItem); // remove o item

// Rotas de pedidos (descomentar quando criarmos o order-controller)
// router.post("/orders", authMiddleware, createOrder);
// router.get("/orders", authMiddleware, getOrders);