import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { getCategories, getProducts, login, logout, register } from "../api";
import type { CartLine, Product } from "../types";

export interface UserProfile {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
}

export type AuthenticationInput =
  | { mode: "login"; email: string; password: string }
  | { mode: "register"; email: string; password: string; firstname: string; lastname: string };

interface StoreContextValue {
  products: Product[];
  categories: string[];
  apiError: string;
  cart: CartLine[];
  user: UserProfile | null;
  notice: string;
  refreshCatalog: () => Promise<void>;
  addToCart: (product: Product) => void;
  changeQuantity: (productId: string, amount: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  authenticate: (input: AuthenticationInput) => Promise<void>;
  signOut: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch (error) {
    console.error(`Impossible de lire la donnée locale « ${key} ».`, error);
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [apiError, setApiError] = useState("");
  const [cart, setCart] = useState<CartLine[]>(() => readStorage<CartLine[]>("bmp-cart", []));
  const [user, setUser] = useState<UserProfile | null>(() => readStorage<UserProfile | null>("bmp-user", null));
  const [notice, setNotice] = useState("");

  const refreshCatalog = useCallback(async () => {
    try {
      const [catalog, productCategories] = await Promise.all([getProducts(), getCategories()]);
      setProducts(catalog);
      setCategories(productCategories);
      setApiError("");
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Impossible de joindre l’API.");
    }
  }, []);

  useEffect(() => { void refreshCatalog(); }, [refreshCatalog]);
  useEffect(() => { localStorage.setItem("bmp-cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => {
    if (user) localStorage.setItem("bmp-user", JSON.stringify(user));
    else localStorage.removeItem("bmp-user");
  }, [user]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const addToCart = (product: Product) => {
    setCart(current => {
      const existing = current.find(line => line.product.id === product.id);
      return existing
        ? current.map(line => line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { product, quantity: 1 }];
    });
    setNotice(`${product.name} ajouté au panier`);
  };

  const changeQuantity = (productId: string, amount: number) => {
    setCart(current => current
      .map(line => line.product.id === productId ? { ...line, quantity: line.quantity + amount } : line)
      .filter(line => line.quantity > 0));
  };

  const authenticate = async (input: AuthenticationInput) => {
    const response = input.mode === "register"
      ? await register(input.firstname, input.lastname, input.email, input.password)
      : await login(input.email, input.password);
    setUser(response.user);
  };

  const signOut = async () => {
    await logout();
    setUser(null);
  };

  return (
    <StoreContext.Provider value={{
      products,
      categories,
      apiError,
      cart,
      user,
      notice,
      refreshCatalog,
      addToCart,
      changeQuantity,
      removeFromCart: productId => setCart(current => current.filter(line => line.product.id !== productId)),
      clearCart: () => setCart([]),
      authenticate,
      signOut,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore doit être utilisé dans StoreProvider.");
  return context;
}
