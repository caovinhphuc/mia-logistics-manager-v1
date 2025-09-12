// src/pages/RegisterPage.tsx
import React, { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/atoms/Button";
import { Icon } from "../components/atoms/Icon";
import AuthService, { RegisterData } from "../services/authService";
import styles from "./RegisterPage.module.scss";

const initialForm: RegisterData = {
  email: "",
  password: "",
  confirmPassword: "",
  name: "",
  fullName: "",
  role: "user",
  department: "",
};

const RegisterPage: React.FC = () => {
  const [form, setForm] = useState<RegisterData>(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const validate = useCallback(() => {
    const e: Record<string, string> = {};
    if (!form.fullName.trim()) e.fullName = "Họ tên là bắt buộc";
    if (!form.email.trim()) e.email = "Email là bắt buộc";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Email không hợp lệ";
    if (!form.password) e.password = "Mật khẩu là bắt buộc";
    else if (form.password.length < 6) e.password = "Ít nhất 6 ký tự";
    return e;
  }, [form]);

  const handleChange =
    (field: keyof RegisterData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm({ ...form, [field]: e.target.value });
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerMessage(null);
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    setLoading(true);
    try {
      const res = await AuthService.register(form);
      if (res.success) {
        setServerMessage("Đăng ký thành công! Chuyển tới đăng nhập...");
        setTimeout(() => navigate("/auth/login"), 1200);
      } else {
        setServerMessage(res.error || "Đăng ký thất bại");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.registerPage}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logo}>
            <Icon name="people" size={32} />
          </div>
          <h2>Đăng ký tài khoản</h2>
          <p className={styles.subtitle}>
            Tạo tài khoản mới để truy cập hệ thống
          </p>
        </div>

        {serverMessage && (
          <div
            className={`${styles.serverMessage} ${serverMessage.includes("thành công") ? styles.success : styles.error}`}
          >
            <Icon
              name={
                serverMessage.includes("thành công") ? "success" : "warning"
              }
              size={16}
            />
            {serverMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className={styles.form}>
          <div className={styles.field}>
            <label>
              <Icon name="people" size={14} />
              Họ tên
            </label>
            <div className={styles.inputWrapper}>
              <input
                value={form.fullName}
                onChange={handleChange("fullName")}
                placeholder="Nhập họ tên đầy đủ"
                className={errors.fullName ? styles.inputError : ""}
              />
            </div>
            {errors.fullName && (
              <span className={styles.error}>
                <Icon name="warning" size={12} />
                {errors.fullName}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label>
              <Icon name="mail" size={14} />
              Email
            </label>
            <div className={styles.inputWrapper}>
              <input
                type="email"
                value={form.email}
                onChange={handleChange("email")}
                placeholder="Nhập địa chỉ email"
                className={errors.email ? styles.inputError : ""}
              />
            </div>
            {errors.email && (
              <span className={styles.error}>
                <Icon name="warning" size={12} />
                {errors.email}
              </span>
            )}
          </div>

          <div className={styles.field}>
            <label>
              <Icon name="lock" size={14} />
              Mật khẩu
            </label>
            <div className={styles.passwordWrapper}>
              <input
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange("password")}
                placeholder="Tối thiểu 6 ký tự"
                className={errors.password ? styles.inputError : ""}
              />
              <button
                type="button"
                className={styles.toggle}
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                <Icon name={showPassword ? "close" : "view"} size={16} />
              </button>
            </div>
            {errors.password && (
              <span className={styles.error}>
                <Icon name="warning" size={12} />
                {errors.password}
              </span>
            )}
          </div>

          <div className={styles.fieldInline}>
            <div className={styles.inlineGroup}>
              <label>
                <Icon name="team" size={14} />
                Phòng ban
              </label>
              <div className={styles.inputWrapper}>
                <input
                  value={form.department}
                  onChange={handleChange("department")}
                  placeholder="VD: IT, Marketing"
                />
              </div>
            </div>
            <div className={styles.inlineGroup}>
              <label>
                <Icon name="people" size={14} />
                Vai trò
              </label>
              <div className={styles.inputWrapper}>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className={styles.select}
                >
                  <option value="user">Nhân viên</option>
                  <option value="manager">Quản lý</option>
                  <option value="admin">Quản trị viên</option>
                </select>
              </div>
            </div>
          </div>

          <div className={styles.terms}>
            <label className={styles.checkboxLabel}>
              <input type="checkbox" required />
              <span className={styles.checkmark}></span>
              Tôi đồng ý với <Link to="/terms">Điều khoản sử dụng</Link> và{" "}
              <Link to="/privacy">Chính sách bảo mật</Link>
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            disabled={loading}
            className={styles.submitButton}
            icon={!loading ? <Icon name="add" size={16} /> : undefined}
          >
            {loading ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
          </Button>
        </form>

        <div className={styles.footer}>
          <div className={styles.divider}>
            <span>hoặc</span>
          </div>
          <p>
            Đã có tài khoản? <Link to="/auth/login">Đăng nhập ngay</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
