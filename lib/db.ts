/**
 * Persistence: JSON files under ./data when KV env is unset (local dev).
 * On Vercel: link a KV / Redis integration — KV_REST_API_URL + KV_REST_API_TOKEN
 * (often injected when you connect storage in the Vercel dashboard).
 */
import fs from "fs";
import path from "path";
import { ensureCurrentMonthPopulated } from "./populateMonth";
import type {
  CalendarEntry,
  InventoryRow,
  ShopItem,
  User,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");

const KV_KEYS = {
  users: "star-shopu:users",
  shop: "star-shopu:shop",
  inventory: "star-shopu:inventory",
  stars: "star-shopu:stars",
} as const;

function shouldUseKv(): boolean {
  return Boolean(
    process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN
  );
}

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(file: string, fallback: T): T {
  ensureDir();
  const p = path.join(DATA_DIR, file);
  if (!fs.existsSync(p)) {
    fs.writeFileSync(p, JSON.stringify(fallback, null, 2), "utf-8");
    return fallback;
  }
  return JSON.parse(fs.readFileSync(p, "utf-8")) as T;
}

function writeJsonFile<T>(file: string, data: T) {
  ensureDir();
  const p = path.join(DATA_DIR, file);
  fs.writeFileSync(p, JSON.stringify(data, null, 2), "utf-8");
}

async function kvGet<T>(key: string): Promise<T | null> {
  const { kv } = await import("@vercel/kv");
  return (await kv.get<T>(key)) ?? null;
}

async function kvSet<T>(key: string, value: T): Promise<void> {
  const { kv } = await import("@vercel/kv");
  await kv.set(key, value);
}

const SEED_USERS: User[] = [
  {
    id: "u_admin",
    username: "admin",
    password: "admin",
    role: "admin",
    smallStars: 99,
    bigStars: 99,
    specialStars: 99,
  },
  {
    id: "u_cust",
    username: "customer",
    password: "customer",
    role: "customer",
    smallStars: 0,
    bigStars: 0,
    specialStars: 0,
  },
];

const TICKET = "🎫";

const LEGACY_SHOP_IDS = new Set([
  "spark_drop",
  "berry_juice",
  "moon_cookie",
  "star_wand",
]);

const SEED_SHOP: ShopItem[] = [
  {
    id: "cuddle_ext_15",
    name: "15 min cuddle extension",
    icon: TICKET,
    stock: 99,
    prices: [{ small: 3 }, { big: 2 }],
  },
  {
    id: "pluck_pass",
    name: "Pluck pass",
    icon: TICKET,
    stock: 99,
    prices: [{ big: 14 }],
  },
  {
    id: "facemask_pass",
    name: "Facemask pass",
    icon: TICKET,
    stock: 99,
    prices: [{ big: 5 }],
  },
  {
    id: "makeup_pass",
    name: "Makeup pass",
    icon: TICKET,
    stock: 99,
    prices: [{ special: 8 }],
  },
  {
    id: "wash_dish_pass",
    name: "Wash dish pass",
    icon: TICKET,
    stock: 99,
    prices: [{ small: 2 }],
  },
  {
    id: "japanese_hamburger",
    name: "Japanese Hamburger",
    icon: TICKET,
    stock: 99,
    prices: [{ big: 3 }],
  },
  {
    id: "tickle_offense",
    name: "5 second tickle pass (no offense)",
    icon: TICKET,
    stock: 99,
    prices: [{ small: 2 }],
  },
  {
    id: "tickle_defense",
    name: "2 second tickle pass (no defense)",
    icon: TICKET,
    stock: 99,
    prices: [{ big: 1 }],
  },
];

export async function getUsers(): Promise<User[]> {
  if (!shouldUseKv()) {
    return readJsonFile<User[]>("users.json", SEED_USERS);
  }
  const data = await kvGet<User[]>(KV_KEYS.users);
  if (!data) {
    await kvSet(KV_KEYS.users, SEED_USERS);
    return SEED_USERS;
  }
  return data;
}

export async function saveUsers(users: User[]): Promise<void> {
  if (!shouldUseKv()) {
    writeJsonFile("users.json", users);
    return;
  }
  await kvSet(KV_KEYS.users, users);
}

export async function getShop(): Promise<ShopItem[]> {
  let items: ShopItem[];
  if (!shouldUseKv()) {
    items = readJsonFile<ShopItem[]>("shop.json", SEED_SHOP);
  } else {
    const stored = await kvGet<ShopItem[]>(KV_KEYS.shop);
    items = stored ?? SEED_SHOP;
    if (!stored) await kvSet(KV_KEYS.shop, items);
  }

  if (items.some((i) => LEGACY_SHOP_IDS.has(i.id))) {
    items = [...SEED_SHOP];
    await saveShop(items);
  }
  return items.map((i) => ({ ...i, icon: TICKET }));
}

export async function saveShop(items: ShopItem[]): Promise<void> {
  if (!shouldUseKv()) {
    writeJsonFile("shop.json", items);
    return;
  }
  await kvSet(KV_KEYS.shop, items);
}

export async function getInventory(): Promise<InventoryRow[]> {
  if (!shouldUseKv()) {
    return readJsonFile<InventoryRow[]>("inventory.json", []);
  }
  return (await kvGet<InventoryRow[]>(KV_KEYS.inventory)) ?? [];
}

export async function saveInventory(rows: InventoryRow[]): Promise<void> {
  if (!shouldUseKv()) {
    writeJsonFile("inventory.json", rows);
    return;
  }
  await kvSet(KV_KEYS.inventory, rows);
}

export async function readCalendarEntries(): Promise<CalendarEntry[]> {
  if (!shouldUseKv()) {
    return readJsonFile<CalendarEntry[]>("stars.json", []);
  }
  return (await kvGet<CalendarEntry[]>(KV_KEYS.stars)) ?? [];
}

export async function saveCalendar(entries: CalendarEntry[]): Promise<void> {
  if (!shouldUseKv()) {
    writeJsonFile("stars.json", entries);
    return;
  }
  await kvSet(KV_KEYS.stars, entries);
}

export async function getTheCustomerUserId(): Promise<string> {
  const users = await getUsers();
  const c = users.find((u) => u.role === "customer");
  return c?.id ?? "u_cust";
}

export async function getCalendar(): Promise<CalendarEntry[]> {
  const raw = await readCalendarEntries();
  const users = await getUsers();
  const out = ensureCurrentMonthPopulated(raw, users);
  if (out.changed) {
    await saveCalendar(out.entries);
    await saveUsers(out.users);
    return out.entries;
  }
  return raw;
}

export async function getUserById(id: string): Promise<User | undefined> {
  const users = await getUsers();
  return users.find((u) => u.id === id);
}

export async function getUserByUsername(
  username: string
): Promise<User | undefined> {
  const users = await getUsers();
  return users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );
}
