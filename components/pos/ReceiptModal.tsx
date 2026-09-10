'use client';

import React from 'react';
import { X, Printer, CheckCircle, Snowflake } from 'lucide-react';
import { Order, StoreSettings } from '@/lib/database';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  storeSettings?: StoreSettings | null;
}

export default function ReceiptModal({ isOpen, onClose, order, storeSettings }: ReceiptModalProps) {
  if (!isOpen || !order) return null;

  // Use real store settings or sensible defaults
  const storeName = storeSettings?.storeName || 'มายมอสแช่แข็ง';
  const storePhone = storeSettings?.phone || '089-123-4567';
  const storeAddress = storeSettings?.address || 'กรุงเทพมหานคร';
  const receiptFooter = storeSettings?.receiptFooter || 'ขอบคุณที่อุดหนุน มายมอสแช่แข็ง';

  const handlePrint = () => {
    window.print();
  };

  const orderDate = new Date(order.createdAt);
  const formattedDate = orderDate.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const formattedTime = orderDate.toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div
      className="receipt-modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(8px)',
        padding: '16px',
      }}
    >
      <div
        className="receipt-modal-card"
        style={{
          width: '100%',
          maxWidth: '440px',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#ffffff',
          color: '#111827',
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          animation: 'fadeIn 0.25s ease',
        }}
      >
        {/* Top Control Bar (Hidden when printing) */}
        <div
          className="no-print"
          style={{
            padding: '14px 20px',
            backgroundColor: '#0f172a',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.95rem', fontWeight: 600 }}>
            <CheckCircle size={18} color="#00d084" /> ทำรายการสำเร็จ
          </div>
          <button
            onClick={onClose}
            style={{ color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* 80mm Thermal Receipt Content */}
        <div
          id="receipt-print-area"
          style={{
            padding: '24px 20px',
            fontFamily: "'Courier New', Courier, 'Prompt', monospace",
            fontSize: '13px',
            lineHeight: 1.4,
            color: '#000',
            backgroundColor: '#fff',
            overflowY: 'auto',
            flex: 1,
          }}
        >
          {/* Shop Header */}
          <div style={{ textAlign: 'center', borderBottom: '1px dashed #000', paddingBottom: '12px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '4px' }}>
              <Snowflake size={22} color="#0284c7" />
              <span style={{ fontSize: '18px', fontWeight: 'bold', letterSpacing: '0.5px' }}>{storeName}</span>
            </div>
            <div style={{ fontSize: '11px', color: '#444' }}>อาหาร &amp; วัตถุดิบแช่แข็งเกรดพรีเมียม</div>
            <div style={{ fontSize: '11px', color: '#444' }}>โทร: {storePhone}</div>
            {storeAddress && <div style={{ fontSize: '10px', color: '#666' }}>{storeAddress}</div>}
          </div>

          {/* Bill Info */}
          <div style={{ fontSize: '12px', marginBottom: '12px', borderBottom: '1px dashed #000', paddingBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>เลขที่บิล:</span>
              <span style={{ fontWeight: 'bold' }}>{order.orderNumber}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>วันที่:</span>
              <span>{formattedDate} {formattedTime}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>ลูกค้า:</span>
              <span>{order.customerName || 'ลูกค้าทั่วไป'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>ผู้ขาย:</span>
              <span>{order.sellerName || 'พนักงานขาย'}</span>
            </div>
          </div>

          {/* Items Table */}
          <div style={{ marginBottom: '12px', borderBottom: '1px dashed #000', paddingBottom: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginBottom: '6px', fontSize: '11px' }}>
              <span style={{ flex: 2 }}>รายการ</span>
              <span style={{ width: '40px', textAlign: 'center' }}>จน.</span>
              <span style={{ width: '55px', textAlign: 'right' }}>ราคา</span>
              <span style={{ width: '65px', textAlign: 'right' }}>รวม</span>
            </div>

            {(order.items || []).map((item, idx) => (
              <div key={idx} style={{ marginBottom: '5px' }}>
                <div style={{ fontWeight: 500 }}>{item.productName}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#333' }}>
                  <span style={{ flex: 2, fontSize: '10px', color: '#666' }}>
                    {item.batchNumber ? `Lot: ${item.batchNumber}` : ''}
                  </span>
                  <span style={{ width: '40px', textAlign: 'center' }}>{item.quantity}</span>
                  <span style={{ width: '55px', textAlign: 'right' }}>{item.sellingPrice.toFixed(2)}</span>
                  <span style={{ width: '65px', textAlign: 'right', fontWeight: 'bold' }}>{item.subtotal.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Total & Summary */}
          <div style={{ marginBottom: '12px', borderBottom: '1px dashed #000', paddingBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
              <span>ยอดรวมสินค้า (Subtotal):</span>
              <span>฿{order.subtotal.toFixed(2)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px', color: '#b91c1c' }}>
                <span>ส่วนลด ({order.discountType === 'PERCENT' ? `${order.discountValue}%` : 'เงินสด'}):</span>
                <span>-฿{order.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '15px',
                fontWeight: 'bold',
                marginTop: '6px',
                paddingTop: '4px',
                borderTop: '1px solid #000',
              }}
            >
              <span>ยอดชำระสุทธิ:</span>
              <span>฿{order.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment Details */}
          <div style={{ fontSize: '12px', marginBottom: '16px', borderBottom: '1px dashed #000', paddingBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>วิธีชำระเงิน:</span>
              <span style={{ fontWeight: 'bold' }}>
                {order.paymentMethod === 'CASH' ? 'เงินสด (Cash)' : 'พร้อมเพย์ (PromptPay)'}
              </span>
            </div>
            {order.paymentMethod === 'CASH' && order.payment && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>รับเงิน:</span>
                  <span>฿{(order.payment.receivedAmount || order.total).toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>เงินทอน:</span>
                  <span style={{ fontWeight: 'bold' }}>฿{(order.payment.changeAmount || 0).toFixed(2)}</span>
                </div>
              </>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>สถานะ:</span>
              <span style={{ color: '#047857', fontWeight: 'bold' }}>ชำระเงินแล้ว</span>
            </div>
          </div>

          {/* Receipt Footer */}
          <div style={{ textAlign: 'center', fontSize: '11px', color: '#555', marginTop: '10px' }}>
            <div>{receiptFooter}</div>
            <div style={{ marginTop: '4px', fontSize: '10px', color: '#777' }}>อาหารสด สะอาด คงคุณค่าความเย็น</div>
            <div style={{ marginTop: '6px', fontSize: '9px', color: '#888' }}>
              * กรุณาเก็บใบเสร็จไว้เป็นหลักฐานการซื้อ *
            </div>
          </div>
        </div>

        {/* Action Buttons (Hidden during Print) */}
        <div
          className="no-print"
          style={{
            padding: '16px 20px',
            backgroundColor: '#f8fafc',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            gap: '12px',
          }}
        >
          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
            style={{
              flex: 1,
              backgroundColor: '#e2e8f0',
              color: '#334155',
              border: 'none',
              padding: '10px',
              borderRadius: '8px',
              fontWeight: 500,
            }}
          >
            ปิด / ขายต่อ
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handlePrint}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontWeight: 600,
            }}
          >
            <Printer size={18} /> พิมพ์ใบเสร็จ (80mm)
          </button>
        </div>
      </div>
    </div>
  );
}
