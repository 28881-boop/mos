'use client';
import { useState, useEffect } from 'react';
import { getProducts, addProduct, deleteProduct } from '@/lib/db';
import { Trash2, Plus } from 'lucide-react';
import styles from './Products.module.css';

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    cost: '',
    stock: '',
    image: ''
  });

  useEffect(() => {
    setProducts(getProducts());
  }, []);

  const handleAddProduct = (e: any) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || !newProduct.cost) return;

    const productToAdd = {
      ...newProduct,
      price: parseFloat(newProduct.price),
      cost: parseFloat(newProduct.cost),
      stock: parseInt(newProduct.stock) || 0,
      image: newProduct.image || 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=600&auto=format&fit=crop'
    };

    const added = addProduct(productToAdd);
    setProducts([...products, added]);
    setNewProduct({ name: '', price: '', cost: '', stock: '', image: '' });
  };

  const handleDelete = (id: any) => {
    if (confirm('ยืนยันการลบสินค้านี้?')) {
      deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
    }
  };

  return (
    <div className={`${styles.container} animate-fade-in`}>
      <div className={styles.header}>
        <h1 className={styles.title}>ระบบ<span className="text-gradient">จัดการสินค้า</span></h1>
      </div>

      <form className={styles.addProductForm} onSubmit={handleAddProduct}>
        <div className={styles.formGroup}>
          <label className={styles.label}>ชื่อสินค้า</label>
          <input 
            type="text" 
            className={styles.input} 
            value={newProduct.name}
            onChange={e => setNewProduct({...newProduct, name: e.target.value})}
            required
            placeholder="เช่น ทาโกะยากิ"
          />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.label}>ราคาขาย (บาท)</label>
          <input 
            type="number" 
            className={styles.input} 
            value={newProduct.price}
            onChange={e => setNewProduct({...newProduct, price: e.target.value})}
            required
          />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.label}>ต้นทุน (บาท)</label>
          <input 
            type="number" 
            className={styles.input} 
            value={newProduct.cost}
            onChange={e => setNewProduct({...newProduct, cost: e.target.value})}
            required
          />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.label}>จำนวนสต็อก</label>
          <input 
            type="number" 
            className={styles.input} 
            value={newProduct.stock}
            onChange={e => setNewProduct({...newProduct, stock: e.target.value})}
            required
          />
        </div>
        <div className={styles.formGroup}>
          <label className={styles.label}>URL รูปภาพ (ไม่บังคับ)</label>
          <input 
            type="text" 
            className={styles.input} 
            value={newProduct.image}
            onChange={e => setNewProduct({...newProduct, image: e.target.value})}
            placeholder="https://..."
          />
        </div>
        <button type="submit" className="btn-primary" style={{ height: '42px' }}>
          <Plus size={18} /> เพิ่มสินค้า
        </button>
      </form>

      <div className={`glass-panel ${styles.tableContainer}`}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>รูปภาพ</th>
              <th>ชื่อสินค้า</th>
              <th>ราคาขาย</th>
              <th>ต้นทุน</th>
              <th>สต็อก</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id}>
                <td>
                  <img src={product.image} alt={product.name} className={styles.productImage} />
                </td>
                <td style={{ fontWeight: 500 }}>{product.name}</td>
                <td style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>฿{product.price}</td>
                <td>฿{product.cost}</td>
                <td>{product.stock}</td>
                <td>
                  <button className={styles.actionBtn} onClick={() => handleDelete(product.id)}>
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
