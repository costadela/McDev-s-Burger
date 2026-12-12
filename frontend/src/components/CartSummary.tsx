import { useContext } from "react";
import { CartItemsContext } from "../contexts/CartItemsContext";
import { formatCurrency } from "../utils/formatCurrency";

// Resumo de valores do carrinho
const CartSummary = () => {
  const { cartItems } = useContext(CartItemsContext);

  // Quantidade total de unidades (2 Full Stack + 1 Coca = 3)
  const totalUnits = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Soma de preço × quantidade de cada item
  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  );

  // Entrega grátis por enquanto
  const deliveryFee = 0;
  const total = subtotal + deliveryFee;

  return (
    <div className="mb-4 rounded-xl border border-amber-200 bg-white p-4">
      <p className="mb-3 text-sm font-bold uppercase text-neutral-500">Resumo do pedido</p>

      <div className="flex flex-col gap-2 text-sm">
        {/* Subtotal com a contagem de itens */}
        <div className="flex justify-between">
          <span className="text-neutral-600">
            Subtotal ({totalUnits} {totalUnits === 1 ? "item" : "itens"})
          </span>
          <span className="font-semibold">{formatCurrency(subtotal)}</span>
        </div>

        {/* Entrega: mostra "Grátis" em verde quando a taxa é 0 */}
        <div className="flex justify-between">
          <span className="text-neutral-600">Entrega</span>
          {deliveryFee === 0 ? (
            <span className="font-semibold text-green-600">Grátis</span>
          ) : (
            <span className="font-semibold">{formatCurrency(deliveryFee)}</span>
          )}
        </div>

        {/* Linha separando o total */}
        <div className="mt-1 flex justify-between border-t border-amber-100 pt-3 text-base">
          <span className="font-bold">Total</span>
          <span className="font-bold">{formatCurrency(total)}</span>
        </div>
      </div>
    </div>
  );
};

export default CartSummary;