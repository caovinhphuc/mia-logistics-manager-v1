import React from "react";
import { createBrowserRouter } from "react-router-dom";
import { MainLayout } from "./components/templates/MainLayout";
import { AuthLayout } from "./components/templates/AuthLayout";
import { ProtectedRoute } from "./components/features/auth/components/ProtectedRoute";
import { PlaceholderPage } from "./components/atoms/PlaceholderPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import DashboardPage from "./pages/DashboardPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: React.createElement(
      ProtectedRoute,
      null,
      React.createElement(MainLayout)
    ),
    children: [
      {
        index: true,
        element: React.createElement(DashboardPage),
      },
      {
        path: "products",
        element: React.createElement(PlaceholderPage, {
          title: "Sản phẩm",
          description: "Quản lý sản phẩm",
        }),
      },
      {
        path: "orders",
        element: React.createElement(PlaceholderPage, {
          title: "Đơn hàng",
          description: "Quản lý đơn hàng",
        }),
      },
      {
        path: "customers",
        element: React.createElement(PlaceholderPage, {
          title: "Khách hàng",
          description: "Quản lý khách hàng",
        }),
      },
    ],
  },
  {
    path: "/auth",
    element: React.createElement(AuthLayout),
    children: [
      {
        index: true,
        element: React.createElement(LoginPage),
      },
      {
        path: "login",
        element: React.createElement(LoginPage),
      },
      {
        path: "register",
        element: React.createElement(RegisterPage),
      },
      {
        path: "forgot-password",
        element: React.createElement(ForgotPasswordPage),
      },
    ],
  },
]);
