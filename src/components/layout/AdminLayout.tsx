import { NavLink, Link, useNavigate } from 'react-router-dom';
import { ReactNode } from 'react';
import { FiGrid, FiTag, FiPackage, FiUsers, FiLogOut, FiChevronRight } from 'react-icons/fi';
import { SiPlaystation } from 'react-icons/si';
import { useAuthStore } from '@/store/authStore';
import { useQueryClient } from '@tanstack/react-query';
import { logout } from '@/api/authApi';
import { useToast } from '@/hooks/useToast';

interface Props { children: ReactNode }

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: <FiGrid /> },
  { to: '/admin/categories', label: 'Categories', icon: <FiTag /> },
  { to: '/admin/products', label: 'Products', icon: <FiPackage /> },
  { to: '/admin/users', label: 'Users', icon: <FiUsers /> },
];

export default function AdminLayout({ children }: Props) {
  const { clearAuth, user } = useAuthStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleLogout() {
    try { await logout(); } catch {}
    queryClient.clear();
    clearAuth();
    showToast('Logged out', 'success');
    navigate('/');
  }

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-base)' }}>
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 flex flex-col" style={{ background: 'var(--bg-surface)', borderRight: '1px solid var(--border-subtle)' }}>
        {/* Sidebar header */}
        <div className="flex items-center gap-2.5 px-5 h-16 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <SiPlaystation className="text-[var(--accent-blue)] text-xl" />
          <span className="font-display text-base font-black text-white tracking-wider">ZERO</span>
          <span className="ml-auto text-xs badge badge-blue">أدمن</span>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-4 px-3 flex flex-col gap-1">
          {/* Back to main site — uses React Router Link to avoid a full page reload */}
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium no-underline mb-2"
            style={{
              color: 'var(--text-muted)',
              background: 'transparent',
              borderBottom: '1px solid var(--border-subtle)',
              paddingBottom: '0.75rem',
              marginBottom: '0.5rem',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)'; }}
          >
            <span style={{ fontSize: '0.875rem' }}>←</span> رجوع للموقع
          </Link>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all no-underline ${
                  isActive
                    ? 'bg-[rgba(0,112,243,0.15)] text-[var(--accent-blue)] border border-[var(--border-accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
              <FiChevronRight className="ml-auto opacity-40" size={14}/>
            </NavLink>
          ))}
        </nav>

        {/* Sidebar footer */}
        <div className="px-3 py-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2 px-3 mb-3">
            <div className="w-7 h-7 rounded-full bg-[var(--accent-blue)] flex items-center justify-center text-xs font-bold text-white">
              {user?.fullName?.[0]?.toUpperCase() ?? 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--text-primary)] truncate">{user?.fullName}</p>
              <p className="text-xs text-[var(--text-muted)] truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-glow btn-ghost w-full text-sm flex items-center gap-2 justify-center">
            <FiLogOut size={14}/> تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto" style={{ background: 'var(--bg-base)' }}>
        {children}
      </main>
    </div>
  );
}
