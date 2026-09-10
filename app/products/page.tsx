'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Clock,
  Layers,
} from 'lucide-react';
import { db, Product, Category, ProductBatch, ProductUnit } from '@/lib/database';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import ConfirmModal from '@/components/common/ConfirmModal';
import styles from './Products.module.css';

const UNITS: ProductUnit[] = ['แพ็ก', 'ถุง', 'กล่อง', 'กิโลกรัม', 'ชิ้น'];

export default function ProductsPage() {
  const { canViewCostAndProfit } = useAuth();
  const { success, warning, error } = useToast();

  const [activeTab, setActiveTab] = useState<'products' | 'batches' | 'categories'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [batches, setBatches] = useState<ProductBatch[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    sku: '',
    name: '',
    categoryId: '',
    description: '',
    image: '',
    unit: 'แพ็ก' as ProductUnit,
    costPrice: '',
    sellingPrice: '',
    stock: '',
    minimumStock: '5',
    status: 'active' as 'active' | 'inactive',
    mfgDate: '',
    expDate: '',
  });

  // Batch Modal
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [batchForm, setBatchForm] = useState({
    productId: '',
    batchNumber: '',
    productionDate: '',
    expirationDate: '',
    costPrice: '',
    initialStock: '',
  });

  // Category Modal
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });

  // Delete Confirm
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [pList, cList, bList] = await Promise.all([
        db.getProducts(),
        db.getCategories(),
        db.getBatches(),
      ]);
      setProducts(pList);
      setCategories(cList);
      setBatches(bList);
    } catch (err) {
      console.error('Error loading products data:', err);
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
        p.sku.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCat = categoryFilter === 'ALL' || p.categoryId === categoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [products, searchTerm, categoryFilter]);

  // Handle open Add/Edit Product Modal
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      sku: `MOS-${Date.now().toString().slice(-4)}`,
      name: '',
      categoryId: categories[0]?.id || '',
      description: '',
      image: '',
      unit: 'แพ็ก',
      costPrice: '',
      sellingPrice: '',
      stock: '0',
      minimumStock: '5',
      status: 'active',
      mfgDate: new Date().toISOString().slice(0, 10),
      expDate: '',
    });
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProductForm({
      sku: prod.sku,
      name: prod.name,
      categoryId: prod.categoryId,
      description: prod.description || '',
      image: prod.image || '',
      unit: prod.unit,
      costPrice: prod.costPrice.toString(),
      sellingPrice: prod.sellingPrice.toString(),
      stock: prod.stock.toString(),
      minimumStock: prod.minimumStock.toString(),
      status: prod.status === 'out_of_stock' ? 'active' : prod.status,
      mfgDate: prod.mfgDate || '',
      expDate: prod.expDate || '',
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name || !productForm.sellingPrice) {
      warning('กรุณากรอกชื่อสินค้าและราคาขาย');
      return;
    }

    try {
      const payload = {
        sku: productForm.sku || `MOS-${Date.now().toString().slice(-4)}`,
        name: productForm.name,
        categoryId: productForm.categoryId || categories[0]?.id || 'cat-general',
        description: productForm.description,
        image:
          productForm.image ||
          'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=600&auto=format&fit=crop',
        unit: productForm.unit,
        costPrice: parseFloat(productForm.costPrice) || 0,
        sellingPrice: parseFloat(productForm.sellingPrice) || 0,
        stock: parseInt(productForm.stock) || 0,
        minimumStock: parseInt(productForm.minimumStock) || 5,
        status: productForm.status,
        mfgDate: productForm.mfgDate || undefined,
        expDate: productForm.expDate || undefined,
      };

      if (editingProduct) {
        await db.updateProduct(editingProduct.id, payload);
        success(`แก้ไขข้อมูล "${payload.name}" สำเร็จ`);
      } else {
        await db.addProduct(payload);
        success(`เพิ่มสินค้า "${payload.name}" เข้าสู่ระบบสำเร็จ`);
      }

      setIsProductModalOpen(false);
      loadData();
    } catch (err: any) {
      console.error(err);
      error(err.message || 'บันทึกสินค้าไม่สำเร็จ');
    }
  };

  // Delete Product
  const handleDeleteProduct = async () => {
    if (!deleteTargetId) return;
    try {
      await db.deleteProduct(deleteTargetId);
      success('ลบสินค้าออกจากระบบสำเร็จ');
      setDeleteTargetId(null);
      loadData();
    } catch (err) {
      error('เกิดข้อผิดพลาดในการลบสินค้า');
    }
  };

  // Save Batch (Lot)
  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchForm.productId || !batchForm.batchNumber || !batchForm.expirationDate) {
      warning('กรุณากรอกข้อมูล Lot และวันหมดอายุให้ครบถ้วน');
      return;
    }

    try {
      const stock = parseInt(batchForm.initialStock) || 0;
      const cost = parseFloat(batchForm.costPrice) || 0;
      await db.addBatch({
        productId: batchForm.productId,
        batchNumber: batchForm.batchNumber,
        productionDate: batchForm.productionDate || new Date().toISOString().slice(0, 10),
        expirationDate: batchForm.expirationDate,
        costPrice: cost,
        initialStock: stock,
        currentStock: stock,
      });

      success(`เพิ่ม Lot ${batchForm.batchNumber} สำเร็จ`);
      setIsBatchModalOpen(false);
      setBatchForm({
        productId: '',
        batchNumber: '',
        productionDate: '',
        expirationDate: '',
        costPrice: '',
        initialStock: '',
      });
      loadData();
    } catch (err: any) {
      error('บันทึก Lot ไม่สำเร็จ');
    }
  };

  // Save Category
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name) return;
    try {
      await db.addCategory({
        name: categoryForm.name,
        description: categoryForm.description,
      });
      success(`เพิ่มหมวดหมู่ "${categoryForm.name}" สำเร็จ`);
      setIsCategoryModalOpen(false);
      setCategoryForm({ name: '', description: '' });
      loadData();
    } catch (err) {
      error('เพิ่มหมวดหมู่ไม่สำเร็จ');
    }
  };

  return (
    <div className={`${styles.container} animate-fade-in`}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            ระบบ<span className="text-gradient">จัดการสินค้า & Lot</span>
          </h1>
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            จัดการสินค้าแช่แข็ง, วันหมดอายุ, ตรวจสอบ Lot (FEFO), หมวดหมู่ และสต็อก
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {activeTab === 'products' && (
            <button
              type="button"
              className="btn-primary"
              onClick={handleOpenAddProduct}
            >
              <Plus size={18} /> เพิ่มสินค้าใหม่
            </button>
          )}

          {activeTab === 'batches' && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setBatchForm({
                  productId: products[0]?.id || '',
                  batchNumber: `LOT-${Date.now().toString().slice(-4)}`,
                  productionDate: new Date().toISOString().slice(0, 10),
                  expirationDate: '',
                  costPrice: products[0]?.costPrice?.toString() || '0',
                  initialStock: '10',
                });
                setIsBatchModalOpen(true);
              }}
            >
              <Plus size={18} /> นำเข้า Lot ใหม่ (FEFO)
            </button>
          )}

          {activeTab === 'categories' && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => setIsCategoryModalOpen(true)}
            >
              <Plus size={18} /> เพิ่มหมวดหมู่
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabBar}>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === 'products' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('products')}
        >
          <Package size={18} /> รายการสินค้า ({products.length})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === 'batches' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('batches')}
        >
          <Clock size={18} /> จัดการ Lot & วันหมดอายุ (FEFO) ({batches.length})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === 'categories' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <Layers size={18} /> หมวดหมู่ ({categories.length})
        </button>
      </div>

      {/* TAB 1: PRODUCTS */}
      {activeTab === 'products' && (
        <>
          {/* Filters */}
          <div className={styles.filterBar}>
            <div className={styles.searchBox}>
              <Search size={18} className="text-secondary" />
              <input
                type="text"
                placeholder="ค้นหาชื่อสินค้า, SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={styles.filterSelect}
              >
                <option value="ALL">ทุกหมวดหมู่</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className={`glass-panel ${styles.tableContainer}`}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>รูปภาพ</th>
                  <th>SKU / ชื่อสินค้า</th>
                  <th>หมวดหมู่</th>
                  <th>หน่วย</th>
                  {canViewCostAndProfit && <th>ราคาทุน</th>}
                  <th>ราคาขาย</th>
                  <th>คงเหลือ</th>
                  <th>สถานะวันหมดอายุ</th>
                  <th style={{ textAlign: 'right' }}>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => {
                  const isOutOfStock = p.stock <= 0;
                  const isLow = p.stock <= p.minimumStock && !isOutOfStock;
                  const isExpired = p.expiryStatus === 'expired';
                  const isNearExp = p.expiryStatus === 'near_exp';

                  return (
                    <tr key={p.id}>
                      <td>
                        <img src={p.image} alt={p.name} className={styles.productImage} />
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)' }}>{p.sku}</div>
                      </td>
                      <td>{p.categoryName || '-'}</td>
                      <td>{p.unit}</td>
                      {canViewCostAndProfit && (
                        <td style={{ color: 'var(--text-secondary)' }}>฿{p.costPrice.toLocaleString()}</td>
                      )}
                      <td style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                        ฿{p.sellingPrice.toLocaleString()}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontWeight: 600 }}>{p.stock}</span>
                          {isOutOfStock ? (
                            <span className={`${styles.badge} ${styles.badgeDanger}`}>หมด</span>
                          ) : isLow ? (
                            <span className={`${styles.badge} ${styles.badgeWarning}`}>ใกล้หมด</span>
                          ) : null}
                        </div>
                      </td>
                      <td>
                        {isExpired ? (
                          <span className={`${styles.badge} ${styles.badgeDanger}`}>หมดอายุแล้ว</span>
                        ) : isNearExp ? (
                          <span className={`${styles.badge} ${styles.badgeWarning}`}>ใกล้หมดอายุ</span>
                        ) : (
                          <span className={`${styles.badge} ${styles.badgeSuccess}`}>ปกติ</span>
                        )}
                        {p.expDate && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            {new Date(p.expDate).toLocaleDateString('th-TH')}
                          </div>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className={styles.actionBtns} style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className={styles.editBtn}
                            onClick={() => handleOpenEditProduct(p)}
                            title="แก้ไขสินค้า"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            onClick={() => setDeleteTargetId(p.id)}
                            title="ลบสินค้า"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* TAB 2: BATCHES (FEFO ENGINE) */}
      {activeTab === 'batches' && (
        <div className={`glass-panel ${styles.tableContainer}`}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Lot สินค้าแช่แข็งทั้งหมด (FEFO Ranking)</h3>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                * ลำดับการตัดสต็อกอัตโนมัติ: Lot ที่หมดอายุก่อนจะถูกตัดขายเป็นอันดับแรก (First Expired, First Out)
              </div>
            </div>
          </div>

          <table className={styles.table}>
            <thead>
              <tr>
                <th>เลข Lot / Batch</th>
                <th>สินค้า</th>
                <th>วันผลิต (Mfg)</th>
                <th>วันหมดอายุ (Exp)</th>
                {canViewCostAndProfit && <th>ต้นทุนเฉพาะ Lot</th>}
                <th>สต็อกเริ่มต้น</th>
                <th>สต็อกคงเหลือใน Lot</th>
                <th>สถานะ Lot</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((b) => {
                const prod = products.find((p) => p.id === b.productId);
                const isExp = new Date(b.expirationDate).getTime() < new Date().setHours(0, 0, 0, 0);
                const isNear = !isExp && new Date(b.expirationDate).getTime() - new Date().getTime() <= 7 * 86400000;

                return (
                  <tr key={b.id}>
                    <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{b.batchNumber}</td>
                    <td>{prod?.name || 'สินค้า'}</td>
                    <td>{b.productionDate}</td>
                    <td style={{ fontWeight: 600, color: isExp ? 'var(--danger)' : isNear ? '#ffb800' : 'inherit' }}>
                      {b.expirationDate}
                    </td>
                    {canViewCostAndProfit && <td>฿{b.costPrice.toLocaleString()}</td>}
                    <td>{b.initialStock} {prod?.unit}</td>
                    <td style={{ fontWeight: 700 }}>{b.currentStock} {prod?.unit}</td>
                    <td>
                      {isExp ? (
                        <span className={`${styles.badge} ${styles.badgeDanger}`}>หมดอายุ (ห้ามขาย)</span>
                      ) : b.currentStock === 0 ? (
                        <span className={`${styles.badge}`} style={{ background: 'rgba(255,255,255,0.1)' }}>ตัดหมดแล้ว</span>
                      ) : isNear ? (
                        <span className={`${styles.badge} ${styles.badgeWarning}`}>ใกล้หมดอายุ (เร่งขาย)</span>
                      ) : (
                        <span className={`${styles.badge} ${styles.badgeSuccess}`}>พร้อมขาย (FEFO)</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className={`glass-panel ${styles.tableContainer}`}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ชื่อหมวดหมู่</th>
                <th>คำอธิบาย</th>
                <th>จำนวนสินค้าในหมวด</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => {
                const count = products.filter((p) => p.categoryId === c.id).length;
                return (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{c.description || '-'}</td>
                    <td style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{count} รายการ</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* PRODUCT MODAL (Add / Edit) */}
      {isProductModalOpen && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                {editingProduct ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'}
              </h2>
              <button onClick={() => setIsProductModalOpen(false)} style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
              <div className={styles.modalBody}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>รหัสสินค้า (SKU) *</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={productForm.sku}
                      onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>ชื่อสินค้า *</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>หมวดหมู่สินค้า *</label>
                    <select
                      className={styles.select}
                      value={productForm.categoryId}
                      onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>หน่วยสินค้า *</label>
                    <select
                      className={styles.select}
                      value={productForm.unit}
                      onChange={(e) => setProductForm({ ...productForm, unit: e.target.value as ProductUnit })}
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>ราคาขาย (บาท) *</label>
                    <input
                      type="number"
                      step="0.01"
                      className={styles.input}
                      value={productForm.sellingPrice}
                      onChange={(e) => setProductForm({ ...productForm, sellingPrice: e.target.value })}
                      required
                    />
                  </div>

                  {canViewCostAndProfit && (
                    <div className={styles.formGroup}>
                      <label className={styles.label}>ราคาทุน (บาท - เฉพาะ Admin)</label>
                      <input
                        type="number"
                        step="0.01"
                        className={styles.input}
                        value={productForm.costPrice}
                        onChange={(e) => setProductForm({ ...productForm, costPrice: e.target.value })}
                      />
                    </div>
                  )}

                  <div className={styles.formGroup}>
                    <label className={styles.label}>จำนวนสต็อกเริ่มต้น</label>
                    <input
                      type="number"
                      className={styles.input}
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>แจ้งเตือนเมื่อสต็อกต่ำกว่า (Minimum Stock)</label>
                    <input
                      type="number"
                      className={styles.input}
                      value={productForm.minimumStock}
                      onChange={(e) => setProductForm({ ...productForm, minimumStock: e.target.value })}
                    />
                  </div>

                  {/* Frozen food dates */}
                  <div className={styles.formGroup}>
                    <label className={styles.label}>วันผลิต (Mfg Date)</label>
                    <input
                      type="date"
                      className={styles.input}
                      value={productForm.mfgDate}
                      onChange={(e) => setProductForm({ ...productForm, mfgDate: e.target.value })}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>วันหมดอายุ (Exp Date)</label>
                    <input
                      type="date"
                      className={styles.input}
                      value={productForm.expDate}
                      onChange={(e) => setProductForm({ ...productForm, expDate: e.target.value })}
                    />
                  </div>

                  <div className={`${styles.formGroup} ${styles.fullCol}`}>
                    <label className={styles.label}>URL รูปภาพสินค้า</label>
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="https://images.unsplash.com/..."
                      value={productForm.image}
                      onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    />
                  </div>

                  <div className={`${styles.formGroup} ${styles.fullCol}`}>
                    <label className={styles.label}>รายละเอียดสินค้า</label>
                    <textarea
                      rows={3}
                      className={styles.textarea}
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      placeholder="คำอธิบาย เช่น วัตถุดิบนำเข้า แช่แข็งที่อุณหภูมิ -18C"
                    />
                  </div>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsProductModalOpen(false)}
                >
                  ยกเลิก
                </button>
                <button type="submit" className="btn-primary">
                  {editingProduct ? 'บันทึกการแก้ไข' : 'เพิ่มสินค้า'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BATCH MODAL (FEFO) */}
      {isBatchModalOpen && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalCard} style={{ maxWidth: '540px' }}>
            <div className={styles.modalHeader}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>นำเข้า Lot ใหม่ (FEFO)</h2>
              <button onClick={() => setIsBatchModalOpen(false)} style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveBatch} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div className={styles.modalBody}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>เลือกสินค้า *</label>
                    <select
                      className={styles.select}
                      value={batchForm.productId}
                      onChange={(e) => setBatchForm({ ...batchForm, productId: e.target.value })}
                      required
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.sku})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>หมายเลข Lot / Batch Number *</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={batchForm.batchNumber}
                      onChange={(e) => setBatchForm({ ...batchForm, batchNumber: e.target.value })}
                      placeholder="เช่น LOT-SAL-2603"
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>วันผลิต *</label>
                      <input
                        type="date"
                        className={styles.input}
                        value={batchForm.productionDate}
                        onChange={(e) => setBatchForm({ ...batchForm, productionDate: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>วันหมดอายุ *</label>
                      <input
                        type="date"
                        className={styles.input}
                        value={batchForm.expirationDate}
                        onChange={(e) => setBatchForm({ ...batchForm, expirationDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>จำนวนรับเข้าคลัง *</label>
                      <input
                        type="number"
                        className={styles.input}
                        value={batchForm.initialStock}
                        onChange={(e) => setBatchForm({ ...batchForm, initialStock: e.target.value })}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>ต้นทุนต่อหน่วย (บาท)</label>
                      <input
                        type="number"
                        step="0.01"
                        className={styles.input}
                        value={batchForm.costPrice}
                        onChange={(e) => setBatchForm({ ...batchForm, costPrice: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button type="button" className="btn-secondary" onClick={() => setIsBatchModalOpen(false)}>
                  ยกเลิก
                </button>
                <button type="submit" className="btn-primary">
                  บันทึกรับเข้าคลัง (FEFO)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY MODAL */}
      {isCategoryModalOpen && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modalCard} style={{ maxWidth: '440px' }}>
            <div className={styles.modalHeader}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>เพิ่มหมวดหมู่สินค้า</h2>
              <button onClick={() => setIsCategoryModalOpen(false)} style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveCategory}>
              <div className={styles.modalBody}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>ชื่อหมวดหมู่ *</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={categoryForm.name}
                      onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                      placeholder="เช่น ข้าวปั้น, ซอสปรุงรส"
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>คำอธิบาย</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={categoryForm.description}
                      onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button type="button" className="btn-secondary" onClick={() => setIsCategoryModalOpen(false)}>
                  ยกเลิก
                </button>
                <button type="submit" className="btn-primary">
                  เพิ่มหมวดหมู่
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="ยืนยันการลบสินค้า"
        message="คุณแน่ใจหรือไม่ว่าต้องการลบสินค้านี้ออกจากระบบ? ข้อมูลสต็อกที่เกี่ยวข้องจะถูกลบด้วย"
        confirmText="ลบสินค้า"
        cancelText="ยกเลิก"
        isDanger={true}
        onConfirm={handleDeleteProduct}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
