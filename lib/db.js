'use client';
import { db } from './database';

export const getProducts = () => {
  // Sync fallback for backward compatibility
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('mos_pos_products_v2');
    if (saved) return JSON.parse(saved);
  }
  return [];
};

export const saveProducts = (products) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('mos_pos_products_v2', JSON.stringify(products));
  }
};

export const getSales = () => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('mos_pos_orders_v2');
    if (saved) return JSON.parse(saved);
  }
  return [];
};

export const saveSales = (sales) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('mos_pos_orders_v2', JSON.stringify(sales));
  }
};

export const addSale = async (saleItems) => {
  return db.processCheckout({
    items: saleItems.map(item => ({ product: item, quantity: item.quantity })),
    discountType: 'NONE',
    discountValue: 0,
    discountAmount: 0,
    paymentMethod: 'CASH',
  });
};

export const addProduct = async (product) => {
  return db.addProduct(product);
};

export const deleteProduct = async (id) => {
  return db.deleteProduct(id);
};
