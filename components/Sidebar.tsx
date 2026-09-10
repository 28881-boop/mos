'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Store,
  LayoutDashboard,
  Package,
  Snowflake,
  Boxes,
  Receipt,
  Users,
  Settings,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, role, logout, isAdmin, isEmployee } = useAuth();

  const links = [
    { href: '/', label: 'หน้าขายสินค้า (POS)', icon: Store, show: true },
    { href: '/dashboard', label: 'แดชบอร์ดสรุปยอด', icon: LayoutDashboard, show: isAdmin || isEmployee },
    { href: '/products', label: 'จัดการสินค้า & Lot', icon: Package, show: isAdmin || isEmployee },
    { href: '/inventory', label: 'สต็อก & ความเคลื่อนไหว', icon: Boxes, show: isAdmin || isEmployee },
    { href: '/orders', label: 'ประวัติการขาย', icon: Receipt, show: true },
    { href: '/customers', label: 'ลูกค้าสมาชิก', icon: Users, show: isAdmin || isEmployee },
    { href: '/settings', label: 'ตั้งค่าระบบ', icon: Settings, show: isAdmin },
  ];

  return (
    <aside className={styles.sidebar}>
      {/* Brand Logo */}
      <Link href="/" className={styles.logo}>
        <Snowflake className={styles.logoIcon} />
        <span className={styles.logoText}>มายมอสแช่แข็ง</span>
      </Link>

      {/* Navigation */}
      <nav className={styles.nav}>
        {links
          .filter((l) => l.show)
          .map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${styles.navLink} ${isActive ? styles.active : ''}`}
              >
                <Icon className={styles.navIcon} />
                {link.label}
              </Link>
            );
          })}
      </nav>

      {/* User Profile & Logout */}
      <div className={styles.userCard}>
        <div className={styles.userInfo}>
          <div className={styles.userName}>{user?.name || 'ผู้ใช้ทั่วไป'}</div>
          <div>
            <span
              className={`${styles.roleBadge} ${
                role === 'ADMIN'
                  ? styles.roleAdmin
                  : role === 'EMPLOYEE'
                  ? styles.roleEmployee
                  : styles.roleCustomer
              }`}
            >
              {role === 'ADMIN' ? 'แอดมิน' : role === 'EMPLOYEE' ? 'พนักงาน' : 'สมาชิก'}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            style={{
              marginTop: '12px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '8px 0',
              borderRadius: '8px',
              background: 'rgba(255, 90, 95, 0.1)',
              border: '1px solid rgba(255, 90, 95, 0.25)',
              color: '#ff5a5f',
              fontSize: '0.82rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255, 90, 95, 0.2)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255, 90, 95, 0.1)'; }}
          >
            <LogOut size={14} /> ออกจากระบบ
          </button>
        </div>
      </div>
    </aside>
  );
}
