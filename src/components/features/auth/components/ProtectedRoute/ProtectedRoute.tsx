// src/features/auth/components/ProtectedRoute/ProtectedRoute.tsx
import React, { useEffect, useState, useRef } from "react";
import { Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../../../store";
import { authSlice } from "../../store/authSlice";
import AuthService from "../../../../../services/authService";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const dispatch = useDispatch();
  const { isAuthenticated, user, loading } = useSelector(
    (state: RootState) => state.auth
  );
  const [isChecking, setIsChecking] = useState(true);
  const hasCheckedRef = useRef(false);

  useEffect(() => {
    // Only check once on mount
    if (hasCheckedRef.current) return;

    const checkAuthStatus = async () => {
      try {
        // Check if we have auth data in localStorage
        const savedAuth = localStorage.getItem("mia_auth_state");
        if (savedAuth) {
          const authData = JSON.parse(savedAuth);

          // Check if token is expired
          if (authData.expiresAt && Date.now() > authData.expiresAt) {
            localStorage.removeItem("mia_auth_state");
            dispatch(authSlice.actions.logout());
          } else if (
            authData.isAuthenticated &&
            authData.user &&
            !isAuthenticated
          ) {
            // Only restore if not already authenticated
            dispatch(authSlice.actions.loginSuccess(authData.user));
          }
        }

        // Additional validation with AuthService only if authenticated
        if (isAuthenticated && user) {
          const isValid =
            AuthService.isAuthenticated() && !AuthService.isSessionExpired();
          if (!isValid) {
            dispatch(authSlice.actions.logout());
          }
        }
      } catch (error) {
        console.error("Auth check error:", error);
        dispatch(authSlice.actions.logout());
      } finally {
        setIsChecking(false);
        hasCheckedRef.current = true;
      }
    };

    checkAuthStatus();
  }, [dispatch, isAuthenticated, user]); // Include dependencies but use ref to prevent loops

  // Show loading while checking auth status
  if (isChecking || loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          fontSize: "16px",
          color: "#666",
        }}
      >
        Đang kiểm tra xác thực...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
