'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  User,
  Tag,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { db, Product, Category, Customer, Order, StoreSettings } from '@/lib/database';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import ConfirmModal from '@/components/common/ConfirmModal';
import CheckoutModal from '@/components/pos/CheckoutModal';
import ReceiptModal from '@/components/pos/ReceiptModal';
import styles from './Pos.module.css';

interface CartItem {
  product: Product;
  quantity: number;
}

export default function PosPage() {
  const { user, canCheckout } = useAuth();
  const { warning, success } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Discount
  const [discountType, setDiscountType] = useState<'NONE' | 'PERCENT' | 'FIXED'>('NONE');
  const [discountInput, setDiscountInput] = useState<string>('');

  // Modals
  const [isClearCartOpen, setIsClearCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  const loadData = async () => {
    try {
      const [pList, cList, custList, settings] = await Promise.all([
        db.getProducts(),
        db.getCategories(),
        db.getCustomers(),
        db.getSettings(),
      ]);
      setProducts(pList);
      setCategories(cList);
      setCustomers(custList);
      setStoreSettings(settings);
      if (custList.length > 0 && !selectedCustomer) {
        setSelectedCustomer(custList[0]); // Default to Walk-in
      }
    } catch (err) {
      console.error('Failed to load POS data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.categoryName && p.categoryName.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCat = selectedCategory === 'ALL' || p.categoryId === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [products, searchTerm, selectedCategory]);

  // Cart Calculations
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.sellingPrice * item.quantity, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (discountType === 'NONE' || !discountInput) return 0;
    const val = parseFloat(discountInput) || 0;
    if (val <= 0) return 0;

    let computed = 0;
    if (discountType === 'PERCENT') {
      computed = (subtotal * Math.min(val, 100)) / 100;
    } else {
      computed = val;
    }
    // Cannot exceed subtotal
    return Math.min(computed, subtotal);
  }, [discountType, discountInput, subtotal]);

  const total = useMemo(() => {
    return Math.max(0, subtotal - discountAmount);
  }, [subtotal, discountAmount]);

  // Add to Cart
  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      warning(`สินค้า "${product.name}" หมดสต็อกแล้ว`);
      return;
    }
    if (product.expiryStatus === 'expired') {
      warning(`สินค้า "${product.name}" หมดอายุแล้ว ไม่สามารถขายได้`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          warning(`สินค้า "${product.name}" มีในสต็อกเพียง ${product.stock} ${product.unit}`);
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  // Update Quantity with Stock limit
  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.product.id === productId) {
            const nextQty = item.quantity + delta;
            if (nextQty > item.product.stock) {
              warning(`ไม่สามารถขายเกินสต็อก (${item.product.stock} ${item.product.unit})`);
              return item;
            }
            if (nextQty <= 0) return null;
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  // Manual Quantity Input
  const handleManualQuantity = (productId: string, valStr: string) => {
    const qty = parseInt(valStr);
    if (isNaN(qty) || qty <= 0) return;

    setCart((prev) => {
      return prev.map((item) => {
        if (item.product.id === productId) {
          if (qty > item.product.stock) {
            warning(`สินค้าคงเหลือเพียง ${item.product.stock} ${item.product.unit}`);
            return { ...item, quantity: item.product.stock };
          }
          return { ...item, quantity: qty };
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
    setDiscountType('NONE');
    setDiscountInput('');
    setIsClearCartOpen(false);
  };

  const handleOpenCheckout = () => {
    if (!canCheckout) {
      warning('กรุณาเข้าสู่ระบบเพื่อทำการขาย');
      return;
    }
    if (cart.length === 0) {
      warning('กรุณาเลือกสินค้าลงตะกร้าก่อนชำระเงิน');
      return;
    }
    setIsCheckoutOpen(true);
  };

  const handleCheckoutSuccess = (order: Order) => {
    setIsCheckoutOpen(false);
    setCart([]);
    setDiscountType('NONE');
    setDiscountInput('');
    setCompletedOrder(order);
    setIsReceiptOpen(true);
    success(`บันทึกการขายสำเร็จ เลขที่บิล ${order.orderNumber}`);
    loadData(); // Refresh stock & batches
  };

  return (
    <div className={styles.container}>
      {/* Main Area: Search, Categories, Products */}
      <div className={styles.mainArea}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>
              ระบบขายสินค้า <span className="text-gradient">POS</span>
            </h1>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              ร้านมายมอสแช่แข็ง • ระบบตัดสต็อกอัตโนมัติ (FEFO)
            </div>
          </div>

          <div className={styles.searchBox}>
            <Search size={18} className="text-secondary" />
            <input
              type="text"
              placeholder="ค้นหาชื่อ, SKU, หมวดหมู่..."
              className={styles.searchInput}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className={styles.categoryBar}>
          <button
            type="button"
            className={`${styles.categoryTab} ${selectedCategory === 'ALL' ? styles.activeCategory : ''}`}
            onClick={() => setSelectedCategory('ALL')}
          >
            ทั้งหมด ({products.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                className={`${styles.categoryTab} ${selectedCategory === cat.id ? styles.activeCategory : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        <div className={styles.productGrid}>
          {filteredProducts.map((product) => {
            const isOutOfStock = product.stock <= 0;
            const isExpired = product.expiryStatus === 'expired';
            const isNearExp = product.expiryStatus === 'near_exp';
            const isLowStock = product.stock <= product.minimumStock && !isOutOfStock;
            const isDisabled = isOutOfStock || isExpired;

            return (
              <div
                key={product.id}
                className={`${styles.productCard} ${isDisabled ? styles.disabledCard : ''} animate-fade-in`}
                onClick={() => !isDisabled && addToCart(product)}
              >
                {/* Image & Badges */}
                <div className={styles.productImageWrapper}>
                  <img src={product.image} alt={product.name} className={styles.productImage} />
                  <span className={styles.skuBadge}>{product.sku}</span>

                  {/* Status Overlay Badge */}
                  {isExpired ? (
                    <span className={`${styles.statusOverlayBadge} ${styles.badgeExpired}`}>
                      สินค้าหมดอายุ
                    </span>
                  ) : isOutOfStock ? (
                    <span className={`${styles.statusOverlayBadge} ${styles.badgeOutOfStock}`}>
                      สินค้าหมด
                    </span>
                  ) : isNearExp ? (
                    <span className={`${styles.statusOverlayBadge} ${styles.badgeNearExp}`}>
                      ใกล้หมดอายุ
                    </span>
                  ) : isLowStock ? (
                    <span className={`${styles.statusOverlayBadge} ${styles.badgeLowStock}`}>
                      ใกล้หมด
                    </span>
                  ) : null}
                </div>

                {/* Info */}
                <div className={styles.productInfo}>
                  <div className={styles.productName} title={product.name}>
                    {product.name}
                  </div>

                  <div className={styles.productMeta}>
                    <span>{product.categoryName}</span>
                    <span
                      style={{
                        color: isOutOfStock
                          ? 'var(--danger)'
                          : isLowStock
                          ? '#ffb800'
                          : 'var(--text-secondary)',
                        fontWeight: isOutOfStock || isLowStock ? 600 : 400,
                      }}
                    >
                      เหลือ: {product.stock} {product.unit}
                    </span>
                  </div>

                  {product.expDate && (
                    <div style={{ fontSize: '0.72rem', color: isExpired ? 'var(--danger)' : isNearExp ? '#ffb800' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '3px', marginBottom: '6px' }}>
                      <Clock size={11} /> หมดอายุ: {new Date(product.expDate).toLocaleDateString('th-TH')}
                    </div>
                  )}

                  <div className={styles.productBottom}>
                    <div className={styles.productPrice}>
                      ฿{product.sellingPrice.toLocaleString()}
                      <span className={styles.unitText}>/{product.unit}</span>
                    </div>

                    <button
                      type="button"
                      className={styles.addBtn}
                      disabled={isDisabled}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isDisabled) addToCart(product);
                      }}
                    >
                      {isDisabled ? 'ไม่พร้อมขาย' : '+ เพิ่ม'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredProducts.length === 0 && (
            <div
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                color: 'var(--text-secondary)',
                padding: '60px 20px',
                background: 'rgba(0,0,0,0.15)',
                borderRadius: '16px',
              }}
            >
              <AlertCircle size={40} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
              <p style={{ fontSize: '1.1rem', fontWeight: 500 }}>ไม่พบสินค้าที่ค้นหา</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>ลองเปลี่ยนคำค้นหาหรือเลือกหมวดหมู่อื่น</p>
            </div>
          )}
        </div>
      </div>

      {/* Cart Area */}
      <div className={`glass-panel ${styles.cartArea}`} style={{ padding: '20px' }}>
        {/* Cart Top Bar */}
        <div className={styles.cartTopBar}>
          <div className={styles.cartHeader}>
            <ShoppingCart size={22} color="var(--accent-primary)" />
            <span>ตะกร้าสินค้า</span>
          </div>

          {cart.length > 0 && (
            <button
              type="button"
              className={styles.clearCartBtn}
              onClick={() => setIsClearCartOpen(true)}
              title="ล้างตะกร้า"
            >
              <Trash2 size={14} /> ล้างตะกร้า
            </button>
          )}
        </div>

        {/* Customer Selector */}
        <div className={styles.customerSelectBox}>
          <User size={16} color="var(--accent-primary)" />
          <select
            className={styles.customerSelect}
            value={selectedCustomer?.id || ''}
            onChange={(e) => {
              const cust = customers.find((c) => c.id === e.target.value) || null;
              setSelectedCustomer(cust);
            }}
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.phone && c.phone !== '-' ? `(${c.phone})` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Cart Items List */}
        {cart.length === 0 ? (
          <div className={styles.emptyCart}>
            <ShoppingCart size={48} />
            <p style={{ fontSize: '1rem', fontWeight: 500 }}>ยังไม่มีสินค้าในตะกร้า</p>
            <p style={{ fontSize: '0.8rem' }}>คลิกที่รายการสินค้าเพื่อเพิ่มลงตะกร้า</p>
          </div>
        ) : (
          <div className={styles.cartItems}>
            {cart.map((item) => (
              <div key={item.product.id} className={styles.cartItem}>
                <img src={item.product.image} alt={item.product.name} className={styles.cartItemImage} />

                <div className={styles.cartItemInfo}>
                  <div className={styles.cartItemName} title={item.product.name}>
                    {item.product.name}
                  </div>
                  <div className={styles.cartItemPrice}>
                    ฿{(item.product.sellingPrice * item.quantity).toLocaleString()}
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginLeft: '4px' }}>
                      (฿{item.product.sellingPrice}/{item.product.unit})
                    </span>
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className={styles.quantityControls}>
                  <button
                    type="button"
                    className={styles.qtyBtn}
                    onClick={() => updateQuantity(item.product.id, -1)}
                  >
                    <Minus size={12} />
                  </button>

                  <input
                    type="number"
                    min="1"
                    max={item.product.stock}
                    value={item.quantity}
                    onChange={(e) => handleManualQuantity(item.product.id, e.target.value)}
                    className={styles.qtyInput}
                  />

                  <button
                    type="button"
                    className={styles.qtyBtn}
                    onClick={() => updateQuantity(item.product.id, 1)}
                  >
                    <Plus size={12} />
                  </button>
                </div>

                {/* Remove Item */}
                <button
                  type="button"
                  className={styles.removeBtn}
                  onClick={() => removeFromCart(item.product.id)}
                  title="ลบรายการ"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Cart Summary & Checkout */}
        <div className={styles.cartSummary}>
          {/* Discount Section */}
          <div className={styles.discountRow}>
            <Tag size={16} color="var(--accent-secondary)" />
            <div className={styles.discountToggle}>
              <button
                type="button"
                className={`${styles.discountTypeBtn} ${discountType === 'NONE' ? styles.active : ''}`}
                onClick={() => {
                  setDiscountType('NONE');
                  setDiscountInput('');
                }}
              >
                ไม่มี
              </button>
              <button
                type="button"
                className={`${styles.discountTypeBtn} ${discountType === 'PERCENT' ? styles.active : ''}`}
                onClick={() => setDiscountType('PERCENT')}
              >
                %
              </button>
              <button
                type="button"
                className={`${styles.discountTypeBtn} ${discountType === 'FIXED' ? styles.active : ''}`}
                onClick={() => setDiscountType('FIXED')}
              >
                ฿
              </button>
            </div>

            {discountType !== 'NONE' && (
              <input
                type="number"
                placeholder={discountType === 'PERCENT' ? 'เช่น 10%' : 'เช่น 50'}
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                className={styles.discountInput}
              />
            )}
          </div>

          <div className={styles.summaryRow}>
            <span>จำนวนรวม</span>
            <span>{cart.reduce((sum, item) => sum + item.quantity, 0)} ชิ้น</span>
          </div>

          <div className={styles.summaryRow}>
            <span>ยอดรวมสินค้า (Subtotal)</span>
            <span>฿{subtotal.toLocaleString()}</span>
          </div>

          {discountAmount > 0 && (
            <div className={styles.summaryRow} style={{ color: 'var(--danger)' }}>
              <span>ส่วนลด ({discountType === 'PERCENT' ? `${discountInput}%` : 'บาท'})</span>
              <span>-฿{discountAmount.toLocaleString()}</span>
            </div>
          )}

          <div className={styles.totalRow}>
            <span className={styles.totalLabel}>ยอดรวมสุทธิ</span>
            <span className={styles.totalValue}>฿{total.toLocaleString()}</span>
          </div>

          <button
            type="button"
            className={`btn-primary ${styles.checkoutBtn}`}
            disabled={cart.length === 0}
            onClick={handleOpenCheckout}
          >
            ชำระเงิน (Checkout)
          </button>
        </div>
      </div>

      {/* Confirmation Modal for Clear Cart */}
      <ConfirmModal
        isOpen={isClearCartOpen}
        title="ยืนยันการล้างตะกร้า"
        message="ต้องการล้างสินค้าในตะกร้าทั้งหมดหรือไม่? รายการสินค้าที่เลือกไว้จะถูกยกเลิกทั้งหมด"
        confirmText="ล้างตะกร้า"
        cancelText="ยกเลิก"
        isDanger={true}
        onConfirm={handleClearCart}
        onCancel={() => setIsClearCartOpen(false)}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        subtotal={subtotal}
        discountType={discountType}
        discountValue={parseFloat(discountInput) || 0}
        discountAmount={discountAmount}
        total={total}
        customer={selectedCustomer}
        sellerName={user?.name || 'พนักงานขาย'}
        storeSettings={storeSettings}
        onConfirmSuccess={handleCheckoutSuccess}
      />

      {/* Receipt Modal (Thermal 80mm Print) */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        order={completedOrder}
        storeSettings={storeSettings}
      />
    </div>
  );
}
