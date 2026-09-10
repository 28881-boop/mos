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
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, role, switchRole, isAdmin, isEmployee } = useAuth();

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

      {/* User Profile & Role Switcher */}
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
              {role === 'ADMIN' ? '🛡️ Admin' : role === 'EMPLOYEE' ? '💼 พนักงาน' : '👤 ลูกค้า'}
            </span>
          </div>

          {/* Quick Role Switcher */}
          <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
            ทดสอบสลับสิทธิ์:
          </div>
          <div className={styles.switcherGroup}>
            <button
              type="button"
              className={`${styles.switchBtn} ${role === 'ADMIN' ? styles.activeBtn : ''}`}
              onClick={() => switchRole('ADMIN')}
              title="สิทธิ์ผู้ดูแลระบบ: เห็นทุกอย่างรวมถึงต้นทุนและกำไร"
            >
              Admin
            </button>
            <button
              type="button"
              className={`${styles.switchBtn} ${role === 'EMPLOYEE' ? styles.activeBtn : ''}`}
              onClick={() => switchRole('EMPLOYEE')}
              title="สิทธิ์พนักงาน: ขาย POS ได้ แต่ไม่เห็นต้นทุนและกำไร"
            >
              Staff
            </button>
            <button
              type="button"
              className={`${styles.switchBtn} ${role === 'CUSTOMER' ? styles.activeBtn : ''}`}
              onClick={() => switchRole('CUSTOMER')}
              title="สิทธิ์ลูกค้า: ดูสินค้าและสั่งซื้อ ห้ามแก้สต็อก"
            >
              Cust
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
