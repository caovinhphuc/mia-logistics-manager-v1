// src/pages/ForgotPasswordPage.tsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/atoms/Button";
import AuthService from "../services/authService";
import styles from "./ForgotPasswordPage.module.scss";

const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError("Email là bắt buộc");
      return;
    }
    setLoading(true);
    try {
      const res = await AuthService.forgotPassword(email);
      if (res.success) {
        setSent(true);
      } else {
        setError(res.message || "Không thể gửi yêu cầu");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h2>Quên mật khẩu</h2>
        <p className={styles.subtitle}>
          Nhập email để nhận hướng dẫn đặt lại mật khẩu
        </p>

        {sent ? (
          <div className={styles.notice}>
            <p>Nếu email tồn tại trong hệ thống, hướng dẫn đã được gửi.</p>
            <p className={styles.muted}>
              * Backend chưa triển khai gửi mail thực – đây là mô phỏng.
            </p>
            <div className={styles.actions}>
              <Link to="/auth/login">← Quay lại đăng nhập</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              {error && <span className={styles.error}>{error}</span>}
            </div>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              disabled={loading}
            >
              {loading ? "Đang gửi..." : "Gửi yêu cầu"}
            </Button>
            <div className={styles.links}>
              <Link to="/auth/login">Quay lại đăng nhập</Link>
              <Link to="/auth/register">Tạo tài khoản</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
