import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { getAllUsers, addAdminRole, removeAdminRole } from '@/api/adminApi';
import { AdminUser } from '@/types/admin';
import { useToast } from '@/hooks/useToast';
import { FiSearch, FiShield, FiShieldOff, FiUser, FiArrowLeft } from 'react-icons/fi';

function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <tr key={i}>
          {Array.from({ length: 6 }).map((_, j) => (
            <td key={j}>
              <div className="skeleton" style={{ height: '16px', width: j === 5 ? '100px' : '100%', borderRadius: '4px' }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export default function UsersPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [searchTimer, setSearchTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ user: AdminUser; action: 'add' | 'remove' } | null>(null);

  const PAGE_SIZE = 10;

  // Stable debounce using useCallback — avoids window timer pollution
  const handleSearchChange = useCallback((val: string) => {
    setSearch(val);
    if (searchTimer) clearTimeout(searchTimer);
    const timer = setTimeout(() => { setDebouncedSearch(val); setPage(1); }, 400);
    setSearchTimer(timer);
  }, [searchTimer]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, debouncedSearch],
    queryFn: () => getAllUsers({ pageNumber: page, pageSize: PAGE_SIZE, searchTerm: debouncedSearch || undefined }),
    staleTime: 30_000,
    gcTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const roleMut = useMutation({
    mutationFn: ({ userId, action }: { userId: string; action: 'add' | 'remove' }) =>
      action === 'add' ? addAdminRole(userId) : removeAdminRole(userId),
    onSuccess: (_, { action }) => {
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      qc.invalidateQueries({ queryKey: ['admin-users-count'] });
      setConfirmAction(null);
      showToast(action === 'add' ? 'Admin role granted.' : 'Admin role removed.', 'success');
    },
    onError: (err: any) => showToast(err?.response?.data?.message ?? 'Operation failed', 'error'),
  });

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
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>المستخدمين</h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              {isLoading ? (
                <span className="skeleton" style={{ display: 'inline-block', width: '100px', height: '14px', borderRadius: '4px' }} />
                ) : `${data?.count ?? 0} مستخدم`}
            </p>
          </div>
          {/* Search */}
          <div style={{ position: 'relative', width: '280px' }}>
            <FiSearch style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input"
              placeholder="ابحث بالاسم أو الإيميل…"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>
        </div>

        {/* Table */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '16px', overflow: 'hidden' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>المستخدم</th>
                <th>الإيميل</th>
                <th>الصلاحيات</th>
                <th>الحالة</th>
                <th>تاريخ الانضمام</th>
                <th style={{ textAlign: 'right' }}>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableSkeleton />
              ) : data?.data && data.data.length > 0 ? (
                data.data.map((user) => {
                  const isAdmin = user.roles.includes('Admin');
                  return (
                    <tr key={user.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: isAdmin ? 'rgba(0,112,243,0.2)' : 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, color: isAdmin ? 'var(--accent-blue)' : 'var(--text-muted)', flexShrink: 0 }}>
                            {user.fullName?.[0]?.toUpperCase() ?? <FiUser size={14} />}
                          </div>
                          <span style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{user.fullName || user.userName}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>{user.email}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {user.roles.map((r) => (
                            <span key={r} className={`badge ${r === 'Admin' ? 'badge-blue' : 'badge-green'}`}>{r}</span>
                          ))}
                          {user.roles.length === 0 && <span className="badge" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border-card)' }}>User</span>}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${user.isActive ? 'badge-green' : 'badge-red'}`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          {isAdmin ? (
                            <button
                              onClick={() => setConfirmAction({ user, action: 'remove' })}
                              style={{ padding: '0.4rem 0.75rem', borderRadius: '7px', border: '1px solid rgba(227,28,61,0.25)', background: 'rgba(227,28,61,0.08)', color: '#f87171', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}
                            >
                              <FiShieldOff size={12} /> Remove Admin
                            </button>
                          ) : (
                            <button
                              onClick={() => setConfirmAction({ user, action: 'add' })}
                              style={{ padding: '0.4rem 0.75rem', borderRadius: '7px', border: '1px solid var(--border-accent)', background: 'rgba(0,112,243,0.08)', color: 'var(--accent-blue)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}
                            >
                              <FiShield size={12} /> Make Admin
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                    No users found{debouncedSearch ? ` for "${debouncedSearch}"` : ''}.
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
              <button key={p} onClick={() => setPage(p)} style={{ width: '34px', height: '34px', borderRadius: '7px', border: `1px solid ${page === p ? 'var(--accent-blue)' : 'var(--border-card)'}`, background: page === p ? 'var(--accent-blue)' : 'var(--bg-elevated)', color: page === p ? '#fff' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.82rem' }}>{p}</button>
            ))}
          </div>
        )}
      </div>

      {/* Role change confirm */}
      <ConfirmDialog
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => confirmAction && roleMut.mutate({ userId: confirmAction.user.id, action: confirmAction.action })}
        title={confirmAction?.action === 'add' ? 'Grant Admin Role' : 'Remove Admin Role'}
        message={
          confirmAction?.action === 'add'
            ? `Grant admin privileges to "${confirmAction.user.fullName || confirmAction.user.email}"?`
            : `Remove admin privileges from "${confirmAction?.user.fullName || confirmAction?.user.email}"?`
        }
        confirmLabel={confirmAction?.action === 'add' ? 'Grant' : 'Remove'}
        isLoading={roleMut.isPending}
      />
    </AdminLayout>
  );
}
