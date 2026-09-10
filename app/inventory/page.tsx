'use client';

import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Plus,
  FileText,
  X,
} from 'lucide-react';
import { db, Product, ProductBatch, InventoryMovement, MovementType } from '@/lib/database';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export default function InventoryPage() {
  const { user } = useAuth();
  const { success, warning, error } = useToast();

  const [activeSubTab, setActiveSubTab] = useState<'movements' | 'overview'>('movements');
  const [products, setProducts] = useState<Product[]>([]);
  const [batches, setBatches] = useState<ProductBatch[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);

  // Adjustment Modal
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [adjustForm, setAdjustForm] = useState({
    productId: '',
    batchId: '',
    type: 'STOCK_IN' as MovementType,
    quantity: '1',
    reason: '',
  });

  const loadData = async () => {
    try {
      const [pList, bList, mList] = await Promise.all([
        db.getProducts(),
        db.getBatches(),
        db.getInventoryMovements(),
      ]);
      setProducts(pList);
      setBatches(bList);
      setMovements(mList);
    } catch (err) {
      console.error('Failed to load inventory data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdjust = (prodId?: string) => {
    const defaultProduct = prodId ? products.find(p => p.id === prodId) : products[0];
    const productBatches = defaultProduct ? batches.filter(b => b.productId === defaultProduct.id) : [];

    setAdjustForm({
      productId: defaultProduct?.id || '',
      batchId: productBatches[0]?.id || '',
      type: 'STOCK_IN',
      quantity: '5',
      reason: 'รับสินค้าแช่แข็งเข้าคลังเพิ่มเติม',
    });
    setIsAdjustModalOpen(true);
  };

  const handleExecuteAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustForm.productId || !adjustForm.quantity) {
      warning('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    const qty = parseInt(adjustForm.quantity);
    if (isNaN(qty) || qty === 0) {
      warning('กรุณากรอกจำนวนสต็อกที่ถูกต้อง');
      return;
    }

    // Determine signed delta
    let delta = qty;
    if (adjustForm.type === 'STOCK_OUT') {
      delta = -Math.abs(qty);
    } else if (adjustForm.type === 'STOCK_IN') {
      delta = Math.abs(qty);
    }

    try {
      await db.adjustStock(
        adjustForm.productId,
        adjustForm.batchId || undefined,
        delta,
        adjustForm.type,
        adjustForm.reason || 'ปรับปรุงสต็อกหน้าร้าน',
        user?.name || 'พนักงาน'
      );

      success('บันทึกการเคลื่อนไหวสต็อกสำเร็จ');
      setIsAdjustModalOpen(false);
      loadData();
    } catch (err: any) {
      error(err.message || 'ปรับปรุงสต็อกไม่สำเร็จ');
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>
            สต็อก & <span className="text-gradient">การเคลื่อนไหว (Inventory Movements)</span>
          </h1>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            ประวัติการรับเข้า, เบิกออก, ขายหน้าร้าน (SALE), และการปรับยอดสต็อก
          </div>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => handleOpenAdjust()}
        >
          <Plus size={18} /> ปรับปรุงสต็อก (Stock Adjustment)
        </button>
      </div>

      {/* Sub Tabs */}
      <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '8px' }}>
        <button
          type="button"
          onClick={() => setActiveSubTab('movements')}
          style={{
            padding: '8px 18px',
            borderRadius: '10px',
            fontSize: '0.9rem',
            fontWeight: activeSubTab === 'movements' ? 600 : 500,
            background: activeSubTab === 'movements' ? 'rgba(0, 242, 254, 0.12)' : 'transparent',
            color: activeSubTab === 'movements' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            border: activeSubTab === 'movements' ? '1px solid rgba(0, 242, 254, 0.3)' : 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <FileText size={18} /> ประวัติการเคลื่อนไหวสต็อก ({movements.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('overview')}
          style={{
            padding: '8px 18px',
            borderRadius: '10px',
            fontSize: '0.9rem',
            fontWeight: activeSubTab === 'overview' ? 600 : 500,
            background: activeSubTab === 'overview' ? 'rgba(0, 242, 254, 0.12)' : 'transparent',
            color: activeSubTab === 'overview' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            border: activeSubTab === 'overview' ? '1px solid rgba(0, 242, 254, 0.3)' : 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Boxes size={18} /> ภาพรวมระดับสต็อกสินค้า ({products.length})
        </button>
      </div>

      {/* TAB 1: MOVEMENTS */}
      {activeSubTab === 'movements' && (
        <div className="glass-panel" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '14px 16px', textAlign: 'left' }}>วันที่ / เวลา</th>
                <th style={{ padding: '14px 16px', textAlign: 'left' }}>ชื่อสินค้า</th>
                <th style={{ padding: '14px 16px', textAlign: 'left' }}>ประเภท</th>
                <th style={{ padding: '14px 16px', textAlign: 'right' }}>จำนวน</th>
                <th style={{ padding: '14px 16px', textAlign: 'left' }}>เหตุผล / บันทึก</th>
                <th style={{ padding: '14px 16px', textAlign: 'left' }}>ผู้ทำรายการ</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((m) => {
                let badgeBg = 'rgba(0, 242, 254, 0.15)';
                let badgeColor = 'var(--accent-primary)';
                let label: string = m.type;

                if (m.type === 'STOCK_IN') {
                  badgeBg = 'rgba(0, 208, 132, 0.15)';
                  badgeColor = 'var(--success)';
                  label = 'รับเข้า (STOCK_IN)';
                } else if (m.type === 'STOCK_OUT') {
                  badgeBg = 'rgba(255, 90, 95, 0.15)';
                  badgeColor = 'var(--danger)';
                  label = 'เบิกออก (STOCK_OUT)';
                } else if (m.type === 'SALE') {
                  badgeBg = 'rgba(79, 172, 254, 0.15)';
                  badgeColor = 'var(--accent-secondary)';
                  label = 'ขาย (SALE)';
                } else if (m.type === 'ADJUSTMENT') {
                  badgeBg = 'rgba(255, 184, 0, 0.15)';
                  badgeColor = '#ffb800';
                  label = 'ปรับยอด (ADJUST)';
                }

                return (
                  <tr key={m.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', fontSize: '0.88rem' }}>
                    <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>
                      {new Date(m.createdAt).toLocaleDateString('th-TH')}{' '}
                      {new Date(m.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 600 }}>
                      {m.productName}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '999px',
                          background: badgeBg,
                          color: badgeColor,
                        }}
                      >
                        {label}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        textAlign: 'right',
                        fontWeight: 700,
                        color: m.quantity > 0 ? 'var(--success)' : 'var(--danger)',
                      }}
                    >
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                    </td>
                    <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{m.reason || '-'}</td>
                    <td style={{ padding: '14px 16px' }}>{m.userName}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {movements.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '50px 20px' }}>
              ยังไม่มีประวัติการเคลื่อนไหวสต็อก
            </div>
          )}
        </div>
      )}

      {/* TAB 2: OVERVIEW */}
      {activeSubTab === 'overview' && (
        <div className="glass-panel" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '14px 16px', textAlign: 'left' }}>SKU</th>
                <th style={{ padding: '14px 16px', textAlign: 'left' }}>สินค้า</th>
                <th style={{ padding: '14px 16px', textAlign: 'left' }}>หมวดหมู่</th>
                <th style={{ padding: '14px 16px', textAlign: 'right' }}>สต็อกปัจจุบัน</th>
                <th style={{ padding: '14px 16px', textAlign: 'right' }}>ขั้นต่ำ</th>
                <th style={{ padding: '14px 16px', textAlign: 'left' }}>สถานะสต็อก</th>
                <th style={{ padding: '14px 16px', textAlign: 'center' }}>ปรับสต็อก</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const isOut = p.stock <= 0;
                const isLow = p.stock <= p.minimumStock && !isOut;

                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', fontSize: '0.9rem' }}>
                    <td style={{ padding: '14px 16px', color: 'var(--accent-secondary)', fontWeight: 600 }}>{p.sku}</td>
                    <td style={{ padding: '14px 16px', fontWeight: 500 }}>{p.name}</td>
                    <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{p.categoryName}</td>
                    <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700, fontSize: '1.05rem' }}>
                      {p.stock} <span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--text-secondary)' }}>{p.unit}</span>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right', color: 'var(--text-secondary)' }}>{p.minimumStock}</td>
                    <td style={{ padding: '14px 16px' }}>
                      {isOut ? (
                        <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '999px', background: 'rgba(255, 90, 95, 0.15)', color: 'var(--danger)', fontWeight: 700 }}>
                          สินค้าหมด
                        </span>
                      ) : isLow ? (
                        <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '999px', background: 'rgba(255, 184, 0, 0.15)', color: '#ffb800', fontWeight: 700 }}>
                          สินค้าใกล้หมด
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: '999px', background: 'rgba(0, 208, 132, 0.15)', color: 'var(--success)', fontWeight: 700 }}>
                          ปกติ
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenAdjust(p.id)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          background: 'rgba(0, 242, 254, 0.1)',
                          border: '1px solid rgba(0, 242, 254, 0.3)',
                          color: 'var(--accent-primary)',
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                        }}
                      >
                        ปรับยอด
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* STOCK ADJUSTMENT MODAL */}
      {isAdjustModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1500,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: '520px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--glass-border)',
              borderRadius: '16px',
              padding: '24px',
              animation: 'fadeIn 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>ปรับปรุงสต็อก (Stock Adjustment)</h2>
              <button onClick={() => setIsAdjustModalOpen(false)} style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleExecuteAdjust} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  เลือกสินค้า *
                </label>
                <select
                  value={adjustForm.productId}
                  onChange={(e) => {
                    const pid = e.target.value;
                    const pBatches = batches.filter(b => b.productId === pid);
                    setAdjustForm({
                      ...adjustForm,
                      productId: pid,
                      batchId: pBatches[0]?.id || '',
                    });
                  }}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--glass-border)',
                    color: '#fff',
                    outline: 'none',
                  }}
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (คงเหลือ: {p.stock} {p.unit})
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Type */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  ประเภทการเคลื่อนไหว *
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[
                    { type: 'STOCK_IN', label: '📥 รับเข้า (+)', color: 'var(--success)' },
                    { type: 'STOCK_OUT', label: '📤 เบิกออก (-)', color: 'var(--danger)' },
                    { type: 'ADJUSTMENT', label: '⚖️ ปรับยอดนับจริง', color: '#ffb800' },
                  ].map((btn) => (
                    <button
                      key={btn.type}
                      type="button"
                      onClick={() => setAdjustForm({ ...adjustForm, type: btn.type as MovementType })}
                      style={{
                        flex: 1,
                        padding: '10px 8px',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        background: adjustForm.type === btn.type ? 'rgba(0, 242, 254, 0.15)' : 'var(--bg-tertiary)',
                        border: adjustForm.type === btn.type ? '1px solid var(--accent-primary)' : '1px solid var(--glass-border)',
                        color: adjustForm.type === btn.type ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        cursor: 'pointer',
                      }}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  จำนวน ({products.find(p => p.id === adjustForm.productId)?.unit || 'ชิ้น'}) *
                </label>
                <input
                  type="number"
                  min="1"
                  value={adjustForm.quantity}
                  onChange={(e) => setAdjustForm({ ...adjustForm, quantity: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--glass-border)',
                    color: '#fff',
                    fontSize: '1rem',
                    fontWeight: 600,
                    outline: 'none',
                  }}
                  required
                />
              </div>

              {/* Reason */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  เหตุผลในการปรับปรุง *
                </label>
                <input
                  type="text"
                  value={adjustForm.reason}
                  onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })}
                  placeholder="เช่น รับของเข้าจากซัพพลายเออร์, สินค้าชำรุดเสียหาย, ปรับตามยอดนับจริง"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--glass-border)',
                    color: '#fff',
                    outline: 'none',
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn-secondary" onClick={() => setIsAdjustModalOpen(false)}>
                  ยกเลิก
                </button>
                <button type="submit" className="btn-primary">
                  ยืนยันการปรับสต็อก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
