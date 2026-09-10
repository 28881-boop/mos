'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Eye,
  Printer,
  X,
} from 'lucide-react';
import { db, Order, StoreSettings } from '@/lib/database';
import { useAuth } from '@/context/AuthContext';
import ReceiptModal from '@/components/pos/ReceiptModal';

export default function OrdersPage() {
  const { canViewCostAndProfit } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);

  const loadOrders = async () => {
    try {
      const [data, settings] = await Promise.all([
        db.getOrders(),
        db.getSettings(),
      ]);
      setOrders(data);
      setStoreSettings(settings);
    } catch (err) {
      console.error('Failed to load orders:', err);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const q = searchTerm.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        (o.customerName && o.customerName.toLowerCase().includes(q)) ||
        (o.sellerName && o.sellerName.toLowerCase().includes(q))
      );
    });
  }, [orders, searchTerm]);

  const handleOpenDetail = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailOpen(true);
  };

  const handleOpenReceipt = (order: Order) => {
    setSelectedOrder(order);
    setIsReceiptOpen(true);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>
            ประวัติการขาย <span className="text-gradient">(Orders History)</span>
          </h1>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            รายการบิลและคำสั่งซื้อทั้งหมด สามารถกดดูรายละเอียดและพิมพ์ใบเสร็จย้อนหลังได้
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'var(--glass-bg)',
            border: '1px solid var(--glass-border)',
            borderRadius: '999px',
            padding: '8px 16px',
            width: '280px',
          }}
        >
          <Search size={18} color="var(--text-secondary)" />
          <input
            type="text"
            placeholder="ค้นหาเลขบิล, ชื่อลูกค้า..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#fff',
              outline: 'none',
              marginLeft: '8px',
              fontSize: '0.9rem',
              flex: 1,
            }}
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="glass-panel" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '14px 16px', textAlign: 'left' }}>เลขที่บิล</th>
              <th style={{ padding: '14px 16px', textAlign: 'left' }}>วันที่ / เวลา</th>
              <th style={{ padding: '14px 16px', textAlign: 'left' }}>ลูกค้า</th>
              <th style={{ padding: '14px 16px', textAlign: 'left' }}>ผู้ขาย</th>
              <th style={{ padding: '14px 16px', textAlign: 'left' }}>การชำระ</th>
              <th style={{ padding: '14px 16px', textAlign: 'right' }}>ยอดสุทธิ</th>
              {canViewCostAndProfit && <th style={{ padding: '14px 16px', textAlign: 'right' }}>กำไร</th>}
              <th style={{ padding: '14px 16px', textAlign: 'center' }}>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', fontSize: '0.9rem' }}>
                <td style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--accent-secondary)' }}>
                  {order.orderNumber}
                </td>
                <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>
                  {new Date(order.createdAt).toLocaleDateString('th-TH')}{' '}
                  {new Date(order.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td style={{ padding: '14px 16px' }}>{order.customerName || 'ลูกค้าทั่วไป'}</td>
                <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{order.sellerName || '-'}</td>
                <td style={{ padding: '14px 16px' }}>
                  <span
                    style={{
                      fontSize: '0.78rem',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      background: order.paymentMethod === 'CASH' ? 'rgba(0, 242, 254, 0.1)' : 'rgba(0, 208, 132, 0.1)',
                      color: order.paymentMethod === 'CASH' ? 'var(--accent-primary)' : 'var(--success)',
                    }}
                  >
                    {order.paymentMethod === 'CASH' ? 'เงินสด' : 'PromptPay'}
                  </span>
                </td>
                <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 600, color: 'var(--accent-primary)' }}>
                  ฿{order.total.toLocaleString()}
                </td>
                {canViewCostAndProfit && (
                  <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 600, color: 'var(--success)' }}>
                    +฿{order.totalProfit.toLocaleString()}
                  </td>
                )}
                <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(order)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '6px',
                        background: 'rgba(0, 242, 254, 0.1)',
                        color: 'var(--accent-primary)',
                        border: '1px solid rgba(0, 242, 254, 0.3)',
                        fontSize: '0.8rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        cursor: 'pointer',
                      }}
                      title="ดูรายละเอียดบิล"
                    >
                      <Eye size={14} /> รายละเอียด
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenReceipt(order)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '6px',
                        background: 'var(--bg-tertiary)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--glass-border)',
                        fontSize: '0.8rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        cursor: 'pointer',
                      }}
                      title="พิมพ์ใบเสร็จ 80mm"
                    >
                      <Printer size={14} /> พิมพ์
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredOrders.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '50px 20px' }}>
            ไม่พบรายการขาย
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {isDetailOpen && selectedOrder && (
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
              maxWidth: '650px',
              maxHeight: '90vh',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--glass-border)',
              borderRadius: '16px',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              animation: 'fadeIn 0.2s ease',
            }}
          >
            <div
              style={{
                padding: '18px 24px',
                borderBottom: '1px solid var(--glass-border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                  รายละเอียดบิล {selectedOrder.orderNumber}
                </h2>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  {new Date(selectedOrder.createdAt).toLocaleString('th-TH')} | ลูกค้า: {selectedOrder.customerName}
                </div>
              </div>
              <button onClick={() => setIsDetailOpen(false)} style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
              {/* Items List */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '10px' }}>รายการสินค้าที่สั่งซื้อ</div>
                <div style={{ background: 'rgba(0,0,0,0.25)', borderRadius: '10px', padding: '12px' }}>
                  {(selectedOrder.items || []).map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 0',
                        borderBottom: idx < (selectedOrder.items?.length || 0) - 1 ? '1px dashed rgba(255,255,255,0.06)' : 'none',
                        fontSize: '0.88rem',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 500 }}>{item.productName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {item.quantity} {item.unit} × ฿{item.sellingPrice.toLocaleString()} {item.batchNumber ? `(Lot: ${item.batchNumber})` : ''}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 600 }}>฿{item.subtotal.toLocaleString()}</div>
                        {canViewCostAndProfit && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--success)' }}>
                            กำไร: +฿{item.profit.toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Breakdown */}
              <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                  <span>ยอดรวมสินค้า (Subtotal)</span>
                  <span>฿{selectedOrder.subtotal.toLocaleString()}</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--danger)' }}>
                    <span>ส่วนลด</span>
                    <span>-฿{selectedOrder.discountAmount.toLocaleString()}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 700, color: 'var(--accent-primary)', paddingTop: '6px', borderTop: '1px solid var(--glass-border)' }}>
                  <span>ยอดชำระสุทธิ</span>
                  <span>฿{selectedOrder.total.toLocaleString()}</span>
                </div>

                {canViewCostAndProfit && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#ffb800', paddingTop: '6px', borderTop: '1px dashed rgba(255,255,255,0.08)' }}>
                      <span>ต้นทุนรวม (Cost)</span>
                      <span>฿{selectedOrder.totalCost.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)', fontWeight: 600 }}>
                      <span>กำไรสุทธิ (Profit)</span>
                      <span>+฿{selectedOrder.totalProfit.toLocaleString()}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'flex-end', gap: '10px', background: 'var(--bg-primary)' }}>
              <button type="button" className="btn-secondary" onClick={() => setIsDetailOpen(false)}>
                ปิด
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setIsDetailOpen(false);
                  setIsReceiptOpen(true);
                }}
              >
                <Printer size={16} /> พิมพ์ใบเสร็จ (80mm)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 80mm Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        order={selectedOrder}
        storeSettings={storeSettings}
      />
    </div>
  );
}
