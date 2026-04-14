export type UserRole = "admin" | "customer";

export type StarKind = "small" | "big" | "special";

export type CalendarEntry = {
  userId: string;
  date: string;
  skipped?: boolean;
  starType?: StarKind;
  consumed?: boolean;
};

export type User = {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  smallStars: number;
  bigStars: number;
  specialStars: number;
};

export type PriceOption = Partial<Record<StarKind, number>>;

export type ShopItem = {
  id: string;
  name: string;
  icon: string;
  stock: number;
  prices: PriceOption[];
};

export type InventoryRow = {
  userId: string;
  itemId: string;
  quantity: number;
};
