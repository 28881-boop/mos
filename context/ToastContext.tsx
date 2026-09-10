'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
}

const ToastContext = createContext<ToastContextType>({
  showToast: () => {},
  success: () => {},
  error: () => {},
  warning: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, [removeToast]);

  const success = useCallback((msg: string) => showToast(msg, 'success'), [showToast]);
  const error = useCallback((msg: string) => showToast(msg, 'error'), [showToast]);
  const warning = useCallback((msg: string) => showToast(msg, 'warning'), [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, success, error, warning }}>
      {children}
      {/* Toasts Container */}
      <div
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          maxWidth: '380px',
          pointerEvents: 'none',
        }}
      >
        {toasts.map((toast) => {
          const bg = 'rgba(19, 27, 47, 0.95)';
          let border = 'rgba(0, 242, 254, 0.3)';
          let iconColor = '#00f2fe';

          if (toast.type === 'success') {
            border = 'rgba(0, 208, 132, 0.4)';
            iconColor = '#00d084';
          } else if (toast.type === 'error') {
            border = 'rgba(255, 90, 95, 0.4)';
            iconColor = '#ff5a5f';
          } else if (toast.type === 'warning') {
            border = 'rgba(255, 184, 0, 0.4)';
            iconColor = '#ffb800';
          }

          return (
            <div
              key={toast.id}
              style={{
                background: bg,
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: `1px solid ${border}`,
                boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
                color: '#fff',
                padding: '12px 16px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontSize: '0.92rem',
                pointerEvents: 'auto',
                animation: 'fadeIn 0.3s ease forwards',
              }}
            >
              {toast.type === 'success' && <CheckCircle2 size={20} color={iconColor} style={{ flexShrink: 0 }} />}
              {toast.type === 'error' && <AlertCircle size={20} color={iconColor} style={{ flexShrink: 0 }} />}
              {toast.type === 'warning' && <AlertCircle size={20} color={iconColor} style={{ flexShrink: 0 }} />}
              {toast.type === 'info' && <Info size={20} color={iconColor} style={{ flexShrink: 0 }} />}
              <span style={{ flex: 1 }}>{toast.message}</span>
              <button
                onClick={() => removeToast(toast.id)}
                style={{
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                }}
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
