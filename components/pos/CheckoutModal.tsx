'use client';

import React, { useState } from 'react';
import { X, Banknote, QrCode, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Product, Customer, StoreSettings } from '@/lib/database';
import { generatePromptPayPayload, generateQrSvgUri } from '@/lib/promptpay';

interface CartItem {
  product: Product;
  quantity: number;
}

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  subtotal: number;
  discountType: 'NONE' | 'PERCENT' | 'FIXED';
  discountValue: number;
  discountAmount: number;
  total: number;
  customer: Customer | null;
  sellerName: string;
  storeSettings?: StoreSettings | null;
  onConfirmSuccess: (order: any) => void;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cart,
  subtotal,
  discountType,
  discountValue,
  discountAmount,
  total,
  customer,
  sellerName,
  storeSettings,
  onConfirmSuccess,
}: CheckoutModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'PROMPTPAY'>('CASH');
  const [cashReceived, setCashReceived] = useState<string>('');
  const [promptpayStatus, setPromptpayStatus] = useState<'PENDING' | 'PAID'>('PENDING');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const numCashReceived = parseFloat(cashReceived) || 0;
  const change = Math.max(0, numCashReceived - total);
  const isCashInsufficient = paymentMethod === 'CASH' && numCashReceived < total;

  // PromptPay QR — ใช้ค่าจาก Store Settings จริง
  const promptpayId = storeSettings?.promptpay || '0891234567';
  const ppPayload = generatePromptPayPayload(promptpayId, total);
  const ppQrUrl = generateQrSvgUri(ppPayload);

  const handleQuickCash = (amount: number) => {
    setCashReceived(amount.toString());
  };

  const handleAddCash = (increment: number) => {
    const current = parseFloat(cashReceived) || 0;
    setCashReceived((current + increment).toString());
  };

  const handleExecuteCheckout = async () => {
    if (isProcessing) return;
    setErrorMessage(null);

    if (paymentMethod === 'CASH' && isCashInsufficient) {
      setErrorMessage('จำนวนเงินที่รับไม่เพียงพอกับยอดชำระ');
      return;
    }

    if (paymentMethod === 'PROMPTPAY' && promptpayStatus !== 'PAID') {
      setErrorMessage('กรุณาตรวจสอบสลิปและกดยืนยันการรับเงินโอนก่อนดำเนินการ');
      return;
    }

    setIsProcessing(true);

    try {
      // Dynamic import of database to ensure clean client execution
      const { db } = await import('@/lib/database');

      const result = await db.processCheckout({
        items: cart,
        customerId: customer?.id,
        customerName: customer?.name || 'ลูกค้าทั่วไป',
        sellerName,
        discountType,
        discountValue,
        discountAmount,
        paymentMethod,
        paymentStatus: 'PAID',
        receivedAmount: paymentMethod === 'CASH' ? numCashReceived : total,
        changeAmount: paymentMethod === 'CASH' ? change : 0,
      });

      if (result.success) {
        onConfirmSuccess(result.order);
      }
    } catch (err: any) {
      console.error('Checkout error:', err);
      setErrorMessage(err.message || 'เกิดข้อผิดพลาดในการบันทึกการขาย กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        padding: '16px',
      }}
    >
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'fadeIn 0.25s ease',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--glass-border)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--glass-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 600 }}>ชำระเงิน (Checkout)</h2>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              ลูกค้า: <span style={{ color: 'var(--accent-primary)' }}>{customer?.name || 'ลูกค้าทั่วไป'}</span> | ผู้ขาย: {sellerName}
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isProcessing}
            style={{ color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }}
          >
            <X size={22} />
          </button>
        </div>

        {/* Content Body */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {/* Order Summary Breakdown */}
          <div
            style={{
              background: 'rgba(0,0,0,0.25)',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '20px',
            }}
          >
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              รายการสินค้า ({cart.reduce((s, i) => s + i.quantity, 0)} ชิ้น)
            </div>
            <div style={{ maxHeight: '110px', overflowY: 'auto', marginBottom: '12px' }}>
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.88rem',
                    padding: '4px 0',
                    borderBottom: '1px dashed rgba(255,255,255,0.06)',
                  }}
                >
                  <span>
                    {item.product.name} × {item.quantity} {item.product.unit}
                  </span>
                  <span style={{ fontWeight: 500 }}>฿{(item.product.sellingPrice * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <span>ยอดรวมสินค้า (Subtotal)</span>
              <span>฿{subtotal.toLocaleString()}</span>
            </div>
            {discountAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--danger)', marginTop: '4px' }}>
                <span>ส่วนลด ({discountType === 'PERCENT' ? `${discountValue}%` : 'จำนวนเงิน'})</span>
                <span>-฿{discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.25rem',
                fontWeight: 700,
                marginTop: '10px',
                paddingTop: '8px',
                borderTop: '1px solid var(--glass-border)',
                color: 'var(--accent-primary)',
              }}
            >
              <span>ยอดชำระสุทธิ</span>
              <span>฿{total.toLocaleString()}</span>
            </div>
          </div>

          {/* Payment Method Tabs */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
            <button
              onClick={() => setPaymentMethod('CASH')}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '12px',
                border: paymentMethod === 'CASH' ? '2px solid var(--accent-primary)' : '1px solid var(--glass-border)',
                background: paymentMethod === 'CASH' ? 'rgba(0, 242, 254, 0.1)' : 'var(--bg-tertiary)',
                color: paymentMethod === 'CASH' ? 'var(--accent-primary)' : 'var(--text-primary)',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                transition: 'var(--transition)',
              }}
            >
              <Banknote size={20} /> เงินสด (Cash)
            </button>
            <button
              onClick={() => setPaymentMethod('PROMPTPAY')}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '12px',
                border: paymentMethod === 'PROMPTPAY' ? '2px solid var(--accent-primary)' : '1px solid var(--glass-border)',
                background: paymentMethod === 'PROMPTPAY' ? 'rgba(0, 242, 254, 0.1)' : 'var(--bg-tertiary)',
                color: paymentMethod === 'PROMPTPAY' ? 'var(--accent-primary)' : 'var(--text-primary)',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                transition: 'var(--transition)',
              }}
            >
              <QrCode size={20} /> PromptPay QR
            </button>
          </div>

          {/* CASH MODE */}
          {paymentMethod === 'CASH' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  จำนวนเงินที่รับ (บาท)
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="number"
                    value={cashReceived}
                    onChange={(e) => setCashReceived(e.target.value)}
                    placeholder={`ยอดที่ต้องจ่าย: ฿${total.toLocaleString()}`}
                    autoFocus
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      fontSize: '1.25rem',
                      fontWeight: 600,
                      background: 'var(--bg-tertiary)',
                      border: isCashInsufficient ? '2px solid var(--danger)' : '1px solid var(--glass-border)',
                      borderRadius: '10px',
                      color: '#fff',
                      outline: 'none',
                    }}
                  />
                  <span style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-secondary)' }}>฿</span>
                </div>

                {isCashInsufficient && (
                  <div style={{ color: 'var(--danger)', fontSize: '0.85rem', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <AlertCircle size={16} /> จำนวนเงินไม่เพียงพอ (ขาดอีก ฿{(total - numCashReceived).toLocaleString()})
                  </div>
                )}
              </div>

              {/* Quick Cash Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handleQuickCash(total)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    background: 'rgba(0, 242, 254, 0.15)',
                    border: '1px solid var(--accent-primary)',
                    color: 'var(--accent-primary)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                  }}
                >
                  พอดี (฿{total.toLocaleString()})
                </button>
                {[20, 50, 100, 500, 1000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleAddCash(val)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--glass-border)',
                      color: 'var(--text-primary)',
                      fontSize: '0.85rem',
                    }}
                  >
                    +{val}
                  </button>
                ))}
                {[100, 500, 1000].map((val) => (
                  <button
                    key={`exact-${val}`}
                    type="button"
                    onClick={() => handleQuickCash(val)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--glass-border)',
                      color: 'var(--text-secondary)',
                      fontSize: '0.85rem',
                    }}
                  >
                    ฿{val}
                  </button>
                ))}
              </div>

              {/* Change Calculation */}
              <div
                style={{
                  background: 'rgba(0, 208, 132, 0.08)',
                  border: '1px solid rgba(0, 208, 132, 0.25)',
                  borderRadius: '12px',
                  padding: '14px 18px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>เงินทอน (Change)</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--success)' }}>
                    ฿{change.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  รับ: ฿{numCashReceived.toLocaleString()} | ยอด: ฿{total.toLocaleString()}
                </div>
              </div>
            </div>
          )}

          {/* PROMPTPAY MODE */}
          {paymentMethod === 'PROMPTPAY' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <div
                style={{
                  background: '#fff',
                  padding: '16px',
                  borderRadius: '16px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div style={{ color: '#003366', fontWeight: 700, fontSize: '0.95rem', marginBottom: '8px' }}>
                  พร้อมเพย์ (PromptPay)
                </div>
                {/* QR Code Image */}
                <img
                  src={ppQrUrl}
                  alt="PromptPay QR"
                  style={{ width: '220px', height: '220px', borderRadius: '8px', objectFit: 'contain' }}
                />
                <div style={{ color: '#333', fontSize: '0.8rem', marginTop: '6px' }}>
                  เบอร์: {promptpayId} ({storeSettings?.storeName || 'มายมอสแช่แข็ง'})
                </div>
                <div style={{ color: '#003366', fontSize: '1.25rem', fontWeight: 800, marginTop: '4px' }}>
                  ฿{total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>

              {/* Real Transfer Verification Guard */}
              <div
                style={{
                  width: '100%',
                  background: 'rgba(0,0,0,0.2)',
                  borderRadius: '12px',
                  padding: '14px',
                  border: '1px solid var(--glass-border)',
                }}
              >
                <div style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>
                  สถานะการชำระเงิน (Payment Status)
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setPromptpayStatus('PENDING')}
                    style={{
                      flex: 1,
                      padding: '8px',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      background: promptpayStatus === 'PENDING' ? 'rgba(255, 184, 0, 0.2)' : 'transparent',
                      border: promptpayStatus === 'PENDING' ? '1px solid #ffb800' : '1px solid var(--glass-border)',
                      color: promptpayStatus === 'PENDING' ? '#ffb800' : 'var(--text-secondary)',
                    }}
                  >
                    ⏳ รอโอนเงิน (Pending)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPromptpayStatus('PAID')}
                    style={{
                      flex: 1,
                      padding: '8px',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      background: promptpayStatus === 'PAID' ? 'rgba(0, 208, 132, 0.2)' : 'transparent',
                      border: promptpayStatus === 'PAID' ? '1px solid var(--success)' : '1px solid var(--glass-border)',
                      color: promptpayStatus === 'PAID' ? 'var(--success)' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                    }}
                  >
                    <CheckCircle2 size={16} /> ตรวจสลิปแล้ว / ยืนยันยอด
                  </button>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                  * พนักงานต้องตรวจสอบหลักฐานการโอนเงินจริงก่อนกดยืนยันการชำระเงิน
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div
              style={{
                marginTop: '16px',
                padding: '10px 14px',
                background: 'rgba(255, 90, 95, 0.15)',
                border: '1px solid var(--danger)',
                borderRadius: '8px',
                color: 'var(--danger)',
                fontSize: '0.88rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--glass-border)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            background: 'var(--bg-primary)',
          }}
        >
          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
            disabled={isProcessing}
            style={{ padding: '10px 20px' }}
          >
            ยกเลิก
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleExecuteCheckout}
            disabled={isProcessing || (paymentMethod === 'CASH' && isCashInsufficient) || (paymentMethod === 'PROMPTPAY' && promptpayStatus !== 'PAID')}
            style={{
              padding: '10px 28px',
              minWidth: '160px',
              opacity: isProcessing || (paymentMethod === 'CASH' && isCashInsufficient) || (paymentMethod === 'PROMPTPAY' && promptpayStatus !== 'PAID') ? 0.6 : 1,
              cursor: isProcessing || (paymentMethod === 'CASH' && isCashInsufficient) || (paymentMethod === 'PROMPTPAY' && promptpayStatus !== 'PAID') ? 'not-allowed' : 'pointer',
            }}
          >
            {isProcessing ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                กำลังประมวลผล...
              </>
            ) : (
              'ยืนยันการชำระเงิน'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
