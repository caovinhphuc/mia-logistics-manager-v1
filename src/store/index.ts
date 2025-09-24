// src/store/index.ts
import { configureStore } from "@reduxjs/toolkit";
import {
  authSlice,
  getInitialAuthState,
} from "../components/features/auth/store/authSlice";
import { customersSlice } from "../components/features/customers/store/customersSlice";
import { ordersSlice } from "../components/features/orders/store/ordersSlice";
import { productsSlice } from "../components/features/products/store/productsSlice";

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    products: productsSlice.reducer,
    orders: ordersSlice.reducer,
    customers: customersSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST"],
      },
    }),
  preloadedState: {
    // Preload auth state from localStorage if available
    auth: (() => {
      try {
        const savedState = localStorage.getItem("mia_auth_state");
        if (savedState) {
          const parsed = JSON.parse(savedState);
          if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
            localStorage.removeItem("mia_auth_state");
            return getInitialAuthState();
          }
          return {
            ...parsed,
            loading: false,
            error: null,
          };
        }
      } catch (error) {
        console.error("Error preloading auth state:", error);
        localStorage.removeItem("mia_auth_state");
      }
      return getInitialAuthState();
    })(),
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
