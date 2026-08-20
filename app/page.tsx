'use client';
import { useState, useEffect } from 'react';
import { Search, ShoppingCart, Trash2, Plus, Minus } from 'lucide-react';
import { getProducts, addSale } from '@/lib/db';
import styles from './Pos.module.css';

export default function PosPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<any[]>([]);

  useEffect(() => {
    // Load products on mount
    setProducts(getProducts());
  }, []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (product: any) => {
    if (product.stock <= 0) return;
    
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: any, delta: any) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          if (newQty > 0 && newQty <= item.stock) {
            return { ...item, quantity: newQty };
          }
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const removeFromCart = (id: any) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalCost = cart.reduce((sum, item) => sum + (item.cost * item.quantity), 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    addSale(cart, totalAmount, totalCost);
    setCart([]);
    setProducts(getProducts()); // Refresh stock
    alert('ชำระเงินสำเร็จ!');
  };

  return (
    <div className={styles.container}>
      {/* Main Area (Products) */}
      <div className={styles.mainArea}>
        <div className={styles.header}>
          <h1 className={styles.title}>ระบบขายสินค้า <span className="text-gradient">POS</span></h1>
          <div className={styles.searchBox}>
            <Search size={20} className="text-secondary" />
            <input 
              type="text" 
              placeholder="ค้นหาสินค้า..." 
              className={styles.searchInput}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.productGrid}>
          {filteredProducts.map((product) => (
            <div 
              key={product.id} 
              className={`${styles.productCard} animate-fade-in`}
              onClick={() => addToCart(product)}
            >
              <img src={product.image} alt={product.name} className={styles.productImage} />
              <div className={styles.productInfo}>
                <div className={styles.productName}>{product.name}</div>
                <div className={styles.productStock}>คงเหลือ: {product.stock} รายการ</div>
                <div className={styles.productPrice}>฿{product.price}</div>
              </div>
            </div>
          ))}
          {filteredProducts.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-secondary)', padding: '40px' }}>
              ไม่พบสินค้าที่ค้นหา
            </div>
          )}
        </div>
      </div>

      {/* Cart Area */}
      <div className={`glass-panel ${styles.cartArea}`} style={{ padding: '24px' }}>
        <div className={styles.cartHeader}>ตะกร้าสินค้า</div>
        
        {cart.length === 0 ? (
          <div className={styles.emptyCart}>
            <ShoppingCart size={48} />
            <p>ยังไม่มีสินค้าในตะกร้า</p>
          </div>
        ) : (
          <div className={styles.cartItems}>
            {cart.map(item => (
              <div key={item.id} className={styles.cartItem}>
                <img src={item.image} alt={item.name} className={styles.cartItemImage} />
                <div className={styles.cartItemInfo}>
                  <div className={styles.cartItemName}>{item.name}</div>
                  <div className={styles.cartItemPrice}>฿{item.price}</div>
                </div>
                <div className={styles.quantityControls}>
                  <button className={styles.qtyBtn} onClick={() => updateQuantity(item.id, -1)}><Minus size={14} /></button>
                  <span style={{ fontSize: '0.9rem', width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                  <button className={styles.qtyBtn} onClick={() => updateQuantity(item.id, 1)}><Plus size={14} /></button>
                </div>
                <button 
                  style={{ color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', marginLeft: '8px' }}
                  onClick={() => removeFromCart(item.id)}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className={styles.cartSummary}>
          <div className={styles.summaryRow}>
            <span>จำนวนรายการ</span>
            <span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </div>
          <div className={styles.totalRow}>
            <span>ยอดรวม</span>
            <span>฿{totalAmount.toLocaleString()}</span>
          </div>
          <button 
            className={`btn-primary ${styles.checkoutBtn}`} 
            disabled={cart.length === 0}
            onClick={handleCheckout}
          >
            ชำระเงิน
          </button>
        </div>
      </div>
    </div>
  );
}
