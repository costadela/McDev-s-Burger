import { X } from "lucide-react";
import CartItem from "./CartItem";

type CartTypeProps = {
  setShowCart: (show: boolean) => void;
};

const Cart = ({ setShowCart }: CartTypeProps) => {
  return (
    // Painel fixo na direita
    <div className="fixed top-0 right-0 z-50 flex h-screen w-93.75 flex-col bg-[#FFF6E5] p-5 text-neutral-900 shadow-[-10px_0_40px_rgba(0,0,0,0.5)]">
      {/* Cabeçalho: título de um lado, X do outro */}
      <div className="mb-5 flex items-center justify-between border-b border-amber-200 pb-4">
        <p className="font-bold uppercase">Meu carrinho</p>

        {/* Fecha o carrinho mudando o estado que está no Header */}
        <X
          className="cursor-pointer text-neutral-500 transition hover:text-neutral-900"
          onClick={() => setShowCart(false)}
        />
      </div>

      {/* Lista de itens */}
      <div className="mb-5 flex flex-1 flex-col gap-3 overflow-y-auto">
        <CartItem />
        <CartItem />
      </div>

      {/* Botão próprio do carrinho */}
      <button className="w-full cursor-pointer rounded-xl bg-[#ffa41b] py-3 font-bold text-neutral-900 shadow-[0_8px_30px_rgba(255,140,0,0.25)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_40px_rgba(255,140,0,0.45)] active:scale-95">
        Finalizar pedido
      </button>
    </div>
  );
};

export default Cart;