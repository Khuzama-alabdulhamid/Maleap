export function Card({ children, className = '', gradient = false }) {
  const baseClasses = 'rounded-2xl p-6';
  const bgClasses = gradient
    ? 'bg-gradient-to-br from-[#7B61FF] to-[#00D1FF] text-white'
    : 'bg-white shadow-lg';

  return (
    <div className={`${baseClasses} ${bgClasses} ${className}`}>
      {children}
    </div>
  );
}