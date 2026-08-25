import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { BeautyProduct } from "../../types/product";

interface ProductsState {
  items: BeautyProduct[];
  loading: boolean;
  lastFetched: string | null;
}

const initialState: ProductsState = {
  items: [],
  loading: false,
  lastFetched: null,
};

export const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<BeautyProduct[]>) => {
      state.items = action.payload;
      state.lastFetched = new Date().toISOString();
    },
    addProduct: (state, action: PayloadAction<BeautyProduct>) => {
      const exists = state.items.some((p) => p.id === action.payload.id);
      if (!exists) {
        state.items.unshift(action.payload);
      }
    },
    updateProduct: (state, action: PayloadAction<BeautyProduct>) => {
      const idx = state.items.findIndex((p) => p.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = action.payload;
      }
    },
    removeProduct: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((p) => p.id !== action.payload);
    },
    setProductsLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    // Legacy alias
    setListedItems: (state, action: PayloadAction<BeautyProduct[]>) => {
      state.items = action.payload;
      state.lastFetched = new Date().toISOString();
    },
  },
});

export const {
  setProducts,
  addProduct,
  updateProduct,
  removeProduct,
  setProductsLoading,
  setListedItems,
} = productsSlice.actions;

export default productsSlice.reducer;
