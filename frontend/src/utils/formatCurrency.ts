// Formata um NÚMERO como Real: 55.8 → "R$ 55,80"
// Usado nas contas do carrinho (preço × quantidade, subtotal, total)
export function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}