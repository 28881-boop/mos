'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export type UserRole = 'ADMIN' | 'EMPLOYEE' | 'CUSTOMER';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  pin?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isEmployee: boolean;
  isCustomer: boolean;
  canViewCostAndProfit: boolean;
  canManageStock: boolean;
  canManageSettings: boolean;
  canCheckout: boolean;
  loginAsAdmin: (pin: string) => boolean;
  loginAsEmployee: (name: string, pin: string) => boolean;
  loginAsCustomer: (customer: UserProfile) => void;
  registerCustomer: (data: { name: string; email: string; phone: string; pin: string }) => { success: boolean; message: string };
  getMembers: () => UserProfile[];
  logout: () => void;
  switchRole: (role: UserRole) => void;
}

const ADMIN_PIN = '1111';
const KEY_MEMBERS = 'mos_members_v1';
const KEY_SESSION = 'mos_current_user_v2';

function readMembers(): UserProfile[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY_MEMBERS);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function writeMembers(members: UserProfile[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY_MEMBERS, JSON.stringify(members));
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: 'CUSTOMER',
  isAuthenticated: false,
  isAdmin: false,
  isEmployee: false,
  isCustomer: false,
  canViewCostAndProfit: false,
  canManageStock: false,
  canManageSettings: false,
  canCheckout: false,
  loginAsAdmin: () => false,
  loginAsEmployee: () => false,
  loginAsCustomer: () => {},
  registerCustomer: () => ({ success: false, message: '' }),
  getMembers: () => [],
  logout: () => {},
  switchRole: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(KEY_SESSION);
        if (saved) return JSON.parse(saved);
      } catch { /* ignore */ }
    }
    return null;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (user) {
      localStorage.setItem(KEY_SESSION, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEY_SESSION);
    }
  }, [user]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles').select('*').eq('id', session.user.id).single();
        if (profile) {
          setUser({
            id: profile.id,
            name: profile.full_name || session.user.email || 'ผู้ใช้',
            email: profile.email || session.user.email || '',
            role: (profile.role as UserRole) || 'CUSTOMER',
          });
        }
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const role: UserRole = user?.role || 'CUSTOMER';
  const isAuthenticated = Boolean(user);
  const isAdmin = role === 'ADMIN';
  const isEmployee = role === 'EMPLOYEE';
  const isCustomer = role === 'CUSTOMER';
  const canViewCostAndProfit = isAdmin;
  const canManageStock = isAdmin || isEmployee;
  const canManageSettings = isAdmin;
  const canCheckout = isAuthenticated;

  const loginAsAdmin = (pin: string): boolean => {
    if (pin !== ADMIN_PIN) return false;
    setUser({ id: 'user-admin-01', name: 'ผู้จัดการมอส (Admin)', email: 'admin@mosfrozen.com', role: 'ADMIN' });
    return true;
  };

  const loginAsEmployee = (name: string, pin: string): boolean => {
    const members = readMembers();
    const found = members.find(m => m.role === 'EMPLOYEE' && m.pin === pin && m.name.toLowerCase() === name.toLowerCase().trim());
    if (found) { setUser({ ...found, pin: undefined }); return true; }
    if (pin === ADMIN_PIN && name.trim()) {
      setUser({ id: `emp-${Date.now()}`, name: name.trim(), email: '', role: 'EMPLOYEE' });
      return true;
    }
    return false;
  };

  const loginAsCustomer = (customer: UserProfile) => {
    setUser({ ...customer, pin: undefined });
  };

  const registerCustomer = (data: { name: string; email: string; phone: string; pin: string }): { success: boolean; message: string } => {
    if (!data.name.trim()) return { success: false, message: 'กรุณากรอกชื่อ' };
    if (!data.pin || data.pin.length < 4) return { success: false, message: 'PIN ต้องมี 4 หลักขึ้นไป' };
    const members = readMembers();
    if (data.phone && members.find(m => m.phone === data.phone.trim())) {
      return { success: false, message: 'เบอร์โทรนี้ถูกใช้ไปแล้ว' };
    }
    const newMember: UserProfile = {
      id: `cust_${Date.now()}`,
      name: data.name.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      role: 'CUSTOMER',
      pin: data.pin,
    };
    writeMembers([...members, newMember]);
    import('@/lib/database').then(({ db }) => {
      db.addCustomer({ name: newMember.name, phone: newMember.phone || '', email: newMember.email, address: '', notes: 'สมัครสมาชิกผ่านระบบ POS' }).catch(() => {});
    });
    setUser({ ...newMember, pin: undefined });
    return { success: true, message: 'สมัครสมาชิกสำเร็จ!' };
  };

  const getMembers = () => readMembers();
  const logout = () => setUser(null);
  const switchRole = (newRole: UserRole) => {
    if (newRole === 'ADMIN') loginAsAdmin(ADMIN_PIN);
    else if (newRole === 'EMPLOYEE') setUser({ id: 'user-emp-01', name: 'สมหญิง พนักงานขาย', email: '', role: 'EMPLOYEE' });
    else setUser({ id: 'user-cust-01', name: 'ลูกค้าทั่วไป', email: '', role: 'CUSTOMER' });
  };

  return (
    <AuthContext.Provider value={{
      user, role, isAuthenticated, isAdmin, isEmployee, isCustomer,
      canViewCostAndProfit, canManageStock, canManageSettings, canCheckout,
      loginAsAdmin, loginAsEmployee, loginAsCustomer, registerCustomer,
      getMembers, logout, switchRole,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
