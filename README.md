# MIA.vn - Hệ thống Quản lý Kinh doanh Thông minh

<div align="center">
  <img src="public/logo192.png" alt="Logo MIA.vn" width="120" height="120">

  <h3>🚀 Ứng dụng quản lý kinh doanh hiện đại với React & TypeScript</h3>

[![React](https://img.shields.io/badge/React-19.1.1-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-4.9.5-blue.svg)](https://www.typescriptlang.org/)
[![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-2.9.0-purple.svg)](https://redux-toolkit.js.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.17-cyan.svg)](https://tailwindcss.com/)
[![SCSS](https://img.shields.io/badge/SCSS-Sass-orange.svg)](https://sass-lang.com/)

</div>

---

## 📋 Tổng quan

**MIA.vn** là một hệ thống quản lý kinh doanh toàn diện được xây dựng với công nghệ hiện đại, cung cấp các tính năng quản lý sản phẩm, đơn hàng, khách hàng và dashboard thông minh.

### 🎯 Tính năng chính

- **🔐 Hệ thống xác thực**: Đăng nhập, đăng ký, quên mật khẩu với bảo mật cao
- **📊 Dashboard thông minh**: Theo dõi hiệu suất kinh doanh real-time
- **🛍️ Quản lý sản phẩm**: CRUD sản phẩm với phân loại và tìm kiếm
- **📦 Quản lý đơn hàng**: Xử lý đơn hàng từ tạo đến giao hàng
- **👥 Quản lý khách hàng**: Thông tin khách hàng và lịch sử mua hàng
- **🎨 Giao diện hiện đại**: UI/UX trực quan với theme màu cam chuyên nghiệp
- **📱 Responsive**: Tối ưu cho mọi thiết bị (desktop, tablet, mobile)

---

## 🛠️ Công nghệ sử dụng

### Frontend Core

- **React 19.1.1** - Thư viện UI hiện đại
- **TypeScript 4.9.5** - Type safety và developer experience
- **React Router DOM 7.8.2** - Client-side routing
- **Redux Toolkit 2.9.0** - State management
- **React Redux 9.2.0** - React-Redux integration

### Styling & UI

- **SCSS/Sass** - CSS preprocessor với design system
- **Tailwind CSS 3.4.17** - Utility-first CSS framework
- **PostCSS & Autoprefixer** - CSS processing và browser compatibility
- **Ant Design Icons 6.0.2** - Icon library

### Development Tools

- **ESLint** - Code linting và quality
- **Prettier** - Code formatting
- **Stylelint** - CSS/SCSS linting
- **Husky & lint-staged** - Git hooks
- **Webpack CLI** - Module bundling

### Testing & Quality

- **Jest** - Unit testing framework
- **React Testing Library** - Component testing
- **Cypress** - End-to-end testing
- **Storybook** - Component documentation

### Build & Deployment

- **React Scripts 5.0.1** - Build tooling
- **PostCSS CLI** - CSS processing
- **Semantic Release** - Automated versioning
- **Renovate** - Dependency updates

---

## 🚀 Cài đặt và Chạy

### Yêu cầu hệ thống

- **Node.js**: >= 16.0.0
- **npm**: >= 8.0.0
- **Git**: >= 2.0.0

### Cài đặt dependencies

```bash
# Clone repository
git clone <repository-url>
cd mia-vn

# Cài đặt dependencies
npm install

# Hoặc sử dụng yarn
yarn install
```

### Chạy ứng dụng

```bash
# Development mode
npm start
# Mở http://localhost:3000

# Production build
npm run build

# Chạy tests
npm test

# Lint code
npm run lint

# Format code
npm run format
```

---

## 📁 Cấu trúc dự án

```
mia-vn/
├── public/                 # Static files
├── src/
│   ├── components/         # React components
│   │   ├── atoms/         # Basic UI components
│   │   ├── molecules/     # Composite components
│   │   ├── organisms/     # Complex components
│   │   ├── templates/     # Layout templates
│   │   └── features/      # Feature-specific components
│   ├── pages/             # Page components
│   ├── services/          # API services
│   ├── store/             # Redux store
│   ├── styles/            # Global styles & design system
│   ├── types/             # TypeScript type definitions
│   └── utils/             # Utility functions
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

### 🎨 Design System

Dự án sử dụng design system nhất quán với:

- **Color Palette**: Theme màu cam chuyên nghiệp (#ff7800)
- **Typography**: Roboto font family
- **Spacing**: 8-point grid system
- **Components**: Atomic design methodology
- **Responsive**: Mobile-first approach

---

## 🔧 Cấu hình

### Environment Variables

Tạo file `.env.local`:

```env
REACT_APP_API_URL=http://localhost:3001
REACT_APP_APP_NAME=MIA.vn
REACT_APP_VERSION=1.0.0
```

### Tailwind CSS

Cấu hình trong `tailwind.config.js`:

```javascript
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#ff7800",
        // ... custom colors
      },
    },
  },
  plugins: [],
};
```

---

## 🧪 Testing

```bash
# Chạy tất cả tests
npm test

# Chạy tests với coverage
npm run test:coverage

# Chạy E2E tests
npm run test:e2e

# Chạy Storybook
npm run storybook
```

---

## 📦 Build & Deploy

### Production Build

```bash
# Tạo production build
npm run build

# Serve build locally
npx serve -s build
```

### Deployment

Dự án có thể deploy lên:

- **Vercel** (recommended)
- **Netlify**
- **AWS S3 + CloudFront**
- **Heroku**

---

## 🤝 Đóng góp

1. Fork repository
2. Tạo feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Tạo Pull Request

### Code Style

- Sử dụng TypeScript strict mode
- Follow ESLint rules
- Format code với Prettier
- Viết tests cho components mới
- Update documentation

---

## 📄 License

Dự án này được phát hành dưới [MIT License](LICENSE).

---

## 👥 Team

- **Frontend Developer**: [Tên developer]
- **UI/UX Designer**: [Tên designer]
- **Backend Developer**: [Tên developer]

---

## 📞 Liên hệ

- **Email**: contact@mia.vn
- **Website**: https://mia.vn
- **GitHub**: [Repository URL]

---

<div align="center">
  <p>Được xây dựng với ❤️ bởi team MIA.vn</p>
  <p>© 2024 MIA.vn. All rights reserved.</p>
</div>
