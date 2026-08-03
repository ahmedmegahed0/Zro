// Toast context + hook
import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismiss = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const icons: Record<ToastType, ReactNode> = {
    success: <FiCheckCircle className="text-green-400" size={16} />,
    error: <FiAlertCircle className="text-red-400" size={16} />,
    info: <FiInfo className="text-blue-400" size={16} />,
  };

  const borderColors: Record<ToastType, string> = {
    success: '#22c55e',
    error: '#e31c3d',
    info: '#0070f3',
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 100, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              style={{
                background: 'rgba(10,10,20,0.95)',
                border: '1px solid var(--border-card)',
                borderLeft: `4px solid ${borderColors[toast.type]}`,
                borderRadius: '10px',
                padding: '0.875rem 1rem',
                minWidth: '260px',
                maxWidth: '380px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.625rem',
                backdropFilter: 'blur(12px)',
              }}
            >
              {icons[toast.type]}
              <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)', flex: 1 }}>{toast.message}</span>
              <button onClick={() => dismiss(toast.id)} style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}>
                <FiX size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
