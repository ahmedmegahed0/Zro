import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { FiArrowRight, FiArrowDown, FiPlus, FiShield } from 'react-icons/fi';
import { SiPlaystation } from 'react-icons/si';

import PageWrapper from '@/components/layout/PageWrapper';
import CategoryCard from '@/components/categories/CategoryCard';
import { CategorySkeletonGrid } from '@/components/ui/Skeletons';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

import { getAllCategories, createCategory, updateCategory, deleteCategory } from '@/api/categoriesApi';
import { getAllProducts } from '@/api/productsApi';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/hooks/useToast';
import { Category } from '@/types/category';
import heroImage from '@/assets/hero_ps_controller.png';

// ─── Schemas ──────────────────────────────────────────────────
const catSchema = z.object({ name: z.string().min(1, 'Name is required') });
type CatForm = z.infer<typeof catSchema>;

// ─── Animated Background Blobs ─────────────────────────────
function HeroBackground() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.03, backgroundImage: 'linear-gradient(var(--border-card) 1px, transparent 1px), linear-gradient(90deg, var(--border-card) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <motion.div
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.15, 0.25, 0.15],
          rotate: [0, 90, 0]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        style={{
          position: 'absolute',
          top: '-10%',
          right: '-5%',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, var(--accent-blue) 0%, transparent 60%)',
          filter: 'blur(80px)'
        }}
      />
      <motion.div
        animate={{ 
          scale: [1, 1.3, 1],
          opacity: [0.1, 0.2, 0.1],
          x: [0, -50, 0]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: 'absolute',
          bottom: '-20%',
          left: '10%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, var(--accent-red) 0%, transparent 70%)',
          filter: 'blur(100px)'
        }}
      />
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { showToast } = useToast();
  const { user } = useAuthStore();
  const isAdmin = user?.isAdmin ?? false;

  // ─── Category CRUD state ──────────────────────────────────
  const [catCreateOpen, setCatCreateOpen] = useState(false);
  const [catEditTarget, setCatEditTarget] = useState<Category | null>(null);
  const [catDeleteTarget, setCatDeleteTarget] = useState<Category | null>(null);

  // ─── Queries ──────────────────────────────────────────────
  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    isError: categoriesIsError,
    error: categoriesError,
    refetch: refetchCategories,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getAllCategories(1, 50),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const { data: availableProductsData } = useQuery({
    queryKey: ['home-available-products'],
    queryFn: () => getAllProducts({ isAvailable: true, pageSize: 1000 }),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const availableCategoryCounts = new Map<number, number>();
  availableProductsData?.data?.forEach((product) => {
    availableCategoryCounts.set(product.categoryId, (availableCategoryCounts.get(product.categoryId) ?? 0) + 1);
  });

  const displayCategories = categoriesData?.data?.map((cat) => ({
    ...cat,
    productCount: availableCategoryCounts.get(cat.id) ?? cat.productCount,
  })) ?? [];

  // Navigate to /menu pre-filtered by category
  function handleCategoryClick(id: number) {
    navigate(`/menu?categoryId=${id}`);
  }

  // ─── Category forms ────────────────────────────────────────
  const catCreateForm = useForm<CatForm>({ resolver: zodResolver(catSchema) });
  const catEditForm = useForm<CatForm>({ resolver: zodResolver(catSchema) });

  const catCreateMut = useMutation({
    mutationFn: (d: CatForm) => createCategory(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['categories'] }); setCatCreateOpen(false); catCreateForm.reset(); showToast('تم إنشاء القسم!', 'success'); },
    onError: (e: any) => showToast(e?.response?.data?.message ?? 'Failed', 'error'),
  });
  const catUpdateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: CatForm }) => updateCategory(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['categories'] }); setCatEditTarget(null); showToast('تم تحديث القسم!', 'success'); },
    onError: (e: any) => showToast(e?.response?.data?.message ?? 'Failed', 'error'),
  });
  const catDeleteMut = useMutation({
    mutationFn: (id: number) => deleteCategory(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['categories'] }); setCatDeleteTarget(null); showToast('تم حذف القسم.', 'success'); },
    onError: (e: any) => showToast(e?.response?.data?.message ?? 'Failed', 'error'),
  });

  function openCatEdit(cat: Category, e: React.MouseEvent) {
    e.stopPropagation();
    setCatEditTarget(cat);
    catEditForm.setValue('name', cat.name);
  }

  return (
    <PageWrapper>

      {/* ─── ADMIN BANNER ─────────────────────────────── */}
      {isAdmin && (
        <div style={{
          background: 'linear-gradient(90deg, rgba(0,112,243,0.12), rgba(0,112,243,0.06))',
          borderBottom: '1px solid var(--border-accent)',
          padding: '0.6rem 0',
        }}>
          <div className="page-container" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-blue)', fontSize: '0.8rem', fontWeight: 600 }}>
              <FiShield size={14} /> وضع الأدمن - حط الماوس على الكروت للتعديل أو الحذف
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => setCatCreateOpen(true)} className="btn-glow btn-ghost" style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FiPlus size={12} /> إضافة قسم
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── HERO ─────────────────────────────────────── */}
      <section style={{ 
        position: 'relative', 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        overflow: 'hidden',
        backgroundImage: `url(${heroImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}>
        {/* Dark overlay for readability and cinematic feel */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[4px] z-0" />
        
        {/* Subtle gradient overlay for extra depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-base)] via-transparent to-transparent z-0" />

        <div className="page-container w-full h-full flex flex-col justify-center items-center text-center" style={{ position: 'relative', zIndex: 1, paddingTop: '8rem', paddingBottom: '4rem' }}>
          <div className="flex flex-col items-center max-w-3xl">
            
            <motion.div 
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full mb-6 border border-white/10 glass-panel"
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.1 }}
            >
              <SiPlaystation className="text-[var(--accent-blue)] text-lg" />
              <span className="text-sm font-bold tracking-wider text-white/90">عيش التجربة لمستوى تاني</span>
            </motion.div>
            
            <h1 className="font-display font-black leading-[1.2] tracking-tight mb-4" style={{ fontSize: 'clamp(3rem, 6vw, 6.5rem)' }}>
              <span className="block text-white mb-2">ارتقِ بمستوى</span>
              <span style={{ 
                background: 'linear-gradient(135deg, var(--accent-blue) 0%, #00d2ff 100%)', 
                WebkitBackgroundClip: 'text', 
                WebkitTextFillColor: 'transparent',
                display: 'inline-block'
              }}>لعبك</span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl leading-relaxed font-medium">
              كل ماتش عندنا له طعم تاني. اتفرج على المنيو المميز وسند طاقتك بأحسن أكل ومشروبات في <strong className="text-white font-bold">ZERO PlayStation Café</strong>.
            </p>
            
            <motion.div 
              className="flex flex-wrap justify-center gap-5"
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.3 }}
            >
              <a href="#categories" onClick={(e) => { e.preventDefault(); document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' }); }} className="btn-glow btn-primary text-base px-8 py-3.5">
                استكشف المنيو <FiArrowDown className="mr-2" />
              </a>
              <Link to="/menu" className="glass-panel text-white hover:text-white transition-all px-8 py-3.5 rounded-lg font-bold flex items-center justify-center border border-white/10 hover:border-white/30 hover:bg-white/10">
                المنيو الكامل <FiArrowRight className="mr-2 rotate-180" />
              </Link>
            </motion.div>
            
          </div>
        </div>
        
        <motion.div 
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
          animate={{ y: [0, 8, 0] }} 
          transition={{ duration: 1.8, repeat: Infinity }}
        >
          <div className="w-8 h-12 rounded-full border-2 border-white/20 flex justify-center pt-2 glass-panel">
            <div className="w-1.5 h-3 bg-white/50 rounded-full animate-bounce" />
          </div>
        </motion.div>
      </section>

      {/* ─── CATEGORIES ───────────────────────────────── */}
      <section id="categories" className="section relative overflow-hidden">
        {/* Background glows */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="page-container relative z-10">
          <div style={{ marginBottom: '4rem', textAlign: 'center' }}>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-5xl font-black mb-4 font-display">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">أقسام</span> المنيو
              </h2>
              <p className="text-gray-400 max-w-lg mx-auto text-lg">اختار القسم اللي يعجبك واستكشف ألذ الأصناف والمشروبات اللي مجهزينها عشانك.</p>
            </motion.div>
          </div>

          {categoriesLoading ? (
            <CategorySkeletonGrid />
          ) : categoriesIsError ? (
            <div style={{ maxWidth: '640px', margin: '0 auto', padding: '1.5rem', border: '1px solid var(--border-card)', borderRadius: '16px', background: 'var(--bg-card)', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: '0.5rem' }}>الأقسام مش متاحة دلوقتي.</p>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>{categoriesError instanceof Error ? categoriesError.message : 'جرب تاني بعد شوية.'}</p>
              <button type="button" onClick={() => refetchCategories()} className="btn-glow btn-primary">إعادة المحاولة</button>
            </div>
          ) : categoriesData?.data && categoriesData.data.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {displayCategories.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  category={cat}
                  isSelected={false}
                  onClick={() => handleCategoryClick(cat.id)}
                  // Admin actions (only passed when user is admin)
                  {...(isAdmin && {
                    onEdit: (e) => openCatEdit(cat, e),
                    onDelete: (e) => { e.stopPropagation(); setCatDeleteTarget(cat); },
                  })}
                />
              ))}
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>مفيش أقسام متاحة دلوقتي.</p>
          )}
        </div>
      </section>



      {/* ══════════════════════════════════════════════════
          ADMIN MODALS
      ══════════════════════════════════════════════════ */}

      {/* Create Category */}
      <Modal open={catCreateOpen} onClose={() => { setCatCreateOpen(false); catCreateForm.reset(); }} title="قسم جديد">
        <form onSubmit={catCreateForm.handleSubmit((d) => catCreateMut.mutate(d))}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="label">اسم القسم</label>
            <input {...catCreateForm.register('name')} className={`input ${catCreateForm.formState.errors.name ? 'error' : ''}`} placeholder="مثال: برجر، مشروبات…" autoFocus />
            {catCreateForm.formState.errors.name && <p className="error-message">{catCreateForm.formState.errors.name.message}</p>}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => { setCatCreateOpen(false); catCreateForm.reset(); }} className="btn-glow btn-ghost">إلغاء</button>
            <button type="submit" className="btn-glow btn-primary" disabled={catCreateMut.isPending}>{catCreateMut.isPending ? 'جاري الإنشاء…' : 'إنشاء'}</button>
          </div>
        </form>
      </Modal>

      {/* Edit Category */}
      <Modal open={!!catEditTarget} onClose={() => setCatEditTarget(null)} title={`تعديل: ${catEditTarget?.name}`}>
        <form onSubmit={catEditForm.handleSubmit((d) => catUpdateMut.mutate({ id: catEditTarget!.id, data: d }))}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="label">اسم القسم</label>
            <input {...catEditForm.register('name')} className={`input ${catEditForm.formState.errors.name ? 'error' : ''}`} autoFocus />
            {catEditForm.formState.errors.name && <p className="error-message">{catEditForm.formState.errors.name.message}</p>}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setCatEditTarget(null)} className="btn-glow btn-ghost">إلغاء</button>
            <button type="submit" className="btn-glow btn-primary" disabled={catUpdateMut.isPending}>{catUpdateMut.isPending ? 'جاري الحفظ…' : 'حفظ التعديلات'}</button>
          </div>
        </form>
      </Modal>

      {/* Delete Category */}
      <ConfirmDialog
        open={!!catDeleteTarget}
        onClose={() => setCatDeleteTarget(null)}
        onConfirm={() => catDeleteTarget && catDeleteMut.mutate(catDeleteTarget.id)}
        message={`هل أنت متأكد إنك عايز تحذف القسم "${catDeleteTarget?.name}"؟ العملية دي لا يمكن التراجع عنها.`}
        isLoading={catDeleteMut.isPending}
      />
    </PageWrapper>
  );
}


