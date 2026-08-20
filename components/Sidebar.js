'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Store, LayoutDashboard, Package, Snowflake } from 'lucide-react';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'หน้าขายสินค้า (POS)', icon: Store },
    { href: '/dashboard', label: 'แดชบอร์ดสรุปยอด', icon: LayoutDashboard },
    { href: '/products', label: 'จัดการสินค้า', icon: Package },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <Snowflake className={styles.logoIcon} />
        <span className={styles.logoText}>มายมอสแช่แข็ง</span>
      </div>
      <nav className={styles.nav}>
        {links.map((link) => {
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
    </aside>
  );
}
