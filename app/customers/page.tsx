'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { db, Customer } from '@/lib/database';
import { useToast } from '@/context/ToastContext';

export default function CustomersPage() {
  const { success, warning, error } = useToast();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  });

  const loadCustomers = async () => {
    try {
      const data = await db.getCustomers();
      setCustomers(data);
    } catch (err) {
      console.error('Failed to load customers:', err);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const q = searchTerm.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q))
      );
    });
  }, [customers, searchTerm]);

  const handleOpenAdd = () => {
    setForm({ name: '', phone: '', email: '', address: '', notes: '' });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) {
      warning('กรุณากรอกชื่อลูกค้า');
      return;
    }

    try {
      await db.addCustomer(form);
      success(`เพิ่มสมาชิกลูกค้า "${form.name}" สำเร็จ`);
      setIsModalOpen(false);
      loadCustomers();
    } catch (err) {
      error('เกิดข้อผิดพลาดในการบันทึกข้อมูลลูกค้า');
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>
            ลูกค้าสมาชิก <span className="text-gradient">(Customers)</span>
          </h1>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            จัดการข้อมูลลูกค้าสมาชิก, เบอร์โทร, ประวัติยอดซื้อสะสม และที่อยู่จัดส่ง
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
              borderRadius: '999px',
              padding: '8px 16px',
              width: '260px',
            }}
          >
            <Search size={18} color="var(--text-secondary)" />
            <input
              type="text"
              placeholder="ค้นหาชื่อ, เบอร์โทร..."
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

          <button type="button" className="btn-primary" onClick={handleOpenAdd}>
            <Plus size={18} /> เพิ่มลูกค้าใหม่
          </button>
        </div>
      </div>

      {/* Customers Table */}
      <div className="glass-panel" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '14px 16px', textAlign: 'left' }}>ชื่อลูกค้า</th>
              <th style={{ padding: '14px 16px', textAlign: 'left' }}>เบอร์โทรศัพท์</th>
              <th style={{ padding: '14px 16px', textAlign: 'left' }}>อีเมล</th>
              <th style={{ padding: '14px 16px', textAlign: 'left' }}>ที่อยู่</th>
              <th style={{ padding: '14px 16px', textAlign: 'right' }}>จำนวนออเดอร์</th>
              <th style={{ padding: '14px 16px', textAlign: 'right' }}>ยอดซื้อสะสม</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((cust) => (
              <tr key={cust.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', fontSize: '0.9rem' }}>
                <td style={{ padding: '14px 16px', fontWeight: 600 }}>{cust.name}</td>
                <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{cust.phone || '-'}</td>
                <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{cust.email || '-'}</td>
                <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{cust.address || '-'}</td>
                <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 600 }}>
                  {cust.ordersCount} บิล
                </td>
                <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 700, color: 'var(--accent-primary)' }}>
                  ฿{cust.totalSpent.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredCustomers.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '50px 20px' }}>
            ไม่พบรายชื่อลูกค้า
          </div>
        )}
      </div>

      {/* Add Customer Modal */}
      {isModalOpen && (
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
              maxWidth: '480px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--glass-border)',
              borderRadius: '16px',
              padding: '24px',
              animation: 'fadeIn 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>เพิ่มข้อมูลลูกค้าสมาชิก</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  ชื่อลูกค้า *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="เช่น คุณกานต์ พิริยะกุล"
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
                  เบอร์โทรศัพท์
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="08X-XXX-XXXX"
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
                  อีเมล
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="customer@email.com"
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
                  ที่อยู่จัดส่ง
                </label>
                <textarea
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="ที่อยู่จัดส่งสินค้าแช่แข็ง"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: 'var(--bg-tertiary)',
                    border: '1px solid var(--glass-border)',
                    color: '#fff',
                    outline: 'none',
                    resize: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  ยกเลิก
                </button>
                <button type="submit" className="btn-primary">
                  บันทึกข้อมูลลูกค้า
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
