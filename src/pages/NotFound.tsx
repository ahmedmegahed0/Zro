import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHome, FiAlertCircle } from 'react-icons/fi';

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', textAlign: 'center', padding: '2rem' }}>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <p className="font-display" style={{ fontSize: 'clamp(6rem, 20vw, 12rem)', fontWeight: 900, color: 'var(--bg-elevated)', lineHeight: 1 }}>404</p>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', margin: '1rem 0 0.5rem' }}>الصفحة مش موجودة</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>الصفحة اللي بتدور عليها مش موجودة.</p>
        <Link to="/" className="btn-glow btn-primary no-underline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiHome size={15} /> رجوع للرئيسية
        </Link>
      </motion.div>
    </div>
  );
}
