// src/services/authService.ts
import { store } from "../store";
import { authSlice } from "../components/features/auth/store/authSlice";

// Interfaces
export interface RegisterData {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  fullName: string;
  phone?: string;
  company?: string;
  department?: string;
  role?: string;
}

export interface LoginResult {
  success: boolean;
  user?: any;
  error?: string;
}

export interface HealthCheckResult {
  status: "healthy" | "unhealthy";
  message?: string;
}

class AuthService {
  // Kiểm tra trạng thái đăng nhập
  isAuthenticated(): boolean {
    const state = store.getState();

    // Check Redux state first
    if (state.auth.isAuthenticated && state.auth.user) {
      return true;
    }

    // Fallback to localStorage check
    try {
      const savedAuth = localStorage.getItem("mia_auth_state");
      if (savedAuth) {
        const authData = JSON.parse(savedAuth);
        if (authData.isAuthenticated && authData.user && authData.expiresAt) {
          // Check if token is expired
          if (Date.now() > authData.expiresAt) {
            localStorage.removeItem("mia_auth_state");
            return false;
          }
          return true;
        }
      }
    } catch (error) {
      console.error("Error checking auth from localStorage:", error);
      localStorage.removeItem("mia_auth_state");
    }

    return false;
  }

  // Lấy thông tin user hiện tại
  getCurrentUser() {
    const state = store.getState();

    // Check Redux state first
    if (state.auth.user) {
      return state.auth.user;
    }

    // Fallback to localStorage
    try {
      const savedAuth = localStorage.getItem("mia_auth_state");
      if (savedAuth) {
        const authData = JSON.parse(savedAuth);
        if (
          authData.user &&
          authData.expiresAt &&
          Date.now() <= authData.expiresAt
        ) {
          return authData.user;
        }
      }
    } catch (error) {
      console.error("Error getting user from localStorage:", error);
    }

    return null;
  }

  // Đăng nhập
  async login(
    email: string,
    password: string,
    rememberMe?: boolean
  ): Promise<LoginResult> {
    try {
      // TODO: Thay thế bằng API call thực tế
      // const response = await fetch('/api/auth/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ email, password, rememberMe })
      // });

      // Tạm thời mock login thành công
      const mockUser = {
        id: "1",
        email: email,
        name: "Người dùng",
        role: "admin",
        department: "IT",
      };

      store.dispatch(authSlice.actions.loginSuccess(mockUser));
      return { success: true, user: mockUser };
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, error: "Đăng nhập thất bại" };
    }
  }

  // Đăng xuất
  logout(sessionId?: string): void {
    // TODO: Call logout API if sessionId provided
    // if (sessionId) {
    //   await fetch('/api/auth/logout', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ sessionId })
    //   });
    // }
    store.dispatch(authSlice.actions.logout());
  }

  // Lấy session hiện tại
  getCurrentSession() {
    const user = this.getCurrentUser();
    if (!user) return null;

    return {
      session_id: "mock-session-id", // TODO: Replace with real session ID
      user_id: user.id,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    };
  }

  // Kiểm tra quyền
  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    // TODO: Implement permission logic based on user role
    return true;
  }

  // Kiểm tra session hết hạn
  isSessionExpired(): boolean {
    try {
      const savedAuth = localStorage.getItem("mia_auth_state");
      if (savedAuth) {
        const authData = JSON.parse(savedAuth);
        if (authData.expiresAt) {
          return Date.now() > authData.expiresAt;
        }
      }
    } catch (error) {
      console.error("Error checking session expiry:", error);
    }

    // Fallback to session check
    const session = this.getCurrentSession();
    if (!session) return true;

    return new Date() > session.expires_at;
  }

  // Health check
  async healthCheck(): Promise<HealthCheckResult> {
    // TODO: Replace with real API call
    // const response = await fetch('/api/health');
    // return await response.json();

    // Mock health check
    return { status: "healthy", message: "Server is running" };
  }

  // Đăng ký
  async register(data: RegisterData): Promise<LoginResult> {
    try {
      // TODO: Replace with real API call
      // const response = await fetch('/api/auth/register', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(data)
      // });

      // Mock registration success
      const mockUser = {
        id: "2",
        email: data.email,
        name: data.name,
        role: "user",
        department: "General",
      };

      store.dispatch(authSlice.actions.loginSuccess(mockUser));
      return { success: true, user: mockUser };
    } catch (error) {
      console.error("Registration error:", error);
      return { success: false, error: "Đăng ký thất bại" };
    }
  }

  // Quên mật khẩu
  async forgotPassword(
    email: string
  ): Promise<{ success: boolean; message?: string }> {
    // TODO: Replace with real API call
    // const response = await fetch('/api/auth/forgot-password', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ email })
    // });

    // Mock forgot password
    return { success: true, message: "Email đã được gửi" };
  }
}

const authService = new AuthService();
export default authService;
