import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { UserContext } from "../contexts/UserContext";
import type { Product } from "../types/Product";
import { formatPrice } from "../utils/formatPrice";
import { CartItemsContext } from "../contexts/CartItemsContext";

// Diz ao TypeScript o que este componente recebe do Menu
type ProductsProps = {
  products: Product[];
  // O Menu é dono da lista: aqui só avisamos "o admin clicou neste produto"
  onToggleAvailable: (product: Product) => void;
};

const Products = ({ products, onToggleAvailable }: ProductsProps) => {
  const { user } = useContext(UserContext);

  const navigate = useNavigate();

  // Função do contexto que busca o carrinho de novo no back
  const { loadCartItems } = useContext(CartItemsContext);

  // Clique no carrinho de um produto
  const handleAddToCart = async (product: Product) => {
    // Visitante: manda para o login com um aviso e lembra de voltar ao cardápio
    if (!user) {
      navigate("/login", {
        state: {
          from: "/menu",
          info: "Faça login para adicionar ao carrinho",
        },
      });
      return;
    }

    // Logado: manda o produto para o carrinho no back (POST /cart)
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }), // só o produto; o dono o back sabe pelo cookie
        credentials: "include", // manda o cookie de login junto
      });

      if (!response.ok) {
        const data = await response.json();
        console.error("Erro ao adicionar:", data.message);
        return;
      }

      // Deu certo: busca o carrinho de novo → header e carrinho atualizam sozinhos
      await loadCartItems();
    } catch {
      console.error("Não foi possível conectar ao servidor");
    }
  };

  return (
    // Lista em uma coluna, também no desktop
    <div className="mt-8 flex w-full max-w-3xl flex-col gap-3">
      {products.map((product) => (
        <div
          key={product.id}
          // Inativo fica apagado: o admin vê na hora o que o cliente NÃO está vendo
          className={`flex gap-3 rounded-xl bg-neutral-900 p-3 md:gap-4 ${
            product.available ? "" : "opacity-50"
          }`}
        >
          {/* Foto: mesma altura da coluna de texto */}
          <img
            src={product.imageUrl ?? ""}
            alt={product.name}
            className="h-24 w-24 shrink-0 rounded-lg object-cover md:h-28 md:w-28"
          />

          {/* Texto: mesma altura da foto, com nome em cima e preço embaixo */}
          <div className="flex h-24 min-w-0 flex-1 flex-col justify-between md:h-28">
            <div>
              {/* Nome à esquerda, botão de admin na outra ponta */}
              <div className="flex items-center justify-between gap-2">
                <h2 className="truncate text-sm font-bold md:text-base">
                  {product.name}
                  {/* Selo para o admin: o cliente nunca recebe produto inativo */}
                  {!product.available && (
                    <span className="ml-2 rounded bg-neutral-700 px-1.5 py-0.5 text-[10px] font-normal text-neutral-300 uppercase">
                      Inativo
                    </span>
                  )}
                </h2>

                {/* Ativar/Desativar: só para admin (o back também confere) */}
                {user?.admin && (
                  <button
                    type="button"
                    // Chama a função que veio do Menu por prop: é assim que o filho "avisa" o pai
                    onClick={() => onToggleAvailable(product)}
                    // Vermelho para desativar, verde para ativar
                    className={`flex shrink-0 cursor-pointer items-center rounded-md border px-2 py-0.5 text-xs uppercase transition ${
                      product.available
                        ? "border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                        : "border-green-500 text-green-500 hover:bg-green-500 hover:text-white"
                    }`}
                    aria-label={`${product.available ? "Desativar" : "Ativar"} ${product.name}`}
                  >
                    {product.available ? "Desativar" : "Ativar"}
                  </button>
                )}
              </div>

              {/* line-clamp-2: no máximo 2 linhas, o resto vira "..." */}
              <p className="line-clamp-2 text-xs text-neutral-400 md:text-sm">
                {product.description}
              </p>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#ffa41b] md:text-base">
                {formatPrice(product.price)}
              </span>

              {/* Adicionar ao carrinho: só para cliente, admin não compra */}
              {!user?.admin && (
                <button
                  type="button"
                  onClick={() => handleAddToCart(product)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#ffa41b] text-black transition hover:scale-110"
                  aria-label={`Adicionar ${product.name} ao carrinho`}
                >
                  <ShoppingCart size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Products;
