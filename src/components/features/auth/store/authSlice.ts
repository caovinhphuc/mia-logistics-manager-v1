// src/features/auth/store/authSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  department?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

// Load initial state from localStorage
const loadAuthState = (): AuthState => {
  try {
    const savedState = localStorage.getItem("mia_auth_state");
    if (savedState) {
      const parsed = JSON.parse(savedState);
      // Validate token expiry if exists
      if (parsed.token && parsed.expiresAt && Date.now() > parsed.expiresAt) {
        localStorage.removeItem("mia_auth_state");
        return getInitialState();
      }
      return {
        ...parsed,
        loading: false,
        error: null,
      };
    }
  } catch (error) {
    console.error("Error loading auth state:", error);
    localStorage.removeItem("mia_auth_state");
  }
  return getInitialState();
};

const getInitialState = (): AuthState => ({
  isAuthenticated: false,
  user: null,
  token: null,
  loading: false,
  error: null,
});

const initialState: AuthState = loadAuthState();

// Export getInitialState for use in store
export const getInitialAuthState = getInitialState;

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<User>) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload;
      state.token = "mock-token"; // TODO: Replace with real token
      state.error = null;

      // Save to localStorage with expiry
      const authData = {
        isAuthenticated: true,
        user: action.payload,
        token: "mock-token",
        expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
      };
      localStorage.setItem("mia_auth_state", JSON.stringify(authData));
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.error = action.payload;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.error = null;
      state.loading = false;

      // Clear localStorage
      localStorage.removeItem("mia_auth_state");
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const { loginStart, loginSuccess, loginFailure, logout, clearError } =
  authSlice.actions;
