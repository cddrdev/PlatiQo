import React, { createContext, useCallback, useContext, useReducer, useEffect } from "react";
import { useAuth } from "./AuthContext";

const ACTIONS = {
  ADD_ITEM: "add-item",
  REMOVE_ITEM: "remove-item",
  INCREMENT: "increment-item",
  DECREMENT: "decrement-item",
  CLEAR: "clear-cart",
};

const loadCart = () => {
  try {
    const stored = localStorage.getItem("cart");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

function cartReducer(state, action) {
  const coincide = (item) =>
    item.id === action.payload.id &&
    (item.tipo ?? "normal") === (action.payload.tipo ?? "normal");

  switch (action.type) {
    case ACTIONS.ADD_ITEM: {
      const existing = state.some(coincide);
      if (existing) {
        return state.map((i) =>
          coincide(i) ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...state, { ...action.payload, quantity: 1 }];
    }
    case ACTIONS.REMOVE_ITEM:
      return state.filter((i) => !coincide(i));
    case ACTIONS.INCREMENT:
      return state.map((i) =>
        coincide(i) ? { ...i, quantity: i.quantity + 1 } : i
      );
    case ACTIONS.DECREMENT:
      return state
        .map((i) =>
          coincide(i)
            ? { ...i, quantity: Math.max(1, i.quantity - 1) }
            : i
        )
        .filter((i) => i.quantity > 0);
    case ACTIONS.CLEAR:
      return [];
    default:
      return state;
  }
}

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, dispatch] = useReducer(cartReducer, [], loadCart);
  const { user } = useAuth();

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    if (!user) {
      dispatch({ type: ACTIONS.CLEAR });
      localStorage.removeItem("cart");
    }
  }, [user]);

  const addItem = (item) => {
    if (item.id == null) {
      console.error("addItem recibió item sin id:", item);
      return;
    }
    const normalizedItem = {
      id: Number(item.id),
      tipo: item.tipo,
      title: item.title,
      desc: item.desc,
      image: item.image,
      price: Number(item.price),
    };
    dispatch({ type: ACTIONS.ADD_ITEM, payload: normalizedItem });
  };

  const removeItem = (item) =>
    dispatch({ type: ACTIONS.REMOVE_ITEM, payload: item });
  const increment = (item) =>
    dispatch({ type: ACTIONS.INCREMENT, payload: item });
  const decrement = (item) =>
    dispatch({ type: ACTIONS.DECREMENT, payload: item });
  const clearCart = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR });
    localStorage.removeItem("cart");
  }, []);

  const totalItems = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, i) => sum + i.quantity * (i.price || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addItem,
        removeItem,
        increment,
        decrement,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart debe usarse dentro de un <CartProvider>");
  }
  return context;
}
