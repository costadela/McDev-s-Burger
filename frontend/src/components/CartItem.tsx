import { useContext, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItemType } from "../types/CartItem";
import { CartItemsContext } from "../contexts/CartItemsContext";
import { formatCurrency } from "../utils/formatCurrency";

// O CartItem recebe UM item do carrinho do pai (Cart)
type CartItemProps = {
  item: CartItemType;
};

const CartItem = ({ item }: CartItemProps) => {
  // Atalho: o produto vem dentro do item (include do back)
  const { product } = item;

  // Função do contexto: busca o carrinho de novo → tudo atualiza junto
  const { loadCartItems } = useContext(CartItemsContext);

  // Enquanto uma requisição está em andamento, os botões ficam travados
  const [loading, setLoading] = useState(false);

  // Preço deste item × quantidade (ex.: 28 × 2 = 56)
  const unitPrice = Number(product.price);
  const lineTotal = unitPrice * item.quantity;

  // ─────────────────────────────────────────────
  // Função única para falar com o back: PATCH (mudar quantidade) ou DELETE (remover)
  // ─────────────────────────────────────────────
  async function sendRequest(
    method: "PATCH" | "DELETE",
    body?: { quantity: number },
  ) {
    if (loading) return; // ignora clique repetido enquanto a anterior não terminou
    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/cart/${item.productId}`,
        {
          method,
          headers: { "Content-Type": "application/json" },
          credentials: "include", // manda o cookie: o back sabe de quem é o carrinho
          body: body ? JSON.stringify(body) : null, // DELETE não tem body
        },
      );

      if (!response.ok) {
        console.error("Erro ao atualizar o carrinho");
        return;
      }

      // Deu certo: busca o carrinho atualizado → item, resumo e header mudam juntos
      await loadCartItems();
    } catch {
      console.error("Não foi possível conectar ao servidor");
    } finally {
      setLoading(false); // destrava os botões, dando certo ou errado
    }
  }

  // + : quantidade atual + 1
  const handleIncrease = () =>
    sendRequest("PATCH", { quantity: item.quantity + 1 });

  // − : se só tem 1, remove o item; senão, quantidade − 1
  const handleDecrease = () =>
    item.quantity <= 1
      ? sendRequest("DELETE")
      : sendRequest("PATCH", { quantity: item.quantity - 1 });

  // Lixeira: remove o item inteiro, qualquer que seja a quantidade
  const handleRemove = () => sendRequest("DELETE");

  return (
    // Card do item
    <div className="flex items-center gap-3 rounded-xl border border-amber-100 bg-white p-3 shadow-sm">
      {/* Foto do produto */}
      <img
        src={product.imageUrl ?? ""}
        alt={product.name}
        className="h-20 w-20 rounded-lg bg-white object-cover"
      />

      {/* Informações */}
      <div className="flex flex-1 flex-col">
        <p className="font-bold">{product.name}</p>

        {/* Total da linha (preço × quantidade) */}
        <p className="text-sm font-semibold text-neutral-700">
          {formatCurrency(lineTotal)}
        </p>

        {/* Com mais de 1 unidade, mostra o preço de cada uma embaixo */}
        {item.quantity > 1 && (
          <p className="text-xs text-neutral-500">
            {formatCurrency(unitPrice)} cada
          </p>
        )}

        {/* Controlador de quantidade */}
        <div className="mt-2 flex items-center gap-4 sm:gap-3">
          {/* Botões maiores no celular */}
          <button
            type="button"
            onClick={handleDecrease}
            disabled={loading}
            aria-label={`Diminuir quantidade de ${product.name}`}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#ffa41b] text-black transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50 sm:h-7 sm:w-7"
          >
            <Minus size={14} />
          </button>

          <span className="min-w-4 text-center font-bold">{item.quantity}</span>

          <button
            type="button"
            onClick={handleIncrease}
            disabled={loading}
            aria-label={`Aumentar quantidade de ${product.name}`}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#ffa41b] text-black transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50 sm:h-7 sm:w-7"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      {/* Remover item */}
      <button
        type="button"
        onClick={handleRemove}
        disabled={loading}
        aria-label={`Remover ${product.name} do carrinho`}
        className="-m-2 cursor-pointer p-2 text-neutral-400 transition hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
};

export default CartItem;
