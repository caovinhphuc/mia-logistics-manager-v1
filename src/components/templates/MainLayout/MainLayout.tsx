// src/components/templates/MainLayout/MainLayout.tsx
import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "../../organisms/Header";
import { Sidebar } from "../../organisms/Sidebar";
import styles from "./MainLayout.module.scss";

export const MainLayout: React.FC = () => {
  // Load sidebar state from localStorage, default to true
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    try {
      const saved = localStorage.getItem("sidebar-open");
      return saved ? JSON.parse(saved) : true;
    } catch {
      return true; // Fallback to default if localStorage fails
    }
  });

  // Save sidebar state to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem("sidebar-open", JSON.stringify(sidebarOpen));
    } catch {
      // Silently fail if localStorage is not available
    }
  }, [sidebarOpen]);

  // Add keyboard shortcut (Ctrl+B) to toggle sidebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "b") {
        e.preventDefault();
        setSidebarOpen((prev: boolean) => !prev);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className={styles.layout}>
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      <div
        className={`${styles.main} ${!sidebarOpen ? styles.mainSidebarClosed : ""}`}
      >
        <Header
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
          sidebarOpen={sidebarOpen}
        />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};
