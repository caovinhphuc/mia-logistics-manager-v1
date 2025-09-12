import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "../../../services/authService";
import { Button } from "../../atoms/Button";
import { Icon } from "../../atoms/Icon";
import styles from "./Header.module.scss";

interface HeaderProps {
  onMenuToggle: () => void;
  sidebarOpen?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onMenuToggle,
  sidebarOpen = true,
}) => {
  const navigate = useNavigate();
  const [user] = useState(AuthService.getCurrentUser());

  const handleLogout = async () => {
    try {
      const session = AuthService.getCurrentSession();
      await AuthService.logout(session?.session_id);
      navigate("/auth/login");
    } catch (error) {
      console.error("Logout error:", error);
      // Force logout even if API call fails
      navigate("/auth/login");
    }
  };

  return (
    <header
      className={`${styles.header} ${!sidebarOpen ? styles.headerSidebarClosed : ""}`}
    >
      <div className={styles.leftSection}>
        <Button
          variant="primary"
          size="sm"
          onClick={onMenuToggle}
          icon={<Icon name="menu" />}
          className={`${styles.menuButton} ${sidebarOpen ? styles.menuButtonOpen : styles.menuButtonClosed}`}
        >
          {sidebarOpen ? "Thu nhỏ" : "Mở rộng"}
        </Button>

        <div className={styles.brandSection}>
          <h1 className={styles.pageTitle}>🏢 MIA.vn</h1>
        </div>
      </div>

      <div className={styles.rightSection}>
        <div className={styles.quickActions}>
          <Button
            variant="outline"
            size="sm"
            icon={<Icon name="notifications" />}
            className={styles.iconButton}
          >
            Thông báo
          </Button>

          <Button
            variant="outline"
            size="sm"
            icon={<Icon name="settings" />}
            className={styles.iconButton}
          >
            Cài đặt
          </Button>
        </div>

        <div className={styles.userSection}>
          <div className={styles.userInfo}>
            <span className={styles.userName}>
              {user?.name || "Admin User"}
            </span>
            <span className={styles.userRole}>
              {user?.role === "admin"
                ? "Quản trị viên"
                : user?.department || "Nhân viên"}
            </span>
          </div>
          <div className={styles.avatar}>
            <Icon name="people" size={20} />
          </div>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={<Icon name="logout" />}
          className={styles.logoutButton}
          onClick={handleLogout}
        >
          Đăng xuất
        </Button>
      </div>
    </header>
  );
};
