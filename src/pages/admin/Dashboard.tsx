import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import AdminLayout from '@/components/layout/AdminLayout';
import { getAllCategories } from '@/api/categoriesApi';
import { getAllProducts } from '@/api/productsApi';
import { getAllUsers } from '@/api/adminApi';
import { FiTag, FiPackage, FiUsers, FiArrowLeft } from 'react-icons/fi';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: string;
  to: string;
  isLoading?: boolean;
}

function StatCard({ icon, label, value, color, to, isLoading }: StatCardProps) {
  return (
    <Link to={to} style={{ textDecoration: 'none' }}>
      <motion.div
        className="card"
        style={{ padding: '1.5rem' }}
        whileHover={{ y: -4 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
            {icon}
          </div>
        </div>
        {isLoading ? (
          <div style={{ marginBottom: '0.25rem' }}>
            <div className="skeleton" style={{ height: '2rem', width: '60px', borderRadius: '6px', marginBottom: '0.5rem' }} />
            <div className="skeleton" style={{ height: '14px', width: '120px', borderRadius: '4px' }} />
          </div>
        ) : (
          <>
            <p style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{value}</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{label}</p>
          </>
        )}
      </motion.div>
    </Link>
  );
}

export default function Dashboard() {
  // Use unique 'dashboard-*' prefix to avoid colliding with Home page query cache
  const { data: cats, isLoading: catsLoading } = useQuery({
    queryKey: ['dashboard-categories'],
    queryFn: () => getAllCategories(1, 1),
    staleTime: 60_000,
    gcTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
  const { data: prods, isLoading: prodsLoading, isError: prodsError } = useQuery({
    queryKey: ['dashboard-products'],
    queryFn: () => getAllProducts({ pageSize: 1 }),
    staleTime: 60_000,
    gcTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users-count'],
    queryFn: () => getAllUsers({ pageSize: 1 }),
    staleTime: 60_000,
    gcTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  return (
    <AdminLayout>
      <div style={{ padding: '2rem' }}>
        {/* Header with back link */}
        <div style={{ marginBottom: '2rem' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
              textDecoration: 'none',
              marginBottom: '0.75rem',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--accent-blue)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)'; }}
          >
            <FiArrowLeft size={14} /> رجوع للموقع
          </Link>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>لوحة التحكم</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>نظرة سريعة على إدارة الكافيه</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
          <StatCard
            icon={<FiTag size={20} />}
            label="إجمالي الأقسام"
            value={catsLoading ? '—' : (cats?.count ?? '—')}
            color="var(--accent-blue)"
            to="/admin/categories"
            isLoading={catsLoading}
          />
          <StatCard
            icon={<FiPackage size={20} />}
            label="إجمالي المنتجات"
            value={prodsLoading ? '—' : (prodsError ? '—' : (prods?.count ?? '—'))}
            color="#a855f7"
            to="/admin/products"
            isLoading={prodsLoading}
          />
          <StatCard
            icon={<FiUsers size={20} />}
            label="المستخدمين المسجلين"
            value={usersLoading ? '—' : (users?.count ?? '—')}
            color="#22c55e"
            to="/admin/users"
            isLoading={usersLoading}
          />
        </div>

        {/* Quick actions */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>إجراءات سريعة</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'إدارة الأقسام', to: '/admin/categories', icon: <FiTag />, desc: 'إضافة وتعديل وحذف الأقسام' },
              { label: 'إدارة المنتجات', to: '/admin/products', icon: <FiPackage />, desc: 'إضافة وتعديل وحذف المنتجات' },
              { label: 'إدارة المستخدمين', to: '/admin/users', icon: <FiUsers />, desc: 'عرض المستخدمين وإدارة الصلاحيات' },
            ].map((item) => (
              <Link key={item.to} to={item.to} style={{ textDecoration: 'none' }}>
                <div style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '12px',
                  padding: '1.25rem', transition: 'all 0.2s',
                  display: 'flex', alignItems: 'center', gap: '1rem',
                }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-accent)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-card)'; }}
                >
                  <div style={{ color: 'var(--accent-blue)', fontSize: '1.25rem' }}>{item.icon}</div>
                  <div>
                    <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.2rem' }}>{item.label}</p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.desc}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
