import { useState } from 'react';
import { useQuery, useQueries, keepPreviousData } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCard from '@/components/products/ProductCard';
import { ProductSkeletonGrid } from '@/components/ui/Skeletons';
import { getAllCategories } from '@/api/categoriesApi';
import { getAllProducts } from '@/api/productsApi';
import { FiSearch } from 'react-icons/fi';

export default function Menu() {
  const [searchParams] = useSearchParams();
  const initialCategoryId = searchParams.get('categoryId') ? Number(searchParams.get('categoryId')) : null;
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(initialCategoryId);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;

  const {
    data: categoriesData,
    isLoading: catLoading,
    isError: catError,
    error: categoriesError,
    refetch: refetchCategories,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getAllCategories(1, 50),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const {
    data: productsData,
    isLoading: prodLoading,
    isError: prodError,
    error: productsError,
    refetch: refetchProducts,
  } = useQuery({
    queryKey: ['products', selectedCategoryId ?? 'all', 'guest', page],
    queryFn: () => getAllProducts({
      categoryId: selectedCategoryId ?? undefined,
      isAvailable: true,
      pageNumber: page,
      pageSize: PAGE_SIZE,
    }),
    staleTime: 3 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const categoryCountQueries = useQueries({
    queries: (categoriesData?.data ?? []).map((category) => ({
      queryKey: ['menu-category-count', category.id],
      queryFn: () => getAllProducts({ categoryId: category.id, isAvailable: true, pageSize: 1 }),
      enabled: !!categoriesData?.data?.length,
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
    })),
  });

  const availableCategoryCounts = new Map<number, number>();
  categoriesData?.data?.forEach((category, index) => {
    const count = categoryCountQueries[index]?.data?.count;
    if (typeof count === 'number') {
      availableCategoryCounts.set(category.id, count);
    }
  });

  const filtered = productsData?.data?.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.description ?? '').toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  const totalPages = productsData ? Math.ceil(productsData.count / PAGE_SIZE) : 1;

  return (
    <div className="min-h-screen flex flex-col relative" style={{ overflowX: 'hidden', backgroundColor: '#020205' }}>
      
      {/* Premium AAA Background Effects */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
         {/* Ambient Glows */}
         <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-600/15 blur-[160px] rounded-full mix-blend-screen" />
         <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-600/15 blur-[160px] rounded-full mix-blend-screen" />
         <div className="absolute top-[40%] left-[30%] w-[40%] h-[40%] bg-indigo-500/10 blur-[140px] rounded-full mix-blend-screen" />
         
         {/* Subtle Cyber Grid Pattern */}
         <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px)', backgroundSize: '4rem 4rem' }} />
         
         {/* Vignette Effect (Darken edges to focus on center) */}
         <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at center, transparent 0%, #020205 100%)', opacity: 0.9 }} />
      </div>

      <div style={{ position: 'relative', zIndex: 50 }}>
        <Navbar />
      </div>
      
      <main className="flex-1 w-full" style={{ paddingTop: '130px', position: 'relative', zIndex: 10 }}>
        
        {/* Premium Hero Header (Bulletproof Layout) */}
        <div style={{ position: 'relative', width: '100%', paddingBottom: '60px', marginBottom: '40px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
           {/* Background Glow */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-[250px] bg-blue-600/15 blur-[120px] rounded-full pointer-events-none" />
           
           <div style={{ position: 'relative', zIndex: 10, textAlign: 'center', width: '100%', maxWidth: '800px', margin: '0 auto' }}>
              <motion.h1 
                style={{ fontSize: '3.5rem', fontWeight: 900, color: 'white', letterSpacing: '-0.02em', marginBottom: '1.5rem', textShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                initial={{ opacity: 0, y: -20 }} 
                animate={{ opacity: 1, y: 0 }}
              >
                 المنيو <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">الكامل</span>
              </motion.h1>
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                transition={{ delay: 0.2 }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 1.5rem', borderRadius: '9999px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]" />
                <span className="text-gray-300 text-sm md:text-base font-bold tracking-wide">
                   {productsData ? `متاح ${productsData.count} صنف` : 'اتصفح كل الأصناف'}
                </span>
              </motion.div>
           </div>
        </div>

        <div className="page-container" style={{ position: 'relative', zIndex: 10, paddingBottom: '150px', marginBottom: '100px' }}>
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          
          {/* Sidebar: Categories */}
          <aside className="lg:w-[320px] shrink-0">
            <h3 className="text-white font-black text-2xl mb-8 flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_15px_#3b82f6]"></span>
              الأقسام
            </h3>
            
            {catLoading ? (
              <div className="flex flex-col gap-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-16 rounded-2xl bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : catError ? (
              <div className="p-6 border border-red-500/20 rounded-2xl bg-red-500/5 backdrop-blur-md">
                <p className="text-white font-bold mb-2">فشل تحميل الأقسام</p>
                <p className="text-gray-400 mb-4 text-sm">
                  {categoriesError instanceof Error ? categoriesError.message : 'حاول مرة أخرى.'}
                </p>
                <button onClick={() => refetchCategories()} className="w-full py-3 rounded-xl bg-red-500/20 text-red-400 font-bold hover:bg-red-500/30 transition-colors">
                  إعادة المحاولة
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {/* "All" option */}
                <button
                  onClick={() => { setSelectedCategoryId(null); setPage(1); }}
                  style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}
                  className={`group relative overflow-hidden rounded-2xl font-bold transition-all duration-300 ${
                    selectedCategoryId === null
                      ? 'bg-blue-600/10 text-blue-400 border border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.15)]'
                      : 'bg-white/[0.02] text-gray-400 border border-white/5 hover:bg-white/[0.05] hover:border-white/10'
                  }`}
                >
                  <span className="relative z-10 text-lg">كل الأصناف</span>
                  {selectedCategoryId === null && (
                    <motion.div layoutId="activeCat" className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10" />
                  )}
                </button>

                {/* Individual Categories */}
                {categoriesData?.data?.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => { setSelectedCategoryId(cat.id); setPage(1); }}
                    style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}
                    className={`group relative overflow-hidden rounded-2xl font-bold transition-all duration-300 ${
                      selectedCategoryId === cat.id
                        ? 'bg-blue-600/10 text-blue-400 border border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.15)]'
                        : 'bg-white/[0.02] text-gray-400 border border-white/5 hover:bg-white/[0.05] hover:border-white/10'
                    }`}
                  >
                    <span className="relative z-10 text-lg">{cat.name}</span>
                    <span 
                      className="relative z-10 text-sm font-black transition-colors"
                      style={{ 
                         padding: '0.4rem 0.8rem', 
                         borderRadius: '0.75rem', 
                         background: selectedCategoryId === cat.id ? 'rgba(59,130,246,0.25)' : 'rgba(255,255,255,0.1)',
                         color: selectedCategoryId === cat.id ? '#93c5fd' : '#9ca3af',
                         minWidth: '2.5rem',
                         textAlign: 'center'
                      }}
                    >
                      {availableCategoryCounts.get(cat.id) ?? cat.productCount}
                    </span>
                    {selectedCategoryId === cat.id && (
                      <motion.div layoutId="activeCat" className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            
            {/* Awesome Search Bar (Bulletproof Layout) */}
            <div style={{ position: 'relative', width: '100%', marginBottom: '80px', display: 'block', zIndex: 20 }}>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-blue-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-0 hover:opacity-100" />
              <div 
                className="relative flex items-center shadow-xl"
                style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', padding: '0.5rem', transition: 'all 0.3s ease' }}
              >
                 <FiSearch style={{ position: 'absolute', right: '1.5rem', color: '#9ca3af', fontSize: '1.5rem' }} />
                 <input
                   type="text"
                   style={{ width: '100%', background: 'transparent', border: 'none', color: 'white', paddingRight: '4rem', paddingLeft: '1.5rem', paddingTop: '1rem', paddingBottom: '1rem', fontSize: '1.125rem', fontWeight: 700, outline: 'none' }}
                   placeholder="ابحث عن مشروبات، سناكس، حلويات..."
                   value={search}
                   onChange={(e) => setSearch(e.target.value)}
                 />
              </div>
            </div>

            {prodLoading ? (
              <ProductSkeletonGrid />
            ) : prodError ? (
              <div className="text-center p-16 border border-white/10 rounded-3xl bg-white/[0.02] backdrop-blur-md">
                <p className="text-6xl mb-6">⚠️</p>
                <p className="text-white font-bold text-2xl mb-4">فشل تحميل المنيو</p>
                <p className="text-gray-400 mb-8 max-w-md mx-auto">
                  {productsError instanceof Error ? productsError.message : 'حدث خطأ غير معروف، يرجى المحاولة مرة أخرى.'}
                </p>
                <button type="button" onClick={() => refetchProducts()} className="px-8 py-4 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-500 transition-colors shadow-[0_0_20px_rgba(37,99,235,0.4)]">
                  إعادة المحاولة
                </button>
              </div>
            ) : filtered.length > 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
              >
                <AnimatePresence>
                  {filtered.map((product) => (
                    <motion.div 
                      key={product.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-32 border border-white/5 rounded-3xl bg-white/[0.02]"
              >
                <p className="text-6xl mb-6">🔍</p>
                <h4 className="text-white font-bold text-2xl mb-2">مفيش نتايج</h4>
                <p className="text-gray-500">جرب تبحث بكلمة تانية.</p>
              </motion.div>
            )}

            {/* Pagination */}
            {totalPages > 1 && filtered.length > 0 && (
              <div className="flex justify-center items-center gap-2 mt-16">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                       setPage(p);
                       window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg transition-all duration-300 ${
                      page === p 
                        ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)] border border-blue-500' 
                        : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

          </div>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
}
