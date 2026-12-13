import { useContext, useState } from "react";
import { X } from "lucide-react";
import CartItem from "./CartItem";
import CartSummary from "./CartSummary";
import { CartItemsContext } from "../contexts/CartItemsContext";

type CartTypeProps = {
  setShowCart: (show: boolean) => void; // abre/fecha o carrinho (estado do Header)
  onOrderCreated: () => void; // avisa o Header que o pedido deu certo
};

const Cart = ({ setShowCart, onOrderCreated }: CartTypeProps) => {
  const { cartItems, loadCartItems } = useContext(CartItemsContext);

  const [loading, setLoading] = useState(false); // enquanto o pedido está sendo criado
  const [error, setError] = useState(""); // mensagem de erro, se der problema

  const isEmpty = cartItems.length === 0;

  // ─────────────────────────────────────────────
  // Finalizar pedido: POST /orders transforma o carrinho em pedido
  // ─────────────────────────────────────────────
  async function handleCreateOrder() {
    // Carrinho vazio: nem chama o back (o back também confere, por segurança)
    if (isEmpty || loading) return;

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/orders`, {
        method: "POST",
        credentials: "include", // sem body: o back pega o carrinho pelo cookie
      });

      if (!response.ok) {
        // Mostra a mensagem do back (ex.: "Alguns itens não estão mais disponíveis")
        const data = await response.json();
        setError(data.message ?? "Não foi possível finalizar o pedido");
        return;
      }

      // Deu certo: o back já esvaziou o carrinho no banco
      await loadCartItems(); // busca de novo → carrinho vazio e header zerado
      setShowCart(false); // fecha o carrinho
      onOrderCreated(); // Header mostra "Pedido realizado!"
    } catch {
      setError("Não foi possível conectar ao servidor");
    } finally {
      setLoading(false);
    }
  }

  return (
  
    <>
      {/* Fundo escuro: escurece a página e fecha o carrinho ao tocar fora dele */}
      <div
        className="fixed inset-0 z-40 bg-black/60"
        onClick={() => setShowCart(false)}
        aria-hidden="true"
      />

      {/* Painel: tela inteira no celular */}
      <div className="fixed top-0 right-0 z-50 flex h-dvh w-full flex-col bg-[#FFF6E5] p-4 text-neutral-900 shadow-[-10px_0_40px_rgba(0,0,0,0.5)] sm:w-96 sm:p-5">
        {/* Cabeçalho */}
        <div className="mb-5 flex items-center justify-between border-b border-amber-200 pb-4">
          <p className="font-bold uppercase">Meu carrinho</p>

          {/* Fecha o carrinho mudando o estado que está no Header */}
          <X
            className="cursor-pointer text-neutral-500 transition hover:text-neutral-900"
            onClick={() => setShowCart(false)}
          />
        </div>

        {/* Lista de itens */}
        <div className="mb-4 flex flex-1 flex-col gap-3 overflow-y-auto">
          {isEmpty ? (
            <p className="mt-10 text-center text-neutral-500">
              Seu carrinho está vazio
            </p>
          ) : (
            cartItems.map((item) => <CartItem key={item.id} item={item} />)
          )}
        </div>

        {/* Resumo só aparece se tiver algo no carrinho */}
        {!isEmpty && <CartSummary />}

        {/* Erro do pedido, se houver */}
        {error && (
          <p className="mb-3 rounded-lg bg-red-50 p-3 text-center text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Botão próprio do carrinho */}
        <button
          type="button"
          onClick={handleCreateOrder}
          disabled={isEmpty || loading}
          className="w-full cursor-pointer rounded-xl bg-[#ffa41b] py-3 font-bold text-neutral-900 shadow-[0_8px_30px_rgba(255,140,0,0.25)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_40px_rgba(255,140,0,0.45)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
        >
          {loading ? "Finalizando..." : "Finalizar pedido"}
        </button>
      </div>
    </>
  );
};

export default Cart;
