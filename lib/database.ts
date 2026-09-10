/**
 * มายมอสแช่แข็ง (Mos Frozen Food POS) - Unified Database & Business Logic Repository
 * Supports both Real Supabase Cloud DB and Persistent Local Relational Storage Engine
 */

import { supabase, isSupabaseConfigured } from './supabase';

export type ProductUnit = 'แพ็ก' | 'ถุง' | 'กล่อง' | 'กิโลกรัม' | 'ชิ้น';
export type ExpiryStatus = 'normal' | 'near_exp' | 'expired';
export type MovementType = 'STOCK_IN' | 'STOCK_OUT' | 'SALE' | 'RETURN' | 'ADJUSTMENT';

export interface Category {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone?: string;
  contactPerson?: string;
  address?: string;
}

export interface ProductBatch {
  id: string;
  productId: string;
  batchNumber: string;
  productionDate: string;
  expirationDate: string;
  costPrice: number;
  initialStock: number;
  currentStock: number;
  supplierId?: string;
  createdAt: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  categoryName?: string;
  description: string;
  image: string;
  unit: ProductUnit;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  minimumStock: number;
  status: 'active' | 'inactive' | 'out_of_stock';
  mfgDate?: string;
  expDate?: string;
  supplierId?: string;
  batches?: ProductBatch[];
  expiryStatus?: ExpiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  notes?: string;
  totalSpent: number;
  ordersCount: number;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  batchId?: string;
  batchNumber?: string;
  quantity: number;
  unit: string;
  sellingPrice: number;
  costPrice: number;
  subtotal: number;
  profit: number;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  sellerId?: string;
  sellerName: string;
  subtotal: number;
  discountType: 'NONE' | 'PERCENT' | 'FIXED';
  discountValue: number;
  discountAmount: number;
  total: number;
  totalCost: number;
  totalProfit: number;
  paymentMethod: 'CASH' | 'PROMPTPAY';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
  notes?: string;
  createdAt: string;
  items?: OrderItem[];
  payment?: {
    receivedAmount?: number;
    changeAmount?: number;
    transactionRef?: string;
  };
}

export interface InventoryMovement {
  id: string;
  productId: string;
  productName: string;
  batchId?: string;
  batchNumber?: string;
  quantity: number; // positive for in, negative for out
  type: MovementType;
  reason: string;
  userId?: string;
  userName: string;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  phone: string;
  address: string;
  promptpay: string;
  currency: string;
  receiptFooter: string;
  theme: 'dark' | 'light';
}

// Default Seed Data
const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-sashimi', name: 'ซาชิมิ & ซูชิ', description: 'ปลาดิบและเนื้อดิบเกรดพรีเมียม', icon: 'Fish' },
  { id: 'cat-seafood', name: 'อาหารทะเลแช่แข็ง', description: 'กุ้ง หอย ปู ปลาหมึก คัดพิเศษ', icon: 'Waves' },
  { id: 'cat-meat', name: 'เนื้อวัว & ชาบู', description: 'วากิวและเนื้อสไลด์สำหรับปิ้งย่างชาบู', icon: 'Beef' },
  { id: 'cat-snack', name: 'ของทานเล่น & เกี๊ยว', description: 'ทาโกะยากิ เกี๊ยวซ่า ถั่วแระ พร้อมทาน', icon: 'Cookie' },
  { id: 'cat-soup', name: 'ซุป & เครื่องปรุง', description: 'ซุปมิโซะ โชยุ วาซาบิ', icon: 'Soup' },
];

