import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiLock, FiHome } from 'react-icons/fi';

export default function Unauthorized() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', textAlign: 'center', padding: '2rem' }}>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(227,28,61,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
          <FiLock style={{ fontSize: '2rem', color: 'var(--accent-red)' }} />
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>الدخول مرفوض</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '340px', margin: '0 auto 2rem' }}>
          معندكش صلاحية تدخل الصفحة دي. لازم يكون عندك صلاحية أدمن.
        </p>
        <Link to="/" className="btn-glow btn-primary no-underline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiHome size={15} /> رجوع للرئيسية
        </Link>
      </motion.div>
    </div>
  );
}
