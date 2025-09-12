import React, { useState } from "react";
import { Table, TableColumn } from "../components/molecules/Table";
import { Button } from "../components/atoms/Button";
import { Icon } from "../components/atoms/Icon";
import {
  formatDateTimeForTable,
  getRelativeTime,
  isToday,
  isYesterday,
} from "../utils/dateUtils";
import styles from "./ProductsPage.module.scss";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: "active" | "inactive" | "out_of_stock";
  createdAt: string;
}

const mockProducts: Product[] = [
  {
    id: "1",
    name: "iPhone 15 Pro",
    category: "Điện thoại",
    price: 29990000,
    stock: 50,
    status: "active",
    createdAt: "2024-01-15",
  },
  {
    id: "2",
    name: "Samsung Galaxy S24",
    category: "Điện thoại",
    price: 24990000,
    stock: 0,
    status: "out_of_stock",
    createdAt: "2024-01-14",
  },
  {
    id: "3",
    name: "MacBook Pro M3",
    category: "Laptop",
    price: 45990000,
    stock: 25,
    status: "active",
    createdAt: "2024-01-13",
  },
  {
    id: "4",
    name: "Dell XPS 13",
    category: "Laptop",
    price: 32990000,
    stock: 15,
    status: "inactive",
    createdAt: "2024-01-12",
  },
  {
    id: "5",
    name: "iPad Air",
    category: "Tablet",
    price: 18990000,
    stock: 30,
    status: "active",
    createdAt: "2024-01-11",
  },
];

const ProductsPage: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  const columns: TableColumn<Product>[] = [
    {
      key: "name",
      title: "Tên sản phẩm",
      dataIndex: "name",
      sortable: true,
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (value, record) => (
        <div className={styles.productInfo}>
          <div className={styles.productName}>{value}</div>
          <div className={styles.productId}>ID: {record.id}</div>
        </div>
      ),
    },
    {
      key: "category",
      title: "Danh mục",
      dataIndex: "category",
      sortable: true,
      sorter: (a, b) => a.category.localeCompare(b.category),
    },
    {
      key: "price",
      title: "Giá",
      dataIndex: "price",
      align: "right",
      sortable: true,
      sorter: (a, b) => a.price - b.price,
      render: (value) => (
        <span className={styles.price}>₫{value.toLocaleString("vi-VN")}</span>
      ),
    },
    {
      key: "stock",
      title: "Tồn kho",
      dataIndex: "stock",
      align: "center",
      sortable: true,
      sorter: (a, b) => a.stock - b.stock,
      render: (value) => (
        <span
          className={`${styles.stock} ${value === 0 ? styles.outOfStock : ""}`}
        >
          {value}
        </span>
      ),
    },
    {
      key: "status",
      title: "Trạng thái",
      dataIndex: "status",
      align: "center",
      render: (value) => {
        const statusConfig = {
          active: { label: "Hoạt động", className: styles.statusActive },
          inactive: { label: "Tạm dừng", className: styles.statusInactive },
          out_of_stock: {
            label: "Hết hàng",
            className: styles.statusOutOfStock,
          },
        };

        const config = statusConfig[value as keyof typeof statusConfig];
        return (
          <span className={`${styles.status} ${config.className}`}>
            {config.label}
          </span>
        );
      },
    },
    {
      key: "createdAt",
      title: "Ngày tạo",
      dataIndex: "createdAt",
      align: "center",
      sortable: true,
      sorter: (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      render: (value) => {
        const { date, time } = formatDateTimeForTable(value);
        const relativeTime = getRelativeTime(value);

        return (
          <div className={styles.dateInfo}>
            <div className={styles.date}>{date}</div>
            <div className={styles.time}>{time}</div>
            <div
              className={`${styles.relativeTime} ${
                isToday(value)
                  ? styles.today
                  : isYesterday(value)
                    ? styles.yesterday
                    : ""
              }`}
            >
              {relativeTime}
            </div>
          </div>
        );
      },
    },
    {
      key: "actions",
      title: "Thao tác",
      align: "center",
      render: (_, record) => (
        <div className={styles.actions}>
          <Button
            variant="outline"
            size="sm"
            icon={<Icon name="view" size={14} />}
            onClick={() => console.log("View", record.id)}
          >
            Xem
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<Icon name="edit" size={14} />}
            onClick={() => console.log("Edit", record.id)}
          >
            Sửa
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<Icon name="delete" size={14} />}
            onClick={() => console.log("Delete", record.id)}
          >
            Xóa
          </Button>
        </div>
      ),
    },
  ];

  const handlePageChange = (page: number, size: number) => {
    setCurrentPage(page);
  };

  const handleRowClick = (record: Product) => {
    console.log("Row clicked:", record);
  };

  return (
    <div className={styles.productsPage}>
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h1>Quản lý Sản phẩm</h1>
          <p>Danh sách tất cả sản phẩm trong hệ thống</p>
        </div>

        <div className={styles.actions}>
          <Button variant="outline" icon={<Icon name="download" />}>
            Xuất Excel
          </Button>
          <Button variant="primary" icon={<Icon name="add" />}>
            Thêm sản phẩm
          </Button>
        </div>
      </div>

      <div className={styles.tableSection}>
        <Table
          columns={columns}
          dataSource={mockProducts}
          rowKey="id"
          size="middle"
          bordered
          hoverable
          striped
          onRow={(record) => ({
            onClick: () => handleRowClick(record),
            className: styles.tableRow,
          })}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: mockProducts.length,
            onChange: handlePageChange,
          }}
        />
      </div>
    </div>
  );
};

export default ProductsPage;
