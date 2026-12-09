import { Minus, Plus, Trash2 } from "lucide-react";

const CartItem = () => {
  return (
    // Card do item
    <div className="flex items-center gap-3 rounded-xl border border-amber-100 bg-white p-3 shadow-sm">
    
<img
  src="/images/bug-duplo.jpg"
  alt="Bug Duplo"
  className="h-20 w-20 rounded-lg bg-white object-cover"
/>

      {/* Informações */}
      <div className="flex flex-1 flex-col">
        <p className="font-bold">Duplo da casa</p>

        {/* Preço */}
        <p className="text-sm font-semibold text-neutral-600">R$ 28,90</p>

        {/* Controlador de quantidade: diminuir, valor, aumentar */}
        <div className="mt-2 flex items-center gap-3">
          <button className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#ffa41b] text-black transition hover:scale-110">
            <Minus size={14} />
          </button>

          <span className="font-bold">1</span>

          <button className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#ffa41b] text-black transition hover:scale-110">
            <Plus size={14} />
          </button>
        </div>
      </div>

      {/* Remover item */}
      <Trash2
        size={18}
        className="cursor-pointer text-neutral-400 transition hover:text-red-500"
      />
    </div>
  );
};

export default CartItem;