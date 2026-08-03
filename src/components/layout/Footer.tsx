import { Link } from 'react-router-dom';
import { SiPlaystation } from 'react-icons/si';
import { FiArrowUpLeft } from 'react-icons/fi';
import { motion } from 'framer-motion';

const MotionLink = motion(Link);

export default function Footer() {
  return (
    <footer style={{ position: 'relative', width: '100%', background: 'rgba(6,6,6,0.95)', borderTop: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden', paddingTop: '140px', paddingBottom: '60px', marginTop: '120px' }}>
      
      {/* Abstract Background Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none" />
      
      {/* Massive Background Text for ultra-modern vibe */}
      <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-[15vw] font-black text-white/[0.02] tracking-tighter pointer-events-none select-none w-full text-center font-display whitespace-nowrap">
        ZERO CAFE
      </div>

      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: '1920px', margin: '0 auto', padding: '0 2rem' }}>
        
        {/* Bulletproof Responsive Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '4rem', marginBottom: '100px' }}>
          
          {/* 1. Brand Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <Link to="/" className="flex items-center gap-4 no-underline group w-fit">
              <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-white/5 border border-white/10 shadow-lg group-hover:bg-blue-500/20 group-hover:border-blue-500/40 transition-all duration-500">
                <SiPlaystation className="text-blue-500 text-4xl group-hover:scale-110 transition-transform duration-500" />
              </div>
              <div className="flex flex-col">
                <span className="font-display text-4xl font-black tracking-widest text-white drop-shadow-md leading-none">
                  ZERO
                </span>
                <span className="text-blue-400 font-medium tracking-widest text-xs mt-1 uppercase">PlayStation</span>
              </div>
            </Link>
            <p className="text-gray-400 leading-relaxed text-base font-medium max-w-md">
              عالم متكامل من المتعة. بنوفرلك أحدث الأجهزة وألذ الأصناف عشان تعيش تجربة جيمنج متتنسيش.
            </p>
          </div>

          {/* 2. Quick Links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h4 className="text-white font-bold text-xl flex items-center gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]"></span>
              أقسام الموقع
            </h4>
            <div className="flex flex-col gap-5">
              {[
                { path: '/', label: 'الرئيسية' },
                { path: '/menu', label: 'المنيو الكامل' },
                { path: '/login', label: 'تسجيل الدخول للأدمن' }
              ].map((link, idx) => (
                <MotionLink 
                  key={idx} 
                  to={link.path}
                  initial="rest"
                  whileHover="hover"
                  animate="rest"
                  className="group flex items-center gap-4 w-fit text-gray-400 hover:text-white transition-colors duration-300 no-underline text-base font-medium"
                >
                  <span className="transition-transform duration-300 group-hover:-translate-x-2">{link.label}</span>
                  <motion.span 
                    variants={{
                      rest: { x: 10, opacity: 0 },
                      hover: { x: 0, opacity: 1 }
                    }}
                    transition={{ duration: 0.2 }}
                    className="text-blue-500"
                  >
                    <FiArrowUpLeft size={20} />
                  </motion.span>
                </MotionLink>
              ))}
            </div>
          </div>

          {/* 3. Working Hours (Premium Card) */}
          <div style={{ width: '100%' }}>
             <div className="relative overflow-hidden bg-gradient-to-br from-white/[0.05] to-transparent backdrop-blur-md border border-white/10 rounded-3xl p-8 hover:border-white/20 transition-all duration-500 w-full group">
                
                {/* Decorative background glow inside the card */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/10 blur-[50px] rounded-full group-hover:bg-purple-500/20 transition-colors duration-500 pointer-events-none"></div>

                <div className="relative z-10 flex items-center gap-4 mb-8">
                  <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-inner">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h4 className="text-white font-bold text-2xl tracking-wide">
                    مواعيد العمل
                  </h4>
                </div>
                
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', padding: '1.25rem', background: 'rgba(255,255,255,0.05)', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.1)', marginBottom: '2rem' }} className="group-hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="relative flex items-center justify-center w-3 h-3">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-40 animate-ping"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500 shadow-[0_0_10px_#22c55e]"></span>
                    </div>
                    <span className="text-white font-bold text-lg tracking-wide mt-1">متاحين دائماً</span>
                  </div>
                  <div className="bg-gradient-to-r from-blue-600 to-blue-400 text-white px-5 py-2 rounded-xl font-black text-sm tracking-widest shadow-[0_0_15px_rgba(59,130,246,0.3)]" dir="ltr">
                    24 / 7
                  </div>
                </div>
                
                <p className="relative z-10 text-sm text-gray-400 leading-loose font-medium border-r-2 border-purple-500/50 pr-4">
                  فاتحين طوال أيام الأسبوع والويك إند. مفيش وقت معين للمتعة والمود الحلو، المكان مكانك في أي وقت.
                </p>
             </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div style={{ paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem' }}>
          <p className="text-sm text-gray-500 font-medium">
            © {new Date().getFullYear()} <span className="text-white font-bold tracking-wider">ZERO PlayStation Café</span>. كل الحقوق محفوظة.
          </p>
          <div className="flex items-center gap-2">
             <span className="text-sm text-gray-500 font-medium">تم التصميم بكل</span>
             <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
             </span>
          </div>
        </div>
        
      </div>
    </footer>
  );
}
