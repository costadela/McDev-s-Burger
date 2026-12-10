import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { UserContext } from "./UserContext";
import type { CartItemType } from "../types/CartItem";

// ─────────────────────────────────────────────
// 1. O FORMATO da caixa: o que qualquer componente vai poder pegar dela
// ─────────────────────────────────────────────
type CartItemsContextType = {
  cartItems: CartItemType[];                                // a lista de itens
  setCartItems: Dispatch<SetStateAction<CartItemType[]>>;   // função para trocar a lista
  loadCartItems: () => Promise<void>;                       // busca de novo no back
};

// ─────────────────────────────────────────────
// 2. A CAIXA em si. Os valores aqui são só um "padrão" que
//    nunca é usado de verdade: o Provider substitui por valores reais
// ─────────────────────────────────────────────
export const CartItemsContext = createContext<CartItemsContextType>({
  cartItems: [],
  setCartItems: () => {},
  loadCartItems: async () => {},
});

// ─────────────────────────────────────────────
// 3. O PROVIDER: guarda o estado de verdade e entrega para os filhos
// ─────────────────────────────────────────────
export const CartItemsProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useContext(UserContext);

  // O estado mora AQUI, e não no Cart: assim não some quando o carrinho fecha
  const [cartItems, setCartItems] = useState<CartItemType[]>([]);

  // Busca o carrinho do usuário logado no back (GET /cart)
  async function loadCartItems() {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/cart`, {
        credentials: "include", // manda o cookie: o back sabe quem é pelo token
      });

      if (!response.ok) {
        setCartItems([]);
        return;
      }

      const data: CartItemType[] = await response.json();
      setCartItems(data); // atualizou aqui → todo mundo que usa o contexto atualiza junto
    } catch {
      console.error("Não foi possível carregar o carrinho");
    }
  }

  // Roda quando o app abre e toda vez que o usuário muda (login/logout)
  useEffect(() => {
    // Sem login, ou admin (não compra): carrinho vazio, nem chama o back
    if (!user || user.admin) {
      setCartItems([]);
      return;
    }

    loadCartItems();
  }, [user]);

  return (
    // value = o que vai dentro da caixa
    <CartItemsContext.Provider value={{ cartItems, setCartItems, loadCartItems }}>
      {children}
    </CartItemsContext.Provider>
  );
};