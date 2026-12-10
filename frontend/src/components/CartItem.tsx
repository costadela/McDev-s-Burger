import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItemType } from "../types/CartItem";
import { formatPrice } from "../utils/formatPrice";

// O CartItem recebe UM item do carrinho do pai (Cart)
type CartItemProps = {
  item: CartItemType;
};

const CartItem = ({ item }: CartItemProps) => {
  // Atalho: o produto vem dentro do item (include do back)
  const { product } = item;

  return (
    // Card do item: branco sobre o fundo creme, com borda suave
    <div className="flex items-center gap-3 rounded-xl border border-amber-100 bg-white p-3 shadow-sm">
      {/* Foto do produto: mesmo caminho que o cardápio usa */}
      <img
        src={product.imageUrl ?? ""}
        alt={product.name}
        className="h-20 w-20 rounded-lg bg-white object-cover"
      />

      {/* Informações */}
      <div className="flex flex-1 flex-col">
        <p className="font-bold">{product.name}</p>

        {/* Preço */}
        <p className="text-sm font-semibold text-neutral-600">
          {formatPrice(product.price)}
        </p>

        {/* Controlador de quantidade */}
        <div className="mt-2 flex items-center gap-3">
          <button className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#ffa41b] text-black transition hover:scale-110">
            <Minus size={14} />
          </button>

          <span className="font-bold">{item.quantity}</span>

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