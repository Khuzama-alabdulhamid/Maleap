export function Button({ children, onClick, variant = 'primary', className = '' }) {
  const baseClasses = 'px-6 py-3 rounded-xl transition-all duration-300 hover:scale-95 active:scale-90';
  const variantClasses = variant === 'primary'
    ? 'bg-gradient-to-r from-[#7B61FF] to-[#00D1FF] text-white hover:shadow-[0_0_20px_rgba(123,97,255,0.5)]'
    : 'border-2 border-[#7B61FF] text-[#7B61FF] hover:bg-[#7B61FF] hover:text-white';

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variantClasses} ${className}`}
    >
      {children}
    </button>
  );
}
