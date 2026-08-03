import { useState } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { getAllCategories, createCategory, updateCategory, deleteCategory } from '@/api/categoriesApi';
import { Category } from '@/types/category';
import { useToast } from '@/hooks/useToast';
import { FiPlus, FiEdit2, FiTrash2, FiTag, FiArrowLeft } from 'react-icons/fi';

const categorySchema = z.object({
  name: z.string().min(1, 'الاسم مطلوب').max(100, 'الاسم طويل أوى'),
});
type CategoryForm = z.infer<typeof categorySchema>;

function TableSkeleton({ cols }: { cols: number }) {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <tr key={i}>
          {Array.from({ length: cols }).map((_, j) => (
            <td key={j}>
              <div className="skeleton" style={{ height: '16px', width: j === cols - 1 ? '80px' : '100%', borderRadius: '4px' }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export default function CategoriesPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const { data, isLoading } = useQuery({
    queryKey: ['admin-categories', page],
    queryFn: () => getAllCategories(page, PAGE_SIZE),
    staleTime: 30_000,
    gcTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const createForm = useForm<CategoryForm>({ resolver: zodResolver(categorySchema) });
  const editForm = useForm<CategoryForm>({ resolver: zodResolver(categorySchema) });

  // Create mutation
  const createMut = useMutation({
    mutationFn: (data: CategoryForm) => createCategory(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
      qc.invalidateQueries({ queryKey: ['dashboard-categories'] });
      setCreateOpen(false);
      createForm.reset();
      showToast('تم إنشاء القسم!', 'success');
    },
    onError: (err: any) => showToast(err?.response?.data?.message ?? 'فشل إنشاء القسم', 'error'),
  });

  // Update mutation
  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: CategoryForm }) => updateCategory(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
      qc.invalidateQueries({ queryKey: ['dashboard-categories'] });
      setEditTarget(null);
      showToast('تم تحديث القسم!', 'success');
    },
    onError: (err: any) => showToast(err?.response?.data?.message ?? 'فشل تحديث القسم', 'error'),
  });

  // Delete mutation
  const deleteMut = useMutation({
    mutationFn: (id: number) => deleteCategory(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
      qc.invalidateQueries({ queryKey: ['dashboard-categories'] });
      setDeleteTarget(null);
      showToast('تم حذف القسم.', 'success');
    },
    onError: (err: any) => showToast(err?.response?.data?.message ?? 'فشل حذف القسم', 'error'),
  });

  function openEdit(cat: Category) {
    setEditTarget(cat);
    editForm.setValue('name', cat.name);
  }

  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 1;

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
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>الأقسام</h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              {isLoading ? (
                <span className="skeleton" style={{ display: 'inline-block', width: '120px', height: '14px', borderRadius: '4px' }} />
              ) : `${data?.count ?? 0} قسم`}
            </p>
          </div>
          <button onClick={() => setCreateOpen(true)} className="btn-glow btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiPlus size={16} /> قسم جديد
          </button>
        </div>

        {/* Table */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '16px', overflow: 'hidden' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>الاسم</th>
                <th>الحالة</th>
                <th>المنتجات</th>
                <th style={{ textAlign: 'right' }}>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableSkeleton cols={5} />
              ) : data?.data && data.data.length > 0 ? (
                data.data.map((cat) => (
                  <tr key={cat.id}>
                    <td style={{ color: 'var(--text-muted)', width: '60px' }}>#{cat.id}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                        <FiTag size={14} style={{ color: 'var(--accent-blue)' }} />
                        <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{cat.name}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${cat.isActive ? 'badge-green' : 'badge-red'}`}>
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{cat.productCount}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => openEdit(cat)}
                          style={{ padding: '0.4rem 0.75rem', borderRadius: '7px', border: '1px solid var(--border-card)', background: 'var(--bg-elevated)', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', transition: 'all 0.2s' }}
                        >
                          <FiEdit2 size={12} /> تعديل
                        </button>
                        <button
                          onClick={() => setDeleteTarget(cat)}
                          style={{ padding: '0.4rem 0.75rem', borderRadius: '7px', border: '1px solid rgba(227,28,61,0.25)', background: 'rgba(227,28,61,0.08)', color: '#f87171', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', transition: 'all 0.2s' }}
                        >
                          <FiTrash2 size={12} /> حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                    مفيش أقسام لسه. اعمل قسم جديد وابدأ.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                style={{
                  width: '34px', height: '34px', borderRadius: '7px',
                  border: `1px solid ${page === p ? 'var(--accent-blue)' : 'var(--border-card)'}`,
                  background: page === p ? 'var(--accent-blue)' : 'var(--bg-elevated)',
                  color: page === p ? '#fff' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.82rem',
                }}
              >{p}</button>
            ))}
          </div>
        )}
      </div>

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => { setCreateOpen(false); createForm.reset(); }} title="New Category">
        <form onSubmit={createForm.handleSubmit((d) => createMut.mutate(d))}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="label">Category Name</label>
            <input {...createForm.register('name')} className={`input ${createForm.formState.errors.name ? 'error' : ''}`} placeholder="e.g. Burgers, Drinks…" autoFocus />
            {createForm.formState.errors.name && <p className="error-message">{createForm.formState.errors.name.message}</p>}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => { setCreateOpen(false); createForm.reset(); }} className="btn-glow btn-ghost">Cancel</button>
            <button type="submit" className="btn-glow btn-primary" disabled={createMut.isPending}>
              {createMut.isPending ? 'Creating…' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title={`Edit: ${editTarget?.name}`}>
        <form onSubmit={editForm.handleSubmit((d) => updateMut.mutate({ id: editTarget!.id, data: d }))}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="label">Category Name</label>
            <input {...editForm.register('name')} className={`input ${editForm.formState.errors.name ? 'error' : ''}`} autoFocus />
            {editForm.formState.errors.name && <p className="error-message">{editForm.formState.errors.name.message}</p>}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setEditTarget(null)} className="btn-glow btn-ghost">Cancel</button>
            <button type="submit" className="btn-glow btn-primary" disabled={updateMut.isPending}>
              {updateMut.isPending ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMut.mutate(deleteTarget.id)}
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        isLoading={deleteMut.isPending}
      />
    </AdminLayout>
  );
}