const DEFAULT_SUPPLIERS: Supplier[] = [
  { id: 'sup-1', name: 'บริษัท โตเกียว ซีฟู้ดส์ จำกัด', phone: '02-888-9991', contactPerson: 'คุณมานพ' },
  { id: 'sup-2', name: 'บริษัท สยามวากิว อิมพอร์ต จำกัด', phone: '02-555-1234', contactPerson: 'คุณศิริพร' },
];

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: '1',
    sku: 'MOS-SAL-01',
    name: 'แซลมอนซาชิมิแช่แข็ง',
    categoryId: 'cat-sashimi',
    description: 'แซลมอนนอร์เวย์เกรดซาชิมิ แล่สดแช่แข็งคงความสดฉ่ำ',
    image: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?q=80&w=600&auto=format&fit=crop',
    unit: 'แพ็ก',
    costPrice: 200,
    sellingPrice: 350,
    stock: 20,
    minimumStock: 5,
    status: 'active',
    mfgDate: '2026-08-01',
    expDate: '2026-10-15',
    supplierId: 'sup-1',
    createdAt: '2026-08-01T08:00:00Z',
    updatedAt: '2026-08-01T08:00:00Z',
  },
  {
    id: '2',
    sku: 'MOS-IKU-02',
    name: 'ไข่ปลาแซลมอน (อิคุระ) แช่แข็ง',
    categoryId: 'cat-sashimi',
    description: 'ไข่ปลาแซลมอนหมักโชยุ รสชาติกลมกล่อม เม็ดเต่งตึง',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=600&auto=format&fit=crop',
    unit: 'กล่อง',
    costPrice: 300,
    sellingPrice: 450,
    stock: 15,
    minimumStock: 5,
    status: 'active',
    mfgDate: '2026-08-10',
    expDate: '2026-10-30',
    supplierId: 'sup-1',
    createdAt: '2026-08-10T08:00:00Z',
    updatedAt: '2026-08-10T08:00:00Z',
  },
  {
    id: '3',
    sku: 'MOS-UNA-03',
    name: 'ปลาไหลญี่ปุ่นย่างซีอิ๊ว (อุนางิ)',
    categoryId: 'cat-sashimi',
    description: 'ปลาไหลอุนางิย่างซีอิ๊ว เนื้อนุ่ม หอมหวาน พร้อมอุ่นทาน',
    image: 'https://images.unsplash.com/photo-1615486171448-4fd134ab68c1?q=80&w=600&auto=format&fit=crop',
    unit: 'แพ็ก',
    costPrice: 180,
    sellingPrice: 280,
    stock: 30,
    minimumStock: 8,
    status: 'active',
    mfgDate: '2026-07-20',
    expDate: '2026-12-01',
    supplierId: 'sup-1',
    createdAt: '2026-07-20T08:00:00Z',
    updatedAt: '2026-07-20T08:00:00Z',
  },
  {
    id: '4',
    sku: 'MOS-TAK-04',
    name: 'ทาโกะยากิแช่แข็ง',
    categoryId: 'cat-snack',
    description: 'ทาโกะยากิไส้ปลาหมึกยักษ์ แป้งกรอบนอกนุ่มใน',
    image: 'https://images.unsplash.com/photo-1582260655490-674403cd030e?q=80&w=600&auto=format&fit=crop',
    unit: 'ถุง',
    costPrice: 70,
    sellingPrice: 120,
    stock: 50,
    minimumStock: 15,
    status: 'active',
    mfgDate: '2026-08-15',
    expDate: '2026-11-10',
    supplierId: 'sup-1',
    createdAt: '2026-08-15T08:00:00Z',
    updatedAt: '2026-08-15T08:00:00Z',
  },
  {
    id: '5',
    sku: 'MOS-GYO-05',
    name: 'เกี๊ยวซ่าหมูสไตล์ญี่ปุ่น',
    categoryId: 'cat-snack',
    description: 'เกี๊ยวซ่าแป้งบาง ไส้หมูผสมกะหล่ำปลี อร่อยกลมกล่อม',
    image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?q=80&w=600&auto=format&fit=crop',
    unit: 'ถุง',
    costPrice: 50,
    sellingPrice: 100,
    stock: 45,
    minimumStock: 10,
    status: 'active',
    mfgDate: '2026-08-05',
    expDate: '2026-12-15',
    supplierId: 'sup-1',
    createdAt: '2026-08-05T08:00:00Z',
    updatedAt: '2026-08-05T08:00:00Z',
  },
  {
    id: '6',
    sku: 'MOS-EDA-06',
    name: 'ถั่วแระญี่ปุ่น (เอดามาเมะ)',
    categoryId: 'cat-snack',
    description: 'ถั่วแระญี่ปุ่นต้มเกลือแช่แข็ง รสชาติสดใหม่',
    image: 'https://images.unsplash.com/photo-1551025686-3f114cdae86a?q=80&w=600&auto=format&fit=crop',
    unit: 'ถุง',
    costPrice: 30,
    sellingPrice: 60,
    stock: 100,
    minimumStock: 20,
    status: 'active',
    mfgDate: '2026-08-12',
    expDate: '2026-12-30',
    supplierId: 'sup-1',
    createdAt: '2026-08-12T08:00:00Z',
    updatedAt: '2026-08-12T08:00:00Z',
  },
  {
    id: '7',
    sku: 'MOS-WAG-07',
    name: 'เนื้อวากิว A5 สไลด์ชาบู',
    categoryId: 'cat-meat',
    description: 'เนื้อวากิวญี่ปุ่นระดับพรีเมียม ลายหินอ่อน ละลายในปาก',
    image: 'https://images.unsplash.com/photo-1603048297172-c92544798d5e?q=80&w=600&auto=format&fit=crop',
    unit: 'แพ็ก',
    costPrice: 650,
    sellingPrice: 950,
    stock: 10,
    minimumStock: 4,
    status: 'active',
    mfgDate: '2026-08-01',
    expDate: '2026-10-20',
    supplierId: 'sup-2',
    createdAt: '2026-08-01T08:00:00Z',
    updatedAt: '2026-08-01T08:00:00Z',
  },
  {
    id: '8',
    sku: 'MOS-MIS-08',
    name: 'ซุปมิโซะกึ่งสำเร็จรูปแช่แข็ง',
    categoryId: 'cat-soup',
    description: 'ซุปมิโซะสูตรดั้งเดิม พร้อมเต้าหู้และสาหร่ายวากาเมะ',
    image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?q=80&w=600&auto=format&fit=crop',
    unit: 'แพ็ก',
    costPrice: 40,
    sellingPrice: 80,
    stock: 60,
    minimumStock: 15,
    status: 'active',
    mfgDate: '2026-08-10',
    expDate: '2026-11-25',
    supplierId: 'sup-1',
    createdAt: '2026-08-10T08:00:00Z',
    updatedAt: '2026-08-10T08:00:00Z',
  },
  {
    id: '9',
    sku: 'MOS-KAN-09',
    name: 'ปูอัดญี่ปุ่นเกรดพรีเมียม',
    categoryId: 'cat-sashimi',
    description: 'ปูอัดเนื้อแน่น เส้นใยชัดเจน หอมหวาน รสชาติต้นตำรับ',
    image: 'https://plus.unsplash.com/premium_photo-1678110543322-a7204de07d08?q=80&w=600&auto=format&fit=crop',
    unit: 'แพ็ก',
    costPrice: 80,
    sellingPrice: 150,
    stock: 40,
    minimumStock: 10,
    status: 'active',
    mfgDate: '2026-08-01',
    expDate: '2026-11-05',
    supplierId: 'sup-1',
    createdAt: '2026-08-01T08:00:00Z',
    updatedAt: '2026-08-01T08:00:00Z',
  },
  {
    id: '10',
    sku: 'MOS-OCT-10',
    name: 'หนวดปลาหมึกยักษ์ (ทาโกะ) แช่แข็ง',
    categoryId: 'cat-seafood',
    description: 'หนวดทาโกะต้มสุกแช่แข็ง หั่นชิ้น ซาชิมิหรือย่างอร่อยมาก',
    image: 'https://images.unsplash.com/photo-1565557618956-654d0bf942ac?q=80&w=600&auto=format&fit=crop',
    unit: 'กิโลกรัม',
    costPrice: 200,
    sellingPrice: 320,
    stock: 25,
    minimumStock: 8,
    status: 'active',
    mfgDate: '2026-08-01',
    expDate: '2026-10-18',
    supplierId: 'sup-1',
    createdAt: '2026-08-01T08:00:00Z',
    updatedAt: '2026-08-01T08:00:00Z',
  },
];

