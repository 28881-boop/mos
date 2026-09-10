'use client';

import React, { useState, useEffect } from 'react';
import {
  Store,
  Database,
  ShieldCheck,
  Save,
  Copy,
  Check,
  FileCode,
} from 'lucide-react';
import { db, StoreSettings } from '@/lib/database';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export default function SettingsPage() {
  const { role, switchRole } = useAuth();
  const { success, error } = useToast();

  const [settings, setSettings] = useState<StoreSettings>({
    storeName: 'มายมอสแช่แข็ง',
    phone: '089-123-4567',
    address: '123/45 ถนนสุขุมวิท เขตวัฒนา กรุงเทพฯ 10110',
    promptpay: '0891234567',
    currency: '฿',
    receiptFooter: 'ขอบคุณที่อุดหนุน มายมอสแช่แข็ง ขอให้เจริญอาหารครับ!',
    theme: 'dark',
  });

  const [copiedSql, setCopiedSql] = useState(false);
  const isCloudConnected = isSupabaseConfigured();

  useEffect(() => {
    let isMounted = true;
    db.getSettings()
      .then((data) => {
        if (isMounted && data) setSettings(data);
      })
      .catch((err) => console.error(err));
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await db.updateSettings(settings);
      success('บันทึกการตั้งค่าร้านค้าเรียบร้อยแล้ว');
    } catch (err) {
      error('เกิดข้อผิดพลาดในการบันทึกการตั้งค่า');
    }
  };

  const schemaSqlContent = `-- มายมอสแช่แข็ง: Run this script in Supabase SQL Editor
-- (Includes 11 tables, FEFO batches, atomic process_pos_checkout function, and RLS)
-- Full schema is stored at supabase/schema.sql in this project root.`;

  const copySql = () => {
    navigator.clipboard.writeText(schemaSqlContent);
    setCopiedSql(true);
    success('คัดลอกข้อมูล SQL Schema เรียบร้อย');
    setTimeout(() => setCopiedSql(false), 3000);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '900px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>
          ตั้งค่าระบบ <span className="text-gradient">& ข้อมูลร้านค้า</span>
        </h1>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          จัดการข้อมูลร้าน "มายมอสแช่แข็ง", บัญชีพร้อมเพย์, ฐานข้อมูล Supabase และการจัดการสิทธิ์
        </div>
      </div>

      {/* 1. Store Profile Form */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <Store size={22} color="var(--accent-primary)" />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>ข้อมูลร้านค้าและใบเสร็จ</h2>
        </div>

        <form onSubmit={handleSave} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              ชื่อร้านค้า *
            </label>
            <input
              type="text"
              value={settings.storeName}
              onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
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

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              เบอร์โทรศัพท์ร้าน
            </label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--glass-border)',
                color: '#fff',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              เลขพร้อมเพย์ (PromptPay ID / เบอร์โทร) *
            </label>
            <input
              type="text"
              value={settings.promptpay}
              onChange={(e) => setSettings({ ...settings, promptpay: e.target.value })}
              placeholder="08XXXXXXXX หรือ เลขประจำตัวผู้เสียภาษี"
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

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              สัญลักษณ์สกุลเงิน
            </label>
            <input
              type="text"
              value={settings.currency}
              onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--glass-border)',
                color: '#fff',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              ที่อยู่ร้านค้า (แสดงบนใบเสร็จ 80mm)
            </label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--glass-border)',
                color: '#fff',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              ข้อความท้ายใบเสร็จ (Receipt Footer)
            </label>
            <input
              type="text"
              value={settings.receiptFooter}
              onChange={(e) => setSettings({ ...settings, receiptFooter: e.target.value })}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--glass-border)',
                color: '#fff',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button type="submit" className="btn-primary" style={{ padding: '10px 24px' }}>
              <Save size={18} /> บันทึกการตั้งค่า
            </button>
          </div>
        </form>
      </div>

      {/* 2. Database Connection & Supabase Hub */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Database size={22} color="var(--accent-primary)" />
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>สถานะการเชื่อมต่อฐานข้อมูล (Database Hub)</h2>
          </div>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '999px',
              fontSize: '0.82rem',
              fontWeight: 700,
              background: isCloudConnected ? 'rgba(0, 208, 132, 0.15)' : 'rgba(0, 242, 254, 0.15)',
              color: isCloudConnected ? 'var(--success)' : 'var(--accent-primary)',
              border: `1px solid ${isCloudConnected ? 'rgba(0, 208, 132, 0.3)' : 'rgba(0, 242, 254, 0.3)'}`,
            }}
          >
            {isCloudConnected ? '🟢 เชื่อมต่อ Supabase Cloud แล้ว' : '⚡ Local Relational Engine (พร้อมเชื่อมต่อ Supabase)'}
          </span>
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
          ระบบถูกออกแบบด้วยสถาปัตยกรรม <strong>Dual-Driver Database</strong>: 
          ข้อมูลสินค้า, สต็อก, คำสั่งซื้อ และประวัติการเคลื่อนไหวสต็อกถูกบันทึกจริง ไม่สูญหายเมื่อรีเฟรชหน้าเว็บ 
          และสามารถเชื่อมต่อเข้ากับคลาวด์ Supabase ได้ทันทีเพียงใส่คีย์ใน <code>.env.local</code>
        </p>

        <div
          style={{
            background: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '10px',
            padding: '16px',
            border: '1px solid var(--glass-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileCode size={18} color="var(--accent-primary)" /> สคริปต์ฐานข้อมูล Supabase (11 ตาราง + FEFO + Atomic Checkout)
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              ไฟล์ <code>supabase/schema.sql</code> พร้อมสำหรับนำไปรันบน Supabase SQL Editor
            </div>
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={copySql}
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            {copiedSql ? <Check size={16} color="var(--success)" /> : <Copy size={16} />}
            {copiedSql ? 'คัดลอกแล้ว' : 'คัดลอก Schema SQL'}
          </button>
        </div>
      </div>

      {/* 3. User & RBAC Testing Simulator */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <ShieldCheck size={22} color="var(--accent-primary)" />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>การจัดการสิทธิ์การใช้งาน (RBAC Simulator)</h2>
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
          คุณสามารถสลับบทบาทเพื่อทดสอบสิทธิ์การใช้งานได้ทันที:
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
          {/* Admin */}
          <div
            onClick={() => switchRole('ADMIN')}
            style={{
              padding: '16px',
              borderRadius: '12px',
              border: role === 'ADMIN' ? '2px solid var(--accent-primary)' : '1px solid var(--glass-border)',
              background: role === 'ADMIN' ? 'rgba(0, 242, 254, 0.1)' : 'rgba(0, 0, 0, 0.2)',
              cursor: 'pointer',
              transition: 'var(--transition)',
            }}
          >
            <div style={{ fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '4px' }}>
              🛡️ ผู้ดูแลระบบ (ADMIN)
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              เข้าถึงได้ทุกหน้า, เห็นราคาทุน (Cost) และกำไรสุทธิ (Profit), แก้ไขสต็อกและราคาได้
            </div>
          </div>

          {/* Employee */}
          <div
            onClick={() => switchRole('EMPLOYEE')}
            style={{
              padding: '16px',
              borderRadius: '12px',
              border: role === 'EMPLOYEE' ? '2px solid var(--success)' : '1px solid var(--glass-border)',
              background: role === 'EMPLOYEE' ? 'rgba(0, 208, 132, 0.1)' : 'rgba(0, 0, 0, 0.2)',
              cursor: 'pointer',
              transition: 'var(--transition)',
            }}
          >
            <div style={{ fontWeight: 700, color: 'var(--success)', marginBottom: '4px' }}>
              💼 พนักงานขาย (EMPLOYEE)
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              ใช้งานหน้าขาย POS, บันทึกออเดอร์, <strong>ซ่อนราคาทุนและกำไรโดยเด็ดขาด</strong>
            </div>
          </div>

          {/* Customer */}
          <div
            onClick={() => switchRole('CUSTOMER')}
            style={{
              padding: '16px',
              borderRadius: '12px',
              border: role === 'CUSTOMER' ? '2px solid #ffb800' : '1px solid var(--glass-border)',
              background: role === 'CUSTOMER' ? 'rgba(255, 184, 0, 0.1)' : 'rgba(0, 0, 0, 0.2)',
              cursor: 'pointer',
              transition: 'var(--transition)',
            }}
          >
            <div style={{ fontWeight: 700, color: '#ffb800', marginBottom: '4px' }}>
              👤 สมาชิกลูกค้า (CUSTOMER)
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              ดูสินค้า, สั่งซื้อสินค้า ห้ามแก้สต็อก ห้ามเปลี่ยนราคา และไม่เห็นต้นทุน/กำไร
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
