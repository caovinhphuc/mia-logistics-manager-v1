import {
  AppstoreOutlined,
  BarChartOutlined,
  BellOutlined,
  CheckCircleOutlined,
  CloseOutlined,
  DashboardOutlined,
  DeleteOutlined,
  DownloadOutlined,
  DownOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  FilterOutlined,
  LockOutlined,
  LogoutOutlined,
  MailOutlined,
  MenuOutlined,
  PlusOutlined,
  SearchOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  SyncOutlined,
  TeamOutlined,
  UserOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import React from "react";

const iconMap = {
  dashboard: DashboardOutlined,
  shopping_cart: ShoppingCartOutlined,
  inventory: AppstoreOutlined,
  people: UserOutlined,
  analytics: BarChartOutlined,
  account_balance: WalletOutlined,
  settings: SettingOutlined,
  search: SearchOutlined,
  menu: MenuOutlined,
  notifications: BellOutlined,
  logout: LogoutOutlined,
  add: PlusOutlined,
  edit: EditOutlined,
  delete: DeleteOutlined,
  view: EyeOutlined,
  download: DownloadOutlined,
  filter: FilterOutlined,
  sync: SyncOutlined,
  success: CheckCircleOutlined,
  warning: ExclamationCircleOutlined,
  close: CloseOutlined,
  arrow_down: DownOutlined,
  lock: LockOutlined,
  mail: MailOutlined,
  team: TeamOutlined,
};

interface IconProps {
  name: keyof typeof iconMap;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = 16,
  className,
  style,
  ...props
}) => {
  const IconComponent = iconMap[name];

  if (!IconComponent) {
    console.warn(`Icon "${name}" not found`);
    return null;
  }

  return (
    <IconComponent
      style={{ fontSize: size, ...style }}
      className={className}
      {...props}
    />
  );
};
