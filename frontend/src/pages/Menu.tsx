import { useState, useEffect, useContext } from "react";
import Products from "../components/Products";
import categories from "../data/categories";
import { UserContext } from "../contexts/UserContext";
import type { Product } from "../types/Product";

const Menu = () => {
  const [selectedCategory, setSelectedCategory] = useState(1);

  // Guarda os produtos que vêm do banco. Começa vazio: [] até a resposta chegar
  const [products, setProducts] = useState<Product[]>([]);

  // Quem está logado: decide qual lista buscar (cliente ou admin)
  const { user } = useContext(UserContext);

  useEffect(() => {
    // Se esta busca ficar velha (o login mudou no meio), a resposta dela é ignorada
    // Sem isso, a lista do cliente poderia chegar atrasada e sobrescrever a do admin
    let ignore = false;

    const getProducts = async () => {
      try {
        // Admin vê tudo (ativos e inativos); cliente só o que está disponível
        const url = user?.admin
          ? `${import.meta.env.VITE_API_URL}/admin/products`
          : `${import.meta.env.VITE_API_URL}/products`;

        // credentials: "include" envia o cookie de login
        const response = await fetch(url, { credentials: "include" });
        if (!response.ok) {
          throw new Error("Erro ao buscar produtos");
        }

        const data: Product[] = await response.json();
        if (!ignore) {
          setProducts(data); // guarda no estado e a tela re-renderiza com os produtos
        }
 } catch (error) {
  console.error(error);
  if (!ignore) {
    setProducts([]); // falhou: limpa a lista em vez de mostrar dados antigos
  }
}
    };

    getProducts();

    // "Limpeza": o React roda isto antes de executar o efeito de novo
    return () => {
      ignore = true;
    };
  }, [user?.admin]);

  // Ativa/desativa um produto (só admin vê o botão)
  const handleToggleAvailable = async (product: Product) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/products/${product.id}`,
        {
          method: "PATCH", // PATCH = alterar parte do produto (só o available)
          headers: { "Content-Type": "application/json" }, // avisa que o body é JSON
          credentials: "include", // envia o cookie: a rota é só para admin
          body: JSON.stringify({ available: !product.available }), // inverte: true vira false 
        }
      );

      if (!response.ok) {
        throw new Error("Erro ao atualizar produto");
      }

      // O back devolve o produto atualizado, sem precisar buscar todos os produtos de novo
      const updated: Product = await response.json();
      setProducts((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (error) {
      console.error(error);
      alert("Não foi possível atualizar o produto");
    }
  };

  // Descobre o NOME da categoria selecionada 
  const selectedCategoryName = categories.find(
    (category) => category.id === selectedCategory
  )?.name;

  // Filtra pela categoria e coloca os ativos primeiro (os inativos vão para o fim)
  const filteredProducts = products
    .filter((product) => product.category === selectedCategoryName)
    .sort((a, b) => Number(b.available) - Number(a.available));

  const handleChangeCategory = (categoryId: number) => {
    setSelectedCategory(categoryId);
  };

  const getCategoryClass = (categoryId: number) => {
    const baseClass =
      "flex h-7 w-[31%] cursor-pointer items-center justify-center rounded-md border border-amber-50 text-xs font-bold transition md:h-9 md:w-32 md:text-base";

    if (categoryId === selectedCategory) {
      return `${baseClass} bg-amber-50 text-neutral-900`;
    }
    return `${baseClass} bg-neutral-900 text-amber-50 hover:bg-amber-50 hover:text-neutral-900`;
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-black px-6 py-8 text-white md:px-12">
      <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
        Nosso <span className="text-[#ffa41b]">cardápio</span>
      </h1>

      <div className="mt-6 flex w-full max-w-80 flex-wrap justify-center gap-2 md:max-w-none">
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => handleChangeCategory(category.id)}
            className={getCategoryClass(category.id)}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Se o filtro não encontrou nada, avisa em vez de mostrar tela vazia */}
      {filteredProducts.length === 0 ? (
        <p className="mt-8 text-neutral-400">Não há produtos nesta categoria.</p>
      ) : (
        <Products products={filteredProducts} onToggleAvailable={handleToggleAvailable} />
      )}
    </div>
  );
};

export default Menu;