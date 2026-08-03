import { memo } from 'react';
import { Product } from '@/types/product';
import { FiTag, FiEdit2, FiTrash2 } from 'react-icons/fi';

const FALLBACK_IMG = 'https://placehold.co/400x280/131320/0070f3?text=ZERO';

interface Props {
  product: Product;
  // Admin-only props — when provided, admin action buttons are shown
  onEdit?: () => void;
  onDelete?: () => void;
}

function ProductCard({ product, onEdit, onDelete }: Props) {
  const isAdmin = !!(onEdit && onDelete);

  return (
    // No entry animation — prevents flickering when parent re-renders
    <div
      className="card product-card"
      style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}
    >
      {/* Image */}
      <div style={{ position: 'relative', overflow: 'hidden', height: '200px', flexShrink: 0 }}>
        <img
          src={product.imageUrl || FALLBACK_IMG}
          alt={product.name}
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMG; }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s ease',
          }}
          className="product-img"
          loading="lazy"
        />
        {/* Availability badge */}
        {!product.isAvailable && (
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <span className="badge badge-red">مش متاح</span>
          </div>
        )}
        {/* Price tag */}
        <div style={{
          position: 'absolute',
          top: '0.75rem',
          right: '0.75rem',
          background: 'rgba(0,112,243,0.9)',
          backdropFilter: 'blur(8px)',
          borderRadius: '8px',
          padding: '0.25rem 0.625rem',
          fontWeight: 700,
          fontSize: '0.85rem',
          color: '#fff',
        }}>
          {product.price.toFixed(2)} EGP
        </div>

        {/* Admin action buttons — shown on hover when admin */}
        {isAdmin && (
          <div className="admin-product-actions" style={{
            position: 'absolute',
            bottom: '0.625rem',
            left: '0.625rem',
            display: 'flex',
            gap: '6px',
            opacity: 0,
            transition: 'opacity 0.2s ease',
          }}>
            <button
              onClick={(e) => { e.stopPropagation(); onEdit!(); }}
              title="Edit product"
              style={{
                padding: '0.3rem 0.65rem',
                borderRadius: '7px',
                border: '1px solid rgba(0,112,243,0.6)',
                background: 'rgba(0,112,243,0.85)',
                backdropFilter: 'blur(8px)',
                color: '#fff', cursor: 'pointer',
                fontSize: '0.72rem', fontWeight: 600,
                display: 'flex', alignItems: 'center', gap: '4px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
              }}
            >
              <FiEdit2 size={11} /> تعديل
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete!(); }}
              title="Delete product"
              style={{
                padding: '0.3rem 0.65rem',
                borderRadius: '7px',
                border: '1px solid rgba(227,28,61,0.6)',
                background: 'rgba(227,28,61,0.85)',
                backdropFilter: 'blur(8px)',
                color: '#fff', cursor: 'pointer',
                fontSize: '0.72rem', fontWeight: 600,
                display: 'flex', alignItems: 'center', gap: '4px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
              }}
            >
              <FiTrash2 size={11} /> حذف
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
          {product.name}
        </h3>
        {product.description && (
          <p style={{
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}>
            {product.description}
          </p>
        )}
        <div style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
          <span className="badge badge-blue" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <FiTag size={10} /> {product.categoryName}
          </span>
        </div>
      </div>
    </div>
  );
}

// Memoize to prevent re-renders when parent state changes but product data hasn't changed
export default memo(ProductCard);
