import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiX, FiLogOut, FiGrid, FiUser } from 'react-icons/fi';
import { SiPlaystation } from 'react-icons/si';
import { useAuthStore } from '@/store/authStore';
import { useQueryClient } from '@tanstack/react-query';
import { logout } from '@/api/authApi';
import { useToast } from '@/hooks/useToast';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  const { isAuthenticated, user, clearAuth } = useAuthStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => location.pathname === path;
  const isAdminUser = user?.isAdmin ?? false;

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // ignore
    }
    queryClient.clear();
    clearAuth();
    showToast('تم تسجيل الخروج بنجاح', 'success');
    navigate('/');
  }

  const navLinks = [
    { path: '/', label: 'الرئيسية' },
    { path: '/menu', label: 'المنيو' },
  ];

  return (
    <nav 
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 flex items-center ${
        scrolled 
          ? 'h-16 bg-black/60 backdrop-blur-xl border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]' 
          : 'h-24 bg-gradient-to-b from-black/60 to-transparent'
      }`}
    >
      <div className="page-container w-full">
        <div className="flex items-center justify-between">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 no-underline group">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 border border-white/10 group-hover:bg-white/10 transition-colors">
              <SiPlaystation className="text-[var(--accent-blue)] text-2xl group-hover:scale-110 transition-transform duration-300" />
            </div>
            <span className="font-display text-2xl font-black tracking-widest text-white">
              ZERO
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8 bg-white/5 px-6 py-2 rounded-full border border-white/5">
            {navLinks.map((link) => (
              <Link key={link.path} to={link.path} className="relative text-sm font-bold no-underline group px-1 py-1">
                <span className={`relative z-10 transition-colors duration-300 ${isActive(link.path) ? 'text-white' : 'text-gray-400 group-hover:text-white'}`}>
                  {link.label}
                </span>
                {isActive(link.path) && (
                  <motion.div 
                    layoutId="navbar-indicator" 
                    className="absolute -bottom-1.5 left-0 right-0 h-1 bg-[var(--accent-blue)] rounded-full shadow-[0_0_12px_var(--accent-blue)]" 
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </Link>
            ))}
            
            {isAdminUser && (
              <Link to="/admin" className="relative text-sm font-bold no-underline group px-1 py-1">
                <span className={`relative z-10 flex items-center gap-1.5 transition-colors duration-300 ${isActive('/admin') ? 'text-[var(--accent-red)]' : 'text-gray-400 group-hover:text-[var(--accent-red)]'}`}>
                  <FiGrid size={15}/> لوحة التحكم
                </span>
                {isActive('/admin') && (
                  <motion.div 
                    layoutId="navbar-indicator" 
                    className="absolute -bottom-1.5 left-0 right-0 h-1 bg-[var(--accent-red)] rounded-full shadow-[0_0_12px_var(--accent-red)]" 
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </Link>
            )}
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                  <FiUser className="text-[var(--accent-blue)]" size={14}/> 
                  <span className="text-sm font-semibold text-gray-300">{user?.fullName || user?.email}</span>
                </div>
                <button onClick={handleLogout} className="text-sm font-bold text-gray-400 hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <FiLogOut size={16}/> خروج
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn-glow btn-primary text-sm px-6 py-2.5 rounded-xl font-bold">تسجيل الدخول</Link>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2.5 rounded-xl bg-white/5 border border-white/10 text-white"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="فتح القائمة"
          >
            {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="md:hidden absolute top-full left-0 right-0"
          >
            <div className="bg-black/90 backdrop-blur-2xl border-b border-white/10 px-4 py-6 flex flex-col gap-5 shadow-2xl">
              {navLinks.map((link) => (
                <Link key={link.path} to={link.path} className={`text-base font-bold no-underline ${isActive(link.path) ? 'text-white' : 'text-gray-400'}`} onClick={() => setMenuOpen(false)}>
                  {link.label}
                </Link>
              ))}
              
              {isAdminUser && (
                <Link to="/admin" className={`text-base font-bold no-underline flex items-center gap-2 ${isActive('/admin') ? 'text-[var(--accent-red)]' : 'text-gray-400'}`} onClick={() => setMenuOpen(false)}>
                  <FiGrid /> لوحة التحكم
                </Link>
              )}
              
              <div className="h-px bg-white/10 my-2" />
              
              {isAuthenticated ? (
                <div className="flex flex-col gap-4">
                  <span className="text-sm text-gray-400 flex items-center gap-2"><FiUser /> {user?.fullName || user?.email}</span>
                  <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="text-red-400 font-bold text-right flex items-center gap-2 w-fit">
                    <FiLogOut /> تسجيل الخروج
                  </button>
                </div>
              ) : (
                <Link to="/login" className="btn-glow btn-primary text-center py-3 rounded-xl font-bold w-full no-underline" onClick={() => setMenuOpen(false)}>
                  تسجيل الدخول
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
