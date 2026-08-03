import { useState } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import ImageUpload from '@/components/ui/ImageUpload';
import { getAllProducts, createProduct, updateProduct, deleteProduct } from '@/api/productsApi';
import { getAllCategories } from '@/api/categoriesApi';
import { Product } from '@/types/product';
import { useToast } from '@/hooks/useToast';
import { FiPlus, FiEdit2, FiTrash2, FiPackage, FiArrowLeft } from 'react-icons/fi';

const FALLBACK_IMG = 'https://placehold.co/60x60/131320/0070f3?text=No+Img';

const productSchema = z.object({
  name: z.string().min(1, 'الاسم مطلوب'),
  description: z.string().optional(),
  price: z.number().positive('السعر لازم يكون أكبر من صفر'),
  isAvailable: z.boolean(),
  categoryId: z.number().min(1, 'اختار قسم'),
  image: z.instanceof(File).optional().nullable(),
});
type ProductForm = z.infer<typeof productSchema>;

function TableSkeleton({ cols }: { cols: number }) {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <tr key={i}>
          {Array.from({ length: cols }).map((_, j) => (
            <td key={j}>
              <div className="skeleton" style={{ height: '16px', width: j === 0 ? '44px' : j === cols - 1 ? '80px' : '100%', borderRadius: '4px' }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export default function ProductsPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [page, setPage] = useState(1);
  const [catFilter, setCatFilter] = useState<number | undefined>();
  const PAGE_SIZE = 10;

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', page, catFilter],
    queryFn: () => getAllProducts({ pageNumber: page, pageSize: PAGE_SIZE, categoryId: catFilter }),
    staleTime: 30_000,
    gcTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getAllCategories(1, 50),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const defaultValues: ProductForm = { name: '', description: '', price: 0, isAvailable: true, categoryId: 0, image: null };

  const createForm = useForm<ProductForm>({ resolver: zodResolver(productSchema), defaultValues });
  const editForm = useForm<ProductForm>({ resolver: zodResolver(productSchema), defaultValues });

  const createMut = useMutation({
    mutationFn: (data: ProductForm) => createProduct({ ...data, image: data.image ?? undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['dashboard-products'] });
      setCreateOpen(false);
      createForm.reset(defaultValues);
      showToast('تم إنشاء المنتج!', 'success');
    },
    onError: (err: any) => showToast(err?.response?.data?.message ?? 'فشل إنشاء المنتج', 'error'),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: ProductForm }) => updateProduct(id, { ...data, image: data.image ?? undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['dashboard-products'] });
      setEditTarget(null);
      showToast('تم تحديث المنتج!', 'success');
    },
    onError: (err: any) => showToast(err?.response?.data?.message ?? 'فشل تحديث المنتج', 'error'),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => deleteProduct(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['dashboard-products'] });
      setDeleteTarget(null);
      showToast('تم حذف المنتج.', 'success');
    },
    onError: (err: any) => showToast(err?.response?.data?.message ?? 'فشل حذف المنتج', 'error'),
  });

  function openEdit(p: Product) {
    setEditTarget(p);
    editForm.reset({ name: p.name, description: p.description ?? '', price: p.price, isAvailable: p.isAvailable, categoryId: p.categoryId, image: null });
  }

  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 1;

  // Defined outside render to avoid re-creation; passes editTarget via closure properly
  const FormFields = ({ form }: { form: ReturnType<typeof useForm<ProductForm>> }) => (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="label">Product Name *</label>
          <input {...form.register('name')} className={`input ${form.formState.errors.name ? 'error' : ''}`} placeholder="e.g. Pepperoni Pizza" />
          {form.formState.errors.name && <p className="error-message">{form.formState.errors.name.message}</p>}
        </div>
        <div>
          <label className="label">Price (EGP) *</label>
          <input {...form.register('price', { valueAsNumber: true })} type="number" step="0.01" className={`input ${form.formState.errors.price ? 'error' : ''}`} placeholder="0.00" />
          {form.formState.errors.price && <p className="error-message">{form.formState.errors.price.message}</p>}
        </div>
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label className="label">Description</label>
        <textarea {...form.register('description')} className="input" placeholder="Optional description…" style={{ minHeight: '80px', resize: 'vertical' }} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="label">Category *</label>
          <select {...form.register('categoryId', { valueAsNumber: true })} className={`input ${form.formState.errors.categoryId ? 'error' : ''}`}>
            <option value={0}>Select category</option>
            {catData?.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {form.formState.errors.categoryId && <p className="error-message">{form.formState.errors.categoryId.message}</p>}
        </div>
        <div>
          <label className="label">Availability</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', height: '46px' }}>
            <Controller
              name="isAvailable"
              control={form.control}
              render={({ field }) => (
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <div
                    onClick={() => field.onChange(!field.value)}
                    style={{
                      width: '40px', height: '22px', borderRadius: '11px',
                      background: field.value ? 'var(--accent-blue)' : 'var(--bg-elevated)',
                      border: '1px solid var(--border-card)', position: 'relative', cursor: 'pointer', transition: 'background 0.2s',
                    }}
                  >
                    <div style={{
                      width: '16px', height: '16px', borderRadius: '50%', background: '#fff',
                      position: 'absolute', top: '2px', left: field.value ? '20px' : '2px', transition: 'left 0.2s',
                    }} />
                  </div>
                  Available
                </label>
              )}
            />
          </div>
        </div>
      </div>
      <div style={{ marginBottom: '1.25rem' }}>
        <label className="label">Product Image</label>
        <Controller
          name="image"
          control={form.control}
          render={({ field }) => (
            <ImageUpload
              value={field.value ?? null}
              currentImageUrl={editTarget?.imageUrl}
              onChange={field.onChange}
            />
          )}
        />
      </div>
    </>
  );

  return (
    <AdminLayout>
      <div style={{ padding: '2rem' }}>
        {/* Header */}
        <Link
          to="/admin"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
            fontSize: '0.82rem', color: 'var(--text-muted)', textDecoration: 'none',
            marginBottom: '0.75rem', transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--accent-blue)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)'; }}
        >
          <FiArrowLeft size={14} /> رجوع للوحة التحكم
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>المنتجات</h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              {isLoading ? (
                <span className="skeleton" style={{ display: 'inline-block', width: '120px', height: '14px', borderRadius: '4px' }} />
                ) : `${data?.count ?? 0} منتج`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <select
              value={catFilter ?? ''}
              onChange={(e) => { setCatFilter(e.target.value ? Number(e.target.value) : undefined); setPage(1); }}
              className="input"
              style={{ width: '180px' }}
            >
              <option value="">كل الأقسام</option>
              {catData?.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button onClick={() => setCreateOpen(true)} className="btn-glow btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap' }}>
              <FiPlus size={16} /> منتج جديد
            </button>
          </div>
        </div>

        {/* Table */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '16px', overflow: 'hidden' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>الصورة</th>
                <th>الاسم</th>
                <th>القسم</th>
                <th>السعر</th>
                <th>الحالة</th>
                <th style={{ textAlign: 'right' }}>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableSkeleton cols={6} />
              ) : data?.data && data.data.length > 0 ? (
                data.data.map((product) => (
                  <tr key={product.id}>
                    <td style={{ width: '60px' }}>
                      <img
                        src={product.imageUrl || FALLBACK_IMG}
                        alt={product.name}
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMG; }}
                        style={{ width: '44px', height: '44px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border-card)' }}
                        loading="lazy"
                      />
                    </td>
                    <td>
                      <p style={{ fontWeight: 500, color: 'var(--text-primary)', marginBottom: '0.15rem' }}>{product.name}</p>
                      {product.description && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>{product.description}</p>}
                    </td>
                    <td><span className="badge badge-blue">{product.categoryName}</span></td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{product.price.toFixed(2)} EGP</td>
                    <td><span className={`badge ${product.isAvailable ? 'badge-green' : 'badge-red'}`}>{product.isAvailable ? 'Available' : 'Unavailable'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button onClick={() => openEdit(product)} style={{ padding: '0.4rem 0.75rem', borderRadius: '7px', border: '1px solid var(--border-card)', background: 'var(--bg-elevated)', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}>
                          <FiEdit2 size={12} /> تعديل
                        </button>
                        <button onClick={() => setDeleteTarget(product)} style={{ padding: '0.4rem 0.75rem', borderRadius: '7px', border: '1px solid rgba(227,28,61,0.25)', background: 'rgba(227,28,61,0.08)', color: '#f87171', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}>
                          <FiTrash2 size={12} /> حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>No products found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)} style={{ width: '34px', height: '34px', borderRadius: '7px', border: `1px solid ${page === p ? 'var(--accent-blue)' : 'var(--border-card)'}`, background: page === p ? 'var(--accent-blue)' : 'var(--bg-elevated)', color: page === p ? '#fff' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.82rem' }}>{p}</button>
            ))}
          </div>
        )}
      </div>

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => { setCreateOpen(false); createForm.reset(defaultValues); }} title="New Product" size="lg">
        <form onSubmit={createForm.handleSubmit((d) => createMut.mutate(d))}>
          <FormFields form={createForm} />
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => { setCreateOpen(false); createForm.reset(defaultValues); }} className="btn-glow btn-ghost">Cancel</button>
            <button type="submit" className="btn-glow btn-primary" disabled={createMut.isPending}>{createMut.isPending ? 'Creating…' : 'Create Product'}</button>
          </div>
        </form>
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title={`Edit: ${editTarget?.name}`} size="lg">
        <form onSubmit={editForm.handleSubmit((d) => updateMut.mutate({ id: editTarget!.id, data: d }))}>
          <FormFields form={editForm} />
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setEditTarget(null)} className="btn-glow btn-ghost">Cancel</button>
            <button type="submit" className="btn-glow btn-primary" disabled={updateMut.isPending}>{updateMut.isPending ? 'Saving…' : 'Save Changes'}</button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMut.mutate(deleteTarget.id)}
        message={`Delete "${deleteTarget?.name}"? This action cannot be undone.`}
        isLoading={deleteMut.isPending}
      />
    </AdminLayout>
  );
}
