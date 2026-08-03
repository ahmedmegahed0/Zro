import { useState, useRef } from 'react';
import { FiUploadCloud, FiX, FiImage } from 'react-icons/fi';

interface Props {
  value?: File | null;
  currentImageUrl?: string;
  onChange: (file: File | null) => void;
}

export default function ImageUpload({ value, currentImageUrl, onChange }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    onChange(file);
    setPreview(URL.createObjectURL(file));
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) handleFile(file);
  }

  function handleClear() {
    onChange(null);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  const displayImage = preview || currentImageUrl;

  return (
    <div>
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        style={{
          border: '2px dashed var(--border-accent)',
          borderRadius: '12px',
          padding: '1.5rem',
          cursor: 'pointer',
          textAlign: 'center',
          background: 'var(--bg-elevated)',
          transition: 'border-color 0.2s',
          position: 'relative',
          minHeight: '140px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {displayImage ? (
          <div style={{ position: 'relative', width: '100%' }}>
            <img
              src={displayImage}
              alt="Preview"
              style={{ maxHeight: '160px', objectFit: 'contain', borderRadius: '8px', margin: '0 auto', display: 'block' }}
            />
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleClear(); }}
              style={{
                position: 'absolute', top: '-8px', right: '-8px',
                background: 'var(--accent-red)', color: '#fff', border: 'none',
                borderRadius: '50%', width: '22px', height: '22px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontSize: '12px',
              }}
            >
              <FiX size={11} />
            </button>
          </div>
        ) : (
          <div style={{ color: 'var(--text-muted)' }}>
            <FiUploadCloud size={32} style={{ margin: '0 auto 0.75rem', display: 'block', color: 'var(--accent-blue)' }} />
            <p style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>Drag & drop or click to upload</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PNG, JPG, WEBP up to 10MB</p>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      {value && (
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
          <FiImage size={11} style={{ display: 'inline', marginRight: '4px' }} />
          {value.name}
        </p>
      )}
    </div>
  );
}
