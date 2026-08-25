import { createSlice, PayloadAction } from "@reduxjs/toolkit";

/* ── Simplified 4-step beauty order pipeline ── */
export type OrderStatus =
  | "pending"     // Payment received, order placed
  | "confirmed"   // Admin confirmed / preparing
  | "shipped"     // Dispatched for delivery
  | "delivered";  // Customer received

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  discountPrice?: number;
  image?: string;
  quantity: number;
  total: number;
  category?: string;
}

export interface ShippingDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
}

export interface PaymentDetails {
  amount: string;
  reference: string;
  transactionDate: string;
  email: string;
}

export interface Order {
  id: string;
  orderId: string;
  items: OrderItem[];
  shippingDetails: ShippingDetails;
  paymentDetails: PaymentDetails;
  shippingCost: number;
  subtotal: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

interface OrdersState {
  orders: Order[];
  totalOrders: number;
}

const initialState: OrdersState = {
  orders: [],
  totalOrders: 0,
};

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    addOrder: (state, action: PayloadAction<Order>) => {
      // Prevent duplicates
      const exists = state.orders.some(
        (o) => o.orderId === action.payload.orderId
      );
      if (!exists) {
        state.orders.unshift(action.payload);
        state.totalOrders += 1;
      }
    },

    updateOrderStatus: (
      state,
      action: PayloadAction<{ orderId: string; status: OrderStatus }>
    ) => {
      const { orderId, status } = action.payload;
      const order = state.orders.find((o) => o.orderId === orderId);
      if (order) {
        order.status = status;
        order.updatedAt = new Date().toISOString();
      }
    },

    clearOrders: (state) => {
      state.orders = [];
      state.totalOrders = 0;
    },

    removeOrder: (state, action: PayloadAction<string>) => {
      state.orders = state.orders.filter(
        (o) => o.orderId !== action.payload
      );
      state.totalOrders = Math.max(0, state.totalOrders - 1);
    },
    setOrders: (state, action: PayloadAction<Order[]>) => {
      state.orders = action.payload;
      state.totalOrders = action.payload.length;
    }
  },
});

export const {
  addOrder,
  updateOrderStatus,
  clearOrders,
  removeOrder,
  setOrders
} = ordersSlice.actions;

// Legacy alias for backwards compatibility
export const addPaidOrder = addOrder;
export const setPaidOrders = setOrders;

export default ordersSlice.reducer;
