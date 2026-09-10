'use client';

import React, { useState, useEffect } from 'react';
import {
  Banknote,
  TrendingUp,
  ShoppingBag,
  PackageX,
  Clock,
  Award,
  ArrowUpRight,
  Receipt,
} from 'lucide-react';
import { db, Order, Product } from '@/lib/database';
import { useAuth } from '@/context/AuthContext';
import styles from './Dashboard.module.css';

type DateFilterType = 'today' | '7days' | '30days' | 'month';

export default function DashboardPage() {
  const { canViewCostAndProfit } = useAuth();
  const [dateFilter, setDateFilter] = useState<DateFilterType>('7days');

  const [metrics, setMetrics] = useState<{
    totalRevenue: number;
    totalCost: number;
    totalProfit: number;
    totalOrders: number;
    avgTicket: number;
    chartData: { date: string; sales: number; profit: number; orders: number }[];
    topSelling: { name: string; quantity: number; revenue: number; image: string }[];
    lowStockProducts: Product[];
    nearExpiryProducts: Product[];
    recentOrders: Order[];
  }>({
    totalRevenue: 0,
    totalCost: 0,
    totalProfit: 0,
    totalOrders: 0,
    avgTicket: 0,
    chartData: [],
    topSelling: [],
    lowStockProducts: [],
    nearExpiryProducts: [],
    recentOrders: [],
  });

  const [chartView, setChartView] = useState<'sales' | 'profit'>('sales');

  const loadMetrics = async () => {
    try {
      const data = await db.getDashboardMetrics(dateFilter);
      setMetrics(data);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, [dateFilter]);

  // Max value for chart scaling
  const maxChartVal = Math.max(
    ...metrics.chartData.map((d) => (chartView === 'profit' ? d.profit : d.sales)),
    100
  );

  return (
    <div className={`${styles.container} animate-fade-in`}>
      {/* Header & Date Filter Bar */}
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>
            แดชบอร์ดสรุปยอด <span className="text-gradient">การขาย & กำไร</span>
          </h1>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            สรุปข้อมูลคำสั่งซื้อ, สินค้าแช่แข็งขายดี, สินค้าใกล้หมด และวันหมดอายุ
          </div>
        </div>

        {/* Date Filter Tabs */}
        <div className={styles.filterBar}>
          <button
            type="button"
            className={`${styles.filterBtn} ${dateFilter === 'today' ? styles.activeFilter : ''}`}
            onClick={() => setDateFilter('today')}
          >
            วันนี้
          </button>
          <button
            type="button"
            className={`${styles.filterBtn} ${dateFilter === '7days' ? styles.activeFilter : ''}`}
            onClick={() => setDateFilter('7days')}
          >
            7 วันล่าสุด
          </button>
          <button
            type="button"
            className={`${styles.filterBtn} ${dateFilter === '30days' ? styles.activeFilter : ''}`}
            onClick={() => setDateFilter('30days')}
          >
            30 วันล่าสุด
          </button>
          <button
            type="button"
            className={`${styles.filterBtn} ${dateFilter === 'month' ? styles.activeFilter : ''}`}
            onClick={() => setDateFilter('month')}
          >
            เดือนนี้
          </button>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className={styles.statsGrid}>
        {/* Total Sales */}
        <div className={`glass-panel ${styles.statCard}`}>
          <div className={styles.iconWrapper}>
            <Banknote size={28} />
          </div>
          <div className={styles.statInfo}>
            <div className={styles.statLabel}>ยอดขายรวม</div>
            <div className={styles.statValue}>฿{metrics.totalRevenue.toLocaleString()}</div>
          </div>
        </div>

        {/* Orders Count */}
        <div className={`glass-panel ${styles.statCard}`}>
          <div className={`${styles.iconWrapper} ${styles.orders}`}>
            <ShoppingBag size={28} />
          </div>
          <div className={styles.statInfo}>
            <div className={styles.statLabel}>จำนวนออเดอร์</div>
            <div className={styles.statValue}>{metrics.totalOrders} <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--text-secondary)' }}>บิล</span></div>
          </div>
        </div>

        {/* Total Profit (Admin Only) */}
        {canViewCostAndProfit && (
          <div className={`glass-panel ${styles.statCard}`}>
            <div className={`${styles.iconWrapper} ${styles.profit}`}>
              <TrendingUp size={28} />
            </div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>กำไรสุทธิ (หักต้นทุน)</div>
              <div className={`${styles.statValue} ${styles.profit}`}>
                ฿{metrics.totalProfit.toLocaleString()}
              </div>
            </div>
          </div>
        )}

        {/* Total Cost (Admin Only) */}
        {canViewCostAndProfit && (
          <div className={`glass-panel ${styles.statCard}`}>
            <div className={`${styles.iconWrapper} ${styles.cost}`}>
              <Receipt size={28} />
            </div>
            <div className={styles.statInfo}>
              <div className={styles.statLabel}>ต้นทุนสินค้ารวม</div>
              <div className={`${styles.statValue} ${styles.cost}`}>
                ฿{metrics.totalCost.toLocaleString()}
              </div>
            </div>
          </div>
        )}

        {/* Avg Ticket Value */}
        <div className={`glass-panel ${styles.statCard}`}>
          <div className={styles.iconWrapper}>
            <ArrowUpRight size={28} />
          </div>
          <div className={styles.statInfo}>
            <div className={styles.statLabel}>ยอดเฉลี่ยต่อบิล</div>
            <div className={styles.statValue}>฿{Math.round(metrics.avgTicket).toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Charts & Top Sellers Layout */}
      <div className={styles.dashboardGrid}>
        {/* Sales / Profit Chart */}
        <div className={`glass-panel ${styles.chartCard}`}>
          <div className={styles.chartHeader}>
            <div>
              <div className={styles.chartTitle}>แนวโน้มรายได้ (Sales Trend)</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                เปรียบเทียบยอดขาย 7 วันล่าสุด
              </div>
            </div>

            {canViewCostAndProfit && (
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className={`${styles.filterBtn} ${chartView === 'sales' ? styles.activeFilter : ''}`}
                  onClick={() => setChartView('sales')}
                  style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                >
                  ยอดขาย
                </button>
                <button
                  type="button"
                  className={`${styles.filterBtn} ${chartView === 'profit' ? styles.activeFilter : ''}`}
                  onClick={() => setChartView('profit')}
                  style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                >
                  กำไร
                </button>
              </div>
            )}
          </div>

          {/* Bar Chart Container */}
          <div className={styles.chartContainer}>
            {metrics.chartData.map((d) => {
              const val = chartView === 'profit' ? d.profit : d.sales;
              const heightPercent = maxChartVal > 0 ? (val / maxChartVal) * 85 : 5;

              return (
                <div key={d.date} className={styles.chartBarGroup}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: chartView === 'profit' ? 'var(--success)' : 'var(--accent-primary)' }}>
                    {val > 0 ? `฿${val > 999 ? `${(val / 1000).toFixed(1)}k` : val}` : ''}
                  </div>
                  <div
                    className={`${styles.chartBar} ${chartView === 'profit' ? styles.profitBar : ''}`}
                    style={{ height: `${Math.max(6, heightPercent)}%` }}
                    title={`${d.date}: ฿${val.toLocaleString()}`}
                  />
                  <div className={styles.chartLabel}>{d.date}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top 5 Best Sellers */}
        <div className={`glass-panel ${styles.sideWidget}`}>
          <div className={styles.widgetTitle}>
            <Award size={20} color="var(--accent-primary)" />
            <span>5 อันดับสินค้าขายดี</span>
          </div>

          <div className={styles.sellerList}>
            {metrics.topSelling.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '30px 0' }}>
                ยังไม่มีข้อมูลการขายในช่วงนี้
              </div>
            ) : (
              metrics.topSelling.map((item, idx) => (
                <div key={item.name} className={styles.sellerItem}>
                  <div style={{ fontWeight: 700, width: '18px', color: idx === 0 ? '#ffb800' : 'var(--text-secondary)' }}>
                    #{idx + 1}
                  </div>
                  {item.image && (
                    <img src={item.image} alt={item.name} className={styles.sellerImage} />
                  )}
                  <div className={styles.sellerInfo}>
                    <div className={styles.sellerName} title={item.name}>
                      {item.name}
                    </div>
                    <div className={styles.sellerQty}>ขายแล้ว {item.quantity} ชิ้น</div>
                  </div>
                  <div className={styles.sellerRevenue}>฿{item.revenue.toLocaleString()}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Alerts Section: Low Stock & Near Expiry */}
      <div className={styles.alertsGrid}>
        {/* Low Stock Alert */}
        <div className={`glass-panel ${styles.alertCard}`}>
          <div className={styles.widgetTitle} style={{ color: '#ffb800' }}>
            <PackageX size={20} />
            <span>สินค้าใกล้หมด & สินค้าหมด ({metrics.lowStockProducts.length})</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
            {metrics.lowStockProducts.length === 0 ? (
              <div style={{ color: 'var(--success)', fontSize: '0.9rem', padding: '12px 0' }}>
                ✅ สต็อกสินค้าทุกรายการเพียงพอ
              </div>
            ) : (
              metrics.lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    background: 'rgba(0,0,0,0.2)',
                    borderRadius: '8px',
                    fontSize: '0.88rem',
                  }}
                >
                  <span style={{ fontWeight: 500 }}>{p.name}</span>
                  <span
                    style={{
                      color: p.stock === 0 ? 'var(--danger)' : '#ffb800',
                      fontWeight: 700,
                    }}
                  >
                    {p.stock === 0 ? 'สินค้าหมด' : `เหลือ ${p.stock} ${p.unit} (ขั้นต่ำ ${p.minimumStock})`}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Expiration Alerts */}
        <div className={`glass-panel ${styles.alertCard}`}>
          <div className={styles.widgetTitle} style={{ color: '#f97316' }}>
            <Clock size={20} />
            <span>สินค้าใกล้หมดอายุ & หมดอายุ ({metrics.nearExpiryProducts.length})</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
            {metrics.nearExpiryProducts.length === 0 ? (
              <div style={{ color: 'var(--success)', fontSize: '0.9rem', padding: '12px 0' }}>
                ✅ ไม่มีสินค้าหมดอายุหรือใกล้หมดอายุ
              </div>
            ) : (
              metrics.nearExpiryProducts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    background: 'rgba(0,0,0,0.2)',
                    borderRadius: '8px',
                    fontSize: '0.88rem',
                  }}
                >
                  <span style={{ fontWeight: 500 }}>{p.name}</span>
                  <span
                    style={{
                      color: p.expiryStatus === 'expired' ? 'var(--danger)' : '#ffb800',
                      fontWeight: 700,
                    }}
                  >
                    {p.expiryStatus === 'expired' ? 'หมดอายุแล้ว (ห้ามขาย)' : `หมดอายุ ${p.expDate}`}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className={styles.historySection}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '14px' }}>
          รายการขายล่าสุด (Recent Orders)
        </h2>

        <div className={`glass-panel ${styles.tableContainer}`}>
          {metrics.recentOrders.length === 0 ? (
            <div className={styles.emptyState}>ยังไม่มีประวัติการขาย</div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>เลขที่บิล</th>
                  <th>วันที่ / เวลา</th>
                  <th>ลูกค้า</th>
                  <th>ช่องทาง</th>
                  <th>ยอดขายสุทธิ</th>
                  {canViewCostAndProfit && <th>ต้นทุน</th>}
                  {canViewCostAndProfit && <th>กำไร</th>}
                </tr>
              </thead>
              <tbody>
                {metrics.recentOrders.map((sale) => (
                  <tr key={sale.id}>
                    <td style={{ fontWeight: 600, color: 'var(--accent-secondary)' }}>
                      {sale.orderNumber}
                    </td>
                    <td>
                      {new Date(sale.createdAt).toLocaleDateString('th-TH')}{' '}
                      {new Date(sale.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td>{sale.customerName || 'ลูกค้าทั่วไป'}</td>
                    <td>
                      <span
                        style={{
                          fontSize: '0.78rem',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          background: sale.paymentMethod === 'CASH' ? 'rgba(0, 242, 254, 0.1)' : 'rgba(0, 208, 132, 0.1)',
                          color: sale.paymentMethod === 'CASH' ? 'var(--accent-primary)' : 'var(--success)',
                        }}
                      >
                        {sale.paymentMethod === 'CASH' ? 'เงินสด' : 'PromptPay'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                      ฿{sale.total.toLocaleString()}
                    </td>
                    {canViewCostAndProfit && <td>฿{sale.totalCost.toLocaleString()}</td>}
                    {canViewCostAndProfit && (
                      <td style={{ color: 'var(--success)', fontWeight: 600 }}>
                        +฿{sale.totalProfit.toLocaleString()}
                      </td>
                    )}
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