const DEFAULT_BATCHES: ProductBatch[] = [
  {
    id: 'b-sal-1',
    productId: '1',
    batchNumber: 'LOT-SAL-2601',
    productionDate: '2026-08-01',
    expirationDate: '2026-10-15',
    costPrice: 200,
    initialStock: 10,
    currentStock: 10,
    supplierId: 'sup-1',
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'b-sal-2',
    productId: '1',
    batchNumber: 'LOT-SAL-2602',
    productionDate: '2026-08-15',
    expirationDate: '2026-11-20',
    costPrice: 200,
    initialStock: 10,
    currentStock: 10,
    supplierId: 'sup-1',
    createdAt: '2026-08-15T08:00:00Z',
  },
  {
    id: 'b-iku-1',
    productId: '2',
    batchNumber: 'LOT-IKU-2601',
    productionDate: '2026-08-10',
    expirationDate: '2026-10-30',
    costPrice: 300,
    initialStock: 15,
    currentStock: 15,
    supplierId: 'sup-1',
    createdAt: '2026-08-10T08:00:00Z',
  },
  {
    id: 'b-una-1',
    productId: '3',
    batchNumber: 'LOT-UNA-2601',
    productionDate: '2026-07-20',
    expirationDate: '2026-12-01',
    costPrice: 180,
    initialStock: 30,
    currentStock: 30,
    supplierId: 'sup-1',
    createdAt: '2026-07-20T08:00:00Z',
  },
  {
    id: 'b-wag-1',
    productId: '7',
    batchNumber: 'LOT-WAG-2601',
    productionDate: '2026-08-01',
    expirationDate: '2026-10-20',
    costPrice: 650,
    initialStock: 10,
    currentStock: 10,
    supplierId: 'sup-2',
    createdAt: '2026-08-01T08:00:00Z',
  },
];

const DEFAULT_CUSTOMERS: Customer[] = [
  {
    id: 'cust-walkin',
    name: 'ลูกค้าทั่วไป (Walk-in)',
    phone: '-',
    email: '-',
    address: 'หน้าร้าน',
    notes: 'ลูกค้าซื้อหน้าร้าน',
    totalSpent: 0,
    ordersCount: 0,
    createdAt: '2026-08-01T00:00:00Z',
  },
  {
    id: 'cust-1',
    name: 'คุณสมชาย สายชาบู',
    phone: '081-234-5678',
    email: 'somchai@email.com',
    address: '45/12 ลาดพร้าว กรุงเทพฯ',
    notes: 'สมาชิก VIP ชอบสั่งวากิว',
    totalSpent: 4250,
    ordersCount: 3,
    createdAt: '2026-08-10T00:00:00Z',
  },
  {
    id: 'cust-2',
    name: 'คุณวิภา แซลมอนเลิฟเวอร์',
    phone: '089-876-5432',
    email: 'wipa@email.com',
    address: '99/8 เอกมัย กรุงเทพฯ',
    notes: 'สั่งซาชิมิเป็นประจำ',
    totalSpent: 2800,
    ordersCount: 2,
    createdAt: '2026-08-15T00:00:00Z',
  },
];

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'มายมอสแช่แข็ง',
  phone: '089-123-4567',
  address: '123/45 ถนนสุขุมวิท เขตวัฒนา กรุงเทพฯ 10110',
  promptpay: '0891234567',
  currency: '฿',
  receiptFooter: 'ขอบคุณที่อุดหนุน มายมอสแช่แข็ง ขอให้เจริญอาหารครับ!',
  theme: 'dark',
};

// Storage keys
const KEY_PRODUCTS = 'mos_pos_products_v2';
const KEY_BATCHES = 'mos_pos_batches_v2';
const KEY_CATEGORIES = 'mos_pos_categories_v2';
const KEY_CUSTOMERS = 'mos_pos_customers_v2';
const KEY_ORDERS = 'mos_pos_orders_v2';
const KEY_ORDER_ITEMS = 'mos_pos_order_items_v2';
const KEY_MOVEMENTS = 'mos_pos_movements_v2';
const KEY_SETTINGS = 'mos_pos_settings_v2';

// Helper storage functions
function getLocal<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const saved = localStorage.getItem(key);
    if (!saved) {
      localStorage.setItem(key, JSON.stringify(defaultValue));
      return defaultValue;
    }
    return JSON.parse(saved);
  } catch (err) {
    console.error(`Error reading ${key}:`, err);
    return defaultValue;
  }
}

