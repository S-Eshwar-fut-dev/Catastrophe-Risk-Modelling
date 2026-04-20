export default function SkeletonLoader({ lines = 3, className = '' }) {
  return (
    <div className={className}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="skeleton skeleton-text"
          style={{ width: `${60 + Math.random() * 35}%`, animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}
