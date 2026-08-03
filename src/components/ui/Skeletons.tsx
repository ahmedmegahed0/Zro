interface Props {
  className?: string;
  style?: React.CSSProperties;
}

export function SkeletonCard({ className = '', style }: Props) {
  return (
    <div
      className={`skeleton rounded-2xl ${className}`}
      style={{ height: '320px', ...style }}
    />
  );
}

export function SkeletonLine({ width = '100%', height = '16px' }: { width?: string; height?: string }) {
  return (
    <div className="skeleton" style={{ width, height, borderRadius: '4px' }} />
  );
}

export function ProductSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="card overflow-hidden">
          <div className="skeleton" style={{ height: '200px' }} />
          <div className="p-4 flex flex-col gap-3">
            <SkeletonLine />
            <SkeletonLine width="60%" />
            <SkeletonLine width="40%" height="24px" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CategorySkeletonGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
      {Array.from({ length: 8 }).map((_, i) => (
        <SkeletonCard key={i} style={{ height: '160px' }} />
      ))}
    </div>
  );
}
