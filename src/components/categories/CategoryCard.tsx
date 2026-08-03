import { motion } from 'framer-motion';
import { Category } from '@/types/category';
import { FiChevronRight, FiEdit2, FiTrash2 } from 'react-icons/fi';

// Category icon mapping by name keywords
function getCategoryIcon(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('drink') || lower.includes('beverage')) return '🥤';
  if (lower.includes('food') || lower.includes('meal') || lower.includes('snack')) return '🍔';
  if (lower.includes('pizza')) return '🍕';
  if (lower.includes('sandwich') || lower.includes('sub')) return '🥪';
  if (lower.includes('dessert') || lower.includes('sweet') || lower.includes('ice')) return '🍦';
  if (lower.includes('coffee') || lower.includes('hot')) return '☕';
  if (lower.includes('chicken') || lower.includes('wings')) return '🍗';
  if (lower.includes('burger')) return '🍔';
  return '🎮';
}

interface Props {
  category: Category;
  isSelected: boolean;
  onClick: () => void;
  // Admin-only props — when provided, admin action buttons are shown
  onEdit?: (e: React.MouseEvent) => void;
  onDelete?: (e: React.MouseEvent) => void;
}

export default function CategoryCard({ category, isSelected, onClick, onEdit, onDelete }: Props) {
  const isAdmin = !!(onEdit && onDelete);

  return (
    <motion.div
      style={{ position: 'relative' }}
      whileHover="hovered"
      initial="rest"
      animate="rest"
    >
      {/* Admin action buttons — appear on hover when admin */}
      {isAdmin && (
        <motion.div
          variants={{
            rest: { opacity: 0, y: -4, pointerEvents: 'none' as const },
            hovered: { opacity: 1, y: 0, pointerEvents: 'auto' as const },
          }}
          transition={{ duration: 0.18 }}
          style={{
            position: 'absolute',
            top: '-10px',
            right: '-6px',
            zIndex: 10,
            display: 'flex',
            gap: '4px',
          }}
        >
          <button
            onClick={onEdit}
            title="Edit category"
            style={{
              width: '26px', height: '26px', borderRadius: '6px',
              border: '1px solid var(--border-accent)',
              background: 'rgba(0,112,243,0.85)',
              backdropFilter: 'blur(8px)',
              color: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
            }}
          >
            <FiEdit2 size={11} />
          </button>
          <button
            onClick={onDelete}
            title="Delete category"
            style={{
              width: '26px', height: '26px', borderRadius: '6px',
              border: '1px solid rgba(227,28,61,0.5)',
              background: 'rgba(227,28,61,0.85)',
              backdropFilter: 'blur(8px)',
              color: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
            }}
          >
            <FiTrash2 size={11} />
          </button>
        </motion.div>
      )}

      {/* Card button */}
      <motion.button
        onClick={onClick}
        whileHover={{ y: -8, scale: 1.02 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className={`w-full flex flex-col items-center gap-3 text-center px-4 py-8 rounded-2xl transition-all duration-300 relative overflow-hidden ${isSelected ? 'border-[var(--accent-blue)] bg-[rgba(0,112,243,0.15)] shadow-[0_0_30px_rgba(0,112,243,0.3)]' : 'glass-panel hover:bg-[rgba(20,20,35,0.7)]'}`}
        style={{
          border: `1px solid ${isSelected ? 'var(--accent-blue)' : 'var(--glass-border)'}`,
        }}
      >
        {/* Hover inner glow effect (simulated with absolute div) */}
        <motion.div 
          className="absolute inset-0 opacity-0 bg-gradient-to-t from-[var(--accent-blue)]/20 to-transparent transition-opacity duration-300 pointer-events-none"
          variants={{ rest: { opacity: 0 }, hovered: { opacity: 1 } }}
        />
        
        <span style={{ fontSize: '3rem', lineHeight: 1, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))' }}>{getCategoryIcon(category.name)}</span>
        <div>
          <p style={{
            fontWeight: 700,
            fontSize: '0.95rem',
            color: isSelected ? '#fff' : 'var(--text-primary)',
            marginBottom: '0.25rem',
          }}>
            {category.name}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {category.productCount} {category.productCount === 1 ? 'صنف' : category.productCount === 2 ? 'صنفين' : category.productCount > 10 ? 'صنف' : 'أصناف'}
          </p>
        </div>
        {isSelected && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.7rem',
            color: 'var(--accent-blue)',
            fontWeight: 600,
          }}>
            استكشف <FiChevronRight size={12} className="rotate-180" />
          </div>
        )}
      </motion.button>
    </motion.div>
  );
}
