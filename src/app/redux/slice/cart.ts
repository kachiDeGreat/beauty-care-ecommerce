import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { BeautyProduct } from "../../types/product";

interface CartProduct extends BeautyProduct {
  total: number;
  addedAt: string;
}

interface CartItem {
  product: CartProduct;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
}

const initialState: CartState = {
  items: [],
  isOpen: false,
};

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: {
      reducer(
        state,
        action: PayloadAction<{ product: BeautyProduct; quantity: number }>
      ) {
        const { product, quantity } = action.payload;
        const existingItem = state.items.find(
          (item) => item.product.id === product.id
        );

        if (existingItem) {
          existingItem.quantity += quantity;
          existingItem.product.total =
            existingItem.quantity * (product.discountPrice || product.price);
        } else {
          state.items.push({
            product: {
              ...product,
              total: (product.discountPrice || product.price) * quantity,
              addedAt: new Date().toISOString(),
            },
            quantity,
          });
        }
      },
      prepare(product: BeautyProduct, quantity: number = 1) {
        return { payload: { product, quantity } };
      },
    },

    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter(
        (item) => item.product.id !== action.payload
      );
    },

    updateQuantity(
      state,
      action: PayloadAction<{ id: string; quantity: number }>
    ) {
      const item = state.items.find(
        (item) => item.product.id === action.payload.id
      );
      if (item) {
        item.quantity = action.payload.quantity;
        item.product.total =
          item.quantity * (item.product.discountPrice || item.product.price);
      }
    },

    clearCart(state) {
      state.items = [];
    },

    toggleCart(state) {
      state.isOpen = !state.isOpen;
    },

    openCart(state) {
      state.isOpen = true;
    },

    closeCart(state) {
      state.isOpen = false;
    },

    updateCartSlice(state, action: PayloadAction<CartItem[]>) {
      state.items = action.payload.map((item) => ({
        ...item,
        product: {
          ...item.product,
          total:
            item.product.price * item.quantity,
        },
      }));
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  toggleCart,
  openCart,
  closeCart,
  updateCartSlice,
} = cartSlice.actions;

export default cartSlice.reducer;
