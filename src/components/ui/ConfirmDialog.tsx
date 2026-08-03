import Modal from './Modal';
import { FiAlertTriangle } from 'react-icons/fi';

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message: string;
  confirmLabel?: string;
  isLoading?: boolean;
}

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Delete',
  isLoading = false,
}: Props) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex gap-3 mb-6">
        <div className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'rgba(227,28,61,0.12)' }}>
          <FiAlertTriangle className="text-red-400" size={16} />
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{message}</p>
      </div>
      <div className="flex gap-3 justify-end">
        <button onClick={onClose} className="btn-glow btn-ghost" disabled={isLoading}>
          إلغاء
        </button>
        <button onClick={onConfirm} className="btn-glow btn-danger" disabled={isLoading}>
          {isLoading ? 'جاري الحذف…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
