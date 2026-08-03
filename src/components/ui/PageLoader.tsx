import { motion } from 'framer-motion';
import { SiPlaystation } from 'react-icons/si';

export default function PageLoader() {
  return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ background: 'var(--bg-base)' }}>
      <div className="flex flex-col items-center gap-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        >
          <SiPlaystation className="text-5xl text-[var(--accent-blue)]" />
        </motion.div>
        <motion.p
          className="font-display text-sm tracking-[0.3em] text-[var(--text-muted)] uppercase"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        >
          جاري التحميل
        </motion.p>
      </div>
    </div>
  );
}
