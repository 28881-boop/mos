'use client';
import { useState, useEffect } from 'react';
import { getSales } from '@/lib/db';
import { Banknote, TrendingUp, ShoppingBag } from 'lucide-react';
import styles from './Dashboard.module.css';

export default function DashboardPage() {
  const [sales, setSales] = useState<any[]>([]);

  useEffect(() => {
    setSales(getSales());
  }, []);

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const totalProfit = sales.reduce((sum, sale) => sum + sale.profit, 0);
  const totalOrders = sales.length;

  return (
    <div className={`${styles.container} animate-fade-in`}>
      <h1 className={styles.title}>แดชบอร์ดสรุปยอด <span className="text-gradient">การขาย</span></h1>

      <div className={styles.statsGrid}>
        <div className={`glass-panel ${styles.statCard}`}>
          <div className={styles.iconWrapper}>
            <Banknote size={32} />
          </div>
          <div className={styles.statInfo}>
            <div className={styles.statLabel}>ยอดขายรวม</div>
            <div className={styles.statValue}>฿{totalRevenue.toLocaleString()}</div>
          </div>
        </div>

        <div className={`glass-panel ${styles.statCard}`}>
          <div className={`${styles.iconWrapper} ${styles.profit}`}>
            <TrendingUp size={32} />
          </div>
          <div className={styles.statInfo}>
            <div className={styles.statLabel}>กำไรรวม (หักต้นทุน)</div>
            <div className={`${styles.statValue} ${styles.profit}`}>
              ฿{totalProfit.toLocaleString()}
            </div>
          </div>
        </div>

        <div className={`glass-panel ${styles.statCard}`}>
          <div className={styles.iconWrapper}>
            <ShoppingBag size={32} />
          </div>
          <div className={styles.statInfo}>
            <div className={styles.statLabel}>จำนวนออเดอร์</div>
            <div className={styles.statValue}>{totalOrders}</div>
          </div>
        </div>
      </div>

      <div className={styles.historySection}>
        <h2 className={styles.historyTitle}>ประวัติการขายล่าสุด</h2>
        <div className={`glass-panel ${styles.tableContainer}`}>
          {sales.length === 0 ? (
            <div className={styles.emptyState}>ยังไม่มีประวัติการขาย</div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>รหัสการขาย</th>
                  <th>วันที่/เวลา</th>
                  <th>ยอดขาย</th>
                  <th>ต้นทุน</th>
                  <th>กำไร</th>
                </tr>
              </thead>
              <tbody>
                {sales.map(sale => (
                  <tr key={sale.id}>
                    <td>#{sale.id.slice(-6)}</td>
                    <td>{new Date(sale.date).toLocaleString('th-TH')}</td>
                    <td style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>
                      ฿{sale.totalAmount.toLocaleString()}
                    </td>
                    <td>฿{sale.totalCost.toLocaleString()}</td>
                    <td style={{ color: 'var(--success)', fontWeight: '600' }}>
                      +฿{sale.profit.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