function setLocal<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error writing ${key}:`, err);
  }
}

// Calculate Expiry Status based on date
export function computeExpiryStatus(expDateStr?: string): ExpiryStatus {
  if (!expDateStr) return 'normal';
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const exp = new Date(expDateStr);
  exp.setHours(0, 0, 0, 0);

  const diffTime = exp.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'expired';
  if (diffDays <= 7) return 'near_exp';
  return 'normal';
}

// ==============================================================================
// REPOSITORY METHODS
// ==============================================================================

export const db = {
  // Check if real Supabase Cloud is active
  isSupabase: () => isSupabaseConfigured(),

  // 1. Categories
  async getCategories(): Promise<Category[]> {
    if (isSupabaseConfigured()) {
      const { data, error } = await supabase.from('categories').select('*');
      if (!error && data && data.length > 0) return data;
    }
    return getLocal<Category[]>(KEY_CATEGORIES, DEFAULT_CATEGORIES);
  },

  async addCategory(cat: Omit<Category, 'id'>): Promise<Category> {
    const newCat: Category = {
      ...cat,
      id: `cat-${Date.now()}`,
    };
    if (isSupabaseConfigured()) {
      await supabase.from('categories').insert(newCat);
    }
    const list = getLocal<Category[]>(KEY_CATEGORIES, DEFAULT_CATEGORIES);
    const updated = [...list, newCat];
    setLocal(KEY_CATEGORIES, updated);
    return newCat;
  },

  // 2. Products with FEFO batch enrichment
  async getProducts(): Promise<Product[]> {
    let products: Product[] = [];
    let batches: ProductBatch[] = [];
    const categories = await this.getCategories();
    const categoryMap = new Map(categories.map(c => [c.id, c.name]));

    if (isSupabaseConfigured()) {
      const { data: pData } = await supabase.from('products').select('*');
      const { data: bData } = await supabase.from('product_batches').select('*');
      if (pData && pData.length > 0) {
        products = pData.map((p: any) => ({
          id: p.id,
          sku: p.sku,
          name: p.name,
          categoryId: p.category_id,
          description: p.description || '',
          image: p.image || '',
          unit: p.unit || 'แพ็ก',
          costPrice: Number(p.cost_price || 0),
          sellingPrice: Number(p.selling_price || 0),
          stock: Number(p.stock || 0),
          minimumStock: Number(p.minimum_stock || 5),
          status: p.status || 'active',
          mfgDate: p.mfg_date,
          expDate: p.exp_date,
          supplierId: p.supplier_id,
          createdAt: p.created_at,
          updatedAt: p.updated_at,
        }));
      }
      if (bData) {
        batches = bData.map((b: any) => ({
          id: b.id,
          productId: b.product_id,
          batchNumber: b.batch_number,
          productionDate: b.production_date,
          expirationDate: b.expiration_date,
          costPrice: Number(b.cost_price),
          initialStock: Number(b.initial_stock),
          currentStock: Number(b.current_stock),
          supplierId: b.supplier_id,
          createdAt: b.created_at,
        }));
      }
    }

    if (products.length === 0) {
      products = getLocal<Product[]>(KEY_PRODUCTS, DEFAULT_PRODUCTS);
      batches = getLocal<ProductBatch[]>(KEY_BATCHES, DEFAULT_BATCHES);
    }

    // Attach batches and enrich categoryName & expiryStatus
    return products.map(p => {
      const productBatches = batches.filter(b => b.productId === p.id);
      // Sort batches by expiry date (FEFO)
      productBatches.sort((a, b) => new Date(a.expirationDate).getTime() - new Date(b.expirationDate).getTime());

      // If product has active batches, derive earliest expiration date
      const activeBatches = productBatches.filter(b => b.currentStock > 0);
      const earliestBatch = activeBatches[0];
      const effectiveExpDate = earliestBatch ? earliestBatch.expirationDate : p.expDate;

      return {
        ...p,
        categoryName: categoryMap.get(p.categoryId) || 'ทั่วไป',
        batches: productBatches,
        expDate: effectiveExpDate,
        expiryStatus: computeExpiryStatus(effectiveExpDate),
      };
    });
  },

  async addProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const id = `p_${Date.now()}`;
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...product,
      id,
      createdAt: now,
      updatedAt: now,
    };

    if (isSupabaseConfigured()) {
      await supabase.from('products').insert({
        id: newProduct.id,
        sku: newProduct.sku,
        name: newProduct.name,
        category_id: newProduct.categoryId,
        description: newProduct.description,
        image: newProduct.image,
        unit: newProduct.unit,
        cost_price: newProduct.costPrice,
        selling_price: newProduct.sellingPrice,
        stock: newProduct.stock,
        minimum_stock: newProduct.minimumStock,
        status: newProduct.status,
        mfg_date: newProduct.mfgDate,
        exp_date: newProduct.expDate,
        supplier_id: newProduct.supplierId,
      });
    }

    // Local fallback
    const list = getLocal<Product[]>(KEY_PRODUCTS, DEFAULT_PRODUCTS);
    setLocal(KEY_PRODUCTS, [newProduct, ...list]);

    // If initial stock > 0, also create initial batch
    if (newProduct.stock > 0 && newProduct.expDate) {
      await this.addBatch({
        productId: newProduct.id,
        batchNumber: `LOT-${newProduct.sku}-${new Date().getFullYear().toString().slice(-2)}01`,
        productionDate: newProduct.mfgDate || new Date().toISOString().slice(0, 10),
        expirationDate: newProduct.expDate,
        costPrice: newProduct.costPrice,
        initialStock: newProduct.stock,
        currentStock: newProduct.stock,
      });
    }

    // Log movement STOCK_IN
    await this.addInventoryMovement({
      productId: newProduct.id,
      productName: newProduct.name,
      quantity: newProduct.stock,
      type: 'STOCK_IN',
      reason: 'เพิ่มสินค้าใหม่เข้าคลัง',
      userName: 'ผู้ดูแลระบบ',
    });

    return newProduct;
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    const now = new Date().toISOString();

    if (isSupabaseConfigured()) {
      const dbUpdates: any = { updated_at: now };
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.sku !== undefined) dbUpdates.sku = updates.sku;
      if (updates.categoryId !== undefined) dbUpdates.category_id = updates.categoryId;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.image !== undefined) dbUpdates.image = updates.image;
      if (updates.unit !== undefined) dbUpdates.unit = updates.unit;
      if (updates.costPrice !== undefined) dbUpdates.cost_price = updates.costPrice;
      if (updates.sellingPrice !== undefined) dbUpdates.selling_price = updates.sellingPrice;
      if (updates.stock !== undefined) dbUpdates.stock = updates.stock;
      if (updates.minimumStock !== undefined) dbUpdates.minimum_stock = updates.minimumStock;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.mfgDate !== undefined) dbUpdates.mfg_date = updates.mfgDate;
      if (updates.expDate !== undefined) dbUpdates.exp_date = updates.expDate;

      await supabase.from('products').update(dbUpdates).eq('id', id);
    }

    const list = getLocal<Product[]>(KEY_PRODUCTS, DEFAULT_PRODUCTS);
    let updatedProduct: Product | null = null;
    const updated = list.map(p => {
      if (p.id === id) {
        updatedProduct = { ...p, ...updates, updatedAt: now };
        return updatedProduct;
      }
      return p;
    });
    setLocal(KEY_PRODUCTS, updated);
    return updatedProduct;
  },

  async deleteProduct(id: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      await supabase.from('products').delete().eq('id', id);
    }
    const list = getLocal<Product[]>(KEY_PRODUCTS, DEFAULT_PRODUCTS);
    setLocal(KEY_PRODUCTS, list.filter(p => p.id !== id));
    return true;
  },

  // 3. Batches (FEFO Engine)
  async getBatches(productId?: string): Promise<ProductBatch[]> {
    let batches: ProductBatch[] = [];
    if (isSupabaseConfigured()) {
      let query = supabase.from('product_batches').select('*');
      if (productId) query = query.eq('product_id', productId);
      const { data } = await query;
      if (data) {
        batches = data.map((b: any) => ({
          id: b.id,
          productId: b.product_id,
          batchNumber: b.batch_number,
          productionDate: b.production_date,
          expirationDate: b.expiration_date,
          costPrice: Number(b.cost_price),
          initialStock: Number(b.initial_stock),
          currentStock: Number(b.current_stock),
          supplierId: b.supplier_id,
          createdAt: b.created_at,
        }));
      }
    }
    if (batches.length === 0) {
      const local = getLocal<ProductBatch[]>(KEY_BATCHES, DEFAULT_BATCHES);
      batches = productId ? local.filter(b => b.productId === productId) : local;
    }
    // Sort FEFO: earliest expiry first
    return batches.sort((a, b) => new Date(a.expirationDate).getTime() - new Date(b.expirationDate).getTime());
  },

  async addBatch(batch: Omit<ProductBatch, 'id' | 'createdAt'>): Promise<ProductBatch> {
    const id = `b_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const now = new Date().toISOString();
    const newBatch: ProductBatch = {
      ...batch,
      id,
      createdAt: now,
    };

    if (isSupabaseConfigured()) {
      await supabase.from('product_batches').insert({
        id: newBatch.id,
        product_id: newBatch.productId,
        batch_number: newBatch.batchNumber,
        production_date: newBatch.productionDate,
        expiration_date: newBatch.expirationDate,
        cost_price: newBatch.costPrice,
        initial_stock: newBatch.initialStock,
        current_stock: newBatch.currentStock,
        supplier_id: newBatch.supplierId,
      });
    }

    const list = getLocal<ProductBatch[]>(KEY_BATCHES, DEFAULT_BATCHES);
    setLocal(KEY_BATCHES, [...list, newBatch]);

    // Recalculate product overall stock
    const allBatches = [...list, newBatch].filter(b => b.productId === newBatch.productId);
    const totalStock = allBatches.reduce((sum, b) => sum + b.currentStock, 0);
    await this.updateProduct(newBatch.productId, { stock: totalStock });

    return newBatch;
  },

  // 4. Inventory Movements
  async getInventoryMovements(): Promise<InventoryMovement[]> {
    if (isSupabaseConfigured()) {
      const { data } = await supabase
        .from('inventory_movements')
        .select('*, products(name)')
        .order('created_at', { ascending: false })
        .limit(100);
      if (data && data.length > 0) {
        return data.map((m: any) => ({
          id: m.id,
          productId: m.product_id,
          productName: m.products?.name || 'สินค้า',
          batchId: m.batch_id,
          batchNumber: m.batch_number,
          quantity: m.quantity,
          type: m.type,
          reason: m.reason || '',
          userId: m.user_id,
          userName: m.user_name || 'พนักงาน',
          createdAt: m.created_at,
        }));
      }
    }
    return getLocal<InventoryMovement[]>(KEY_MOVEMENTS, []);
  },

  async addInventoryMovement(movement: Omit<InventoryMovement, 'id' | 'createdAt'>): Promise<InventoryMovement> {
    const id = `mov_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const now = new Date().toISOString();
    const newMovement: InventoryMovement = {
      ...movement,
      id,
      createdAt: now,
    };

    if (isSupabaseConfigured()) {
      await supabase.from('inventory_movements').insert({
        id: newMovement.id,
        product_id: newMovement.productId,
        batch_id: newMovement.batchId,
        quantity: newMovement.quantity,
        type: newMovement.type,
        reason: newMovement.reason,
        user_id: newMovement.userId,
        user_name: newMovement.userName,
      });
    }

    const list = getLocal<InventoryMovement[]>(KEY_MOVEMENTS, []);
    setLocal(KEY_MOVEMENTS, [newMovement, ...list]);
    return newMovement;
  },

  // 5. Stock Adjustment
  async adjustStock(
    productId: string,
    batchId: string | undefined,
    delta: number,
    type: MovementType,
    reason: string,
    userName: string
  ): Promise<boolean> {
    const products = await this.getProducts();
    const product = products.find(p => p.id === productId);
    if (!product) throw new Error('ไม่พบสินค้า');

    const newStock = Math.max(0, product.stock + delta);
    await this.updateProduct(productId, { stock: newStock });

    if (batchId) {
      const batches = getLocal<ProductBatch[]>(KEY_BATCHES, DEFAULT_BATCHES);
      const updatedBatches = batches.map(b => {
        if (b.id === batchId) {
          return { ...b, currentStock: Math.max(0, b.currentStock + delta) };
        }
        return b;
      });
      setLocal(KEY_BATCHES, updatedBatches);

      if (isSupabaseConfigured()) {
        const batch = batches.find(b => b.id === batchId);
        if (batch) {
          await supabase.from('product_batches').update({
            current_stock: Math.max(0, batch.currentStock + delta)
          }).eq('id', batchId);
        }
      }
    }

    await this.addInventoryMovement({
      productId,
      productName: product.name,
      batchId,
      quantity: delta,
      type,
      reason,
      userName,
    });

    return true;
  },

  // 6. Customers
  async getCustomers(): Promise<Customer[]> {
    if (isSupabaseConfigured()) {
      const { data } = await supabase.from('customers').select('*').order('created_at', { ascending: false });
      if (data && data.length > 0) return data;
    }
    return getLocal<Customer[]>(KEY_CUSTOMERS, DEFAULT_CUSTOMERS);
  },

  async addCustomer(customer: Omit<Customer, 'id' | 'totalSpent' | 'ordersCount' | 'createdAt'>): Promise<Customer> {
    const id = `cust_${Date.now()}`;
    const newCustomer: Customer = {
      ...customer,
      id,
      totalSpent: 0,
      ordersCount: 0,
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured()) {
      await supabase.from('customers').insert(newCustomer);
    }

    const list = getLocal<Customer[]>(KEY_CUSTOMERS, DEFAULT_CUSTOMERS);
    setLocal(KEY_CUSTOMERS, [newCustomer, ...list]);
    return newCustomer;
  },

  // 7. Orders & Atomic Checkout (FEFO Supported)
  async getOrders(): Promise<Order[]> {
    let orders: Order[] = [];
    if (isSupabaseConfigured()) {
      const { data: oData } = await supabase
        .from('orders')
        .select('*, order_items(*), payments(*)')
        .order('created_at', { ascending: false });
      if (oData && oData.length > 0) {
        orders = oData.map((o: any) => ({
          id: o.id,
          orderNumber: o.order_number,
          customerId: o.customer_id,
          customerName: o.customer_name || 'ลูกค้าทั่วไป',
          sellerId: o.seller_id,
          sellerName: o.seller_name || 'พนักงานขาย',
          subtotal: Number(o.subtotal),
          discountType: o.discount_type || 'NONE',
          discountValue: Number(o.discount_value || 0),
          discountAmount: Number(o.discount_amount || 0),
          total: Number(o.total),
          totalCost: Number(o.total_cost || 0),
          totalProfit: Number(o.total_profit || 0),
          paymentMethod: o.payment_method,
          paymentStatus: o.payment_status,
          notes: o.notes,
          createdAt: o.created_at,
          items: (o.order_items || []).map((item: any) => ({
            id: item.id,
            orderId: item.order_id,
            productId: item.product_id,
            productName: item.product_name,
            batchId: item.batch_id,
            batchNumber: item.batch_number,
            quantity: item.quantity,
            unit: item.unit,
            sellingPrice: Number(item.selling_price),
            costPrice: Number(item.cost_price),
            subtotal: Number(item.subtotal),
            profit: Number(item.profit),
            createdAt: item.created_at,
          })),
          payment: o.payments && o.payments[0] ? {
            receivedAmount: Number(o.payments[0].received_amount),
            changeAmount: Number(o.payments[0].change_amount),
            transactionRef: o.payments[0].transaction_ref,
          } : undefined,
        }));
      }
    }

    if (orders.length === 0) {
      orders = getLocal<Order[]>(KEY_ORDERS, []);
      const allItems = getLocal<OrderItem[]>(KEY_ORDER_ITEMS, []);
      orders = orders.map(o => ({
        ...o,
        items: o.items || allItems.filter(item => item.orderId === o.id),
      }));
    }

    return orders;
  },

  async processCheckout(payload: {
    items: { product: Product; quantity: number }[];
    customerId?: string;
    customerName?: string;
    sellerId?: string;
    sellerName?: string;
    discountType: 'NONE' | 'PERCENT' | 'FIXED';
    discountValue: number;
    discountAmount: number;
    paymentMethod: 'CASH' | 'PROMPTPAY';
    paymentStatus?: 'PENDING' | 'PAID' | 'FAILED';
    receivedAmount?: number;
    changeAmount?: number;
    notes?: string;
  }): Promise<{ success: boolean; order: Order }> {
    // 1. Calculate and validate totals
    const subtotal = payload.items.reduce((sum, i) => sum + i.product.sellingPrice * i.quantity, 0);
    const discountAmount = Math.min(payload.discountAmount || 0, subtotal);
    const total = Math.max(0, subtotal - discountAmount);

    if (total < 0) {
      throw new Error('ยอดรวมคำสั่งซื้อต้องไม่ติดลบ');
    }

    // 2. Pre-check Stock & Expiry
    const currentProducts = await this.getProducts();
    for (const item of payload.items) {
      const p = currentProducts.find(prod => prod.id === item.product.id);
      if (!p) throw new Error(`ไม่พบสินค้า ${item.product.name}`);
      if (p.stock < item.quantity) {
        throw new Error(`สินค้า "${p.name}" สต็อกไม่พอ (คงเหลือ ${p.stock} ชิ้น, ต้องการ ${item.quantity} ชิ้น)`);
      }
      if (p.expiryStatus === 'expired') {
        throw new Error(`สินค้า "${p.name}" หมดอายุแล้ว ไม่สามารถทำการขายได้`);
      }
    }

    // 3. Generate Order Number (ORD-YYYYMMDD-XXXX)
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const existingOrders = getLocal<Order[]>(KEY_ORDERS, []);
    const todayOrdersCount = existingOrders.filter(o => o.orderNumber?.startsWith(`ORD-${dateStr}`)).length;
    const orderNumber = `ORD-${dateStr}-${(todayOrdersCount + 1).toString().padStart(4, '0')}`;
    const orderId = `ord_${Date.now()}`;

    // 4. FEFO Batch Deduction & Item Breakdown
    const allBatches = getLocal<ProductBatch[]>(KEY_BATCHES, DEFAULT_BATCHES);
    const orderItems: OrderItem[] = [];
    const movementsToCreate: Omit<InventoryMovement, 'id' | 'createdAt'>[] = [];
    let orderTotalCost = 0;
    let orderTotalProfit = 0;

    const updatedBatches = [...allBatches];

    for (const item of payload.items) {
      let needed = item.quantity;

      // Filter product batches, sort by earliest expiry (FEFO)
      const batchesForProduct = updatedBatches
        .filter(b => b.productId === item.product.id && b.currentStock > 0)
        .sort((a, b) => new Date(a.expirationDate).getTime() - new Date(b.expirationDate).getTime());

      for (const batch of batchesForProduct) {
        if (needed <= 0) break;
        const deduct = Math.min(batch.currentStock, needed);
        batch.currentStock -= deduct;
        needed -= deduct;

        const lineCost = batch.costPrice * deduct;
        const lineSelling = item.product.sellingPrice * deduct;
        const lineProfit = lineSelling - lineCost;

        orderTotalCost += lineCost;
        orderTotalProfit += lineProfit;

        orderItems.push({
          id: `item_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
          orderId,
          productId: item.product.id,
          productName: item.product.name,
          batchId: batch.id,
          batchNumber: batch.batchNumber,
          quantity: deduct,
          unit: item.product.unit,
          sellingPrice: item.product.sellingPrice,
          costPrice: batch.costPrice, // Snapshot cost at time of sale!
          subtotal: lineSelling,
          profit: lineProfit,
          createdAt: now.toISOString(),
        });

        movementsToCreate.push({
          productId: item.product.id,
          productName: item.product.name,
          batchId: batch.id,
          batchNumber: batch.batchNumber,
          quantity: -deduct,
          type: 'SALE',
          reason: `ขายหน้าร้าน ออเดอร์ ${orderNumber} (Lot: ${batch.batchNumber})`,
          userName: payload.sellerName || 'พนักงานขาย',
        });
      }

      // If product has no batch tracking or remaining needed
      if (needed > 0) {
        const lineCost = item.product.costPrice * needed;
        const lineSelling = item.product.sellingPrice * needed;
        const lineProfit = lineSelling - lineCost;

        orderTotalCost += lineCost;
        orderTotalProfit += lineProfit;

        orderItems.push({
          id: `item_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
          orderId,
          productId: item.product.id,
          productName: item.product.name,
          batchNumber: 'ทั่วไป',
          quantity: needed,
          unit: item.product.unit,
          sellingPrice: item.product.sellingPrice,
          costPrice: item.product.costPrice,
          subtotal: lineSelling,
          profit: lineProfit,
          createdAt: now.toISOString(),
        });

        movementsToCreate.push({
          productId: item.product.id,
          productName: item.product.name,
          quantity: -needed,
          type: 'SALE',
          reason: `ขายหน้าร้าน ออเดอร์ ${orderNumber}`,
          userName: payload.sellerName || 'พนักงานขาย',
        });
      }

      // Decrement product total stock
      await this.updateProduct(item.product.id, {
        stock: Math.max(0, item.product.stock - item.quantity),
      });
    }

    setLocal(KEY_BATCHES, updatedBatches);

    // 5. Construct Order Object
    const newOrder: Order = {
      id: orderId,
      orderNumber,
      customerId: payload.customerId,
      customerName: payload.customerName || 'ลูกค้าทั่วไป',
      sellerId: payload.sellerId,
      sellerName: payload.sellerName || 'พนักงานขาย',
      subtotal,
      discountType: payload.discountType,
      discountValue: payload.discountValue,
      discountAmount,
      total,
      totalCost: orderTotalCost,
      totalProfit: Math.max(0, orderTotalProfit - discountAmount),
      paymentMethod: payload.paymentMethod,
      paymentStatus: payload.paymentStatus || 'PAID',
      notes: payload.notes,
      createdAt: now.toISOString(),
      items: orderItems,
      payment: {
        receivedAmount: payload.receivedAmount ?? total,
        changeAmount: payload.changeAmount ?? 0,
      },
    };

    // Save Order & Order Items
    const currentOrders = getLocal<Order[]>(KEY_ORDERS, []);
    setLocal(KEY_ORDERS, [newOrder, ...currentOrders]);

    const currentItems = getLocal<OrderItem[]>(KEY_ORDER_ITEMS, []);
    setLocal(KEY_ORDER_ITEMS, [...orderItems, ...currentItems]);

    // Create Movements
    for (const mov of movementsToCreate) {
      await this.addInventoryMovement(mov);
    }

    // Update Customer stats
    if (payload.customerId) {
      const customers = getLocal<Customer[]>(KEY_CUSTOMERS, DEFAULT_CUSTOMERS);
      const updatedCustomers = customers.map(c => {
        if (c.id === payload.customerId) {
          return {
            ...c,
            totalSpent: c.totalSpent + total,
            ordersCount: c.ordersCount + 1,
          };
        }
        return c;
      });
      setLocal(KEY_CUSTOMERS, updatedCustomers);
    }

    // If Supabase is configured, call atomic RPC
    if (isSupabaseConfigured()) {
      try {
        await supabase.rpc('process_pos_checkout', {
          payload: {
            order_id: orderId,
            subtotal,
            discount_type: payload.discountType,
            discount_value: payload.discountValue,
            discount_amount: discountAmount,
            total,
            customer_id: payload.customerId,
            customer_name: payload.customerName,
            seller_id: payload.sellerId,
            seller_name: payload.sellerName,
            payment_method: payload.paymentMethod,
            payment_status: payload.paymentStatus || 'PAID',
            received_amount: payload.receivedAmount,
            change_amount: payload.changeAmount,
            notes: payload.notes,
            items: payload.items.map(i => ({
              product_id: i.product.id,
              name: i.product.name,
              quantity: i.quantity,
              unit: i.product.unit,
              selling_price: i.product.sellingPrice,
              cost_price: i.product.costPrice,
            })),
          },
        });
      } catch (rpcErr) {
        console.warn('Supabase RPC execution note:', rpcErr);
      }
    }

    return { success: true, order: newOrder };
  },

  // 8. Store Settings
  async getSettings(): Promise<StoreSettings> {
    if (isSupabaseConfigured()) {
      const { data } = await supabase.from('store_settings').select('*');
      if (data && data.length > 0) {
        const map: any = {};
        data.forEach((row: any) => { map[row.key] = row.value; });
        return { ...DEFAULT_SETTINGS, ...map };
      }
    }
    return getLocal<StoreSettings>(KEY_SETTINGS, DEFAULT_SETTINGS);
  },

  async updateSettings(settings: Partial<StoreSettings>): Promise<StoreSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...settings };
    setLocal(KEY_SETTINGS, updated);

    if (isSupabaseConfigured()) {
      for (const [key, val] of Object.entries(settings)) {
        await supabase.from('store_settings').upsert({ key, value: val });
      }
    }
    return updated;
  },

  // 9. Dashboard Statistics Calculation
  async getDashboardMetrics(dateFilter: 'today' | '7days' | '30days' | 'month' | 'custom', customStart?: string, customEnd?: string) {
    const orders = await this.getOrders();
    const products = await this.getProducts();

    const now = new Date();
    let startDate = new Date();
    startDate.setHours(0, 0, 0, 0);

    if (dateFilter === 'today') {
      // today start
    } else if (dateFilter === '7days') {
      startDate.setDate(now.getDate() - 7);
    } else if (dateFilter === '30days') {
      startDate.setDate(now.getDate() - 30);
    } else if (dateFilter === 'month') {
      startDate.setDate(1);
    } else if (dateFilter === 'custom' && customStart) {
      startDate = new Date(customStart);
    }

    const endDate = dateFilter === 'custom' && customEnd ? new Date(customEnd) : new Date();
    endDate.setHours(23, 59, 59, 999);

    const filteredOrders = orders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return orderDate >= startDate && orderDate <= endDate;
    });

    const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.total, 0);
    const totalCost = filteredOrders.reduce((sum, o) => sum + o.totalCost, 0);
    const totalProfit = filteredOrders.reduce((sum, o) => sum + o.totalProfit, 0);
    const totalOrders = filteredOrders.length;
    const avgTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Daily breakdown for charts
    const dailyMap = new Map<string, { date: string; sales: number; profit: number; orders: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(5, 10); // MM-DD
      dailyMap.set(key, { date: key, sales: 0, profit: 0, orders: 0 });
    }

    filteredOrders.forEach(o => {
      const key = o.createdAt.slice(5, 10);
      if (dailyMap.has(key)) {
        const item = dailyMap.get(key)!;
        item.sales += o.total;
        item.profit += o.totalProfit;
        item.orders += 1;
      }
    });

    // Top selling products
    const productSalesMap = new Map<string, { name: string; quantity: number; revenue: number; image: string }>();
    filteredOrders.forEach(o => {
      (o.items || []).forEach(item => {
        const current = productSalesMap.get(item.productId) || {
          name: item.productName,
          quantity: 0,
          revenue: 0,
          image: products.find(p => p.id === item.productId)?.image || '',
        };
        current.quantity += item.quantity;
        current.revenue += item.subtotal;
        productSalesMap.set(item.productId, current);
      });
    });

    const topSelling = Array.from(productSalesMap.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Low stock & Expiration alerts
    const lowStockProducts = products.filter(p => p.stock <= p.minimumStock);
    const nearExpiryProducts = products.filter(p => p.expiryStatus === 'near_exp' || p.expiryStatus === 'expired');

    return {
      totalRevenue,
      totalCost,
      totalProfit,
      totalOrders,
      avgTicket,
      chartData: Array.from(dailyMap.values()),
      topSelling,
      lowStockProducts,
      nearExpiryProducts,
      recentOrders: orders.slice(0, 8),
    };
  },
};
