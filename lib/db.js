'use client';
import { initialProducts } from './mockData';

// Helper function to get data from localStorage or initialize it
const getStorage = (key, initialData) => {
  if (typeof window === 'undefined') return initialData;
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(initialData));
    return initialData;
  }
  return JSON.parse(data);
};

const setStorage = (key, data) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

export const getProducts = () => {
  return getStorage('mos_products', initialProducts);
};

export const saveProducts = (products) => {
  setStorage('mos_products', products);
};

export const getSales = () => {
  return getStorage('mos_sales', []);
};

export const saveSales = (sales) => {
  setStorage('mos_sales', sales);
};

export const addSale = (saleItems, totalAmount, totalCost) => {
  const sales = getSales();
  const profit = totalAmount - totalCost;
  const newSale = {
    id: Date.now().toString(),
    items: saleItems,
    totalAmount,
    totalCost,
    profit,
    date: new Date().toISOString()
  };
  
  // Deduct stock
  const products = getProducts();
  const updatedProducts = products.map(p => {
    const soldItem = saleItems.find(item => item.id === p.id);
    if (soldItem) {
      return { ...p, stock: Math.max(0, p.stock - soldItem.quantity) };
    }
    return p;
  });
  
  saveProducts(updatedProducts);
  saveSales([newSale, ...sales]);
  return newSale;
};

export const addProduct = (product) => {
  const products = getProducts();
  const newProduct = {
    ...product,
    id: Date.now().toString()
  };
  saveProducts([...products, newProduct]);
  return newProduct;
};

export const deleteProduct = (id) => {
  const products = getProducts();
  saveProducts(products.filter(p => p.id !== id));
};
