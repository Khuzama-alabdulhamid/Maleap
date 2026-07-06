export function Input({ placeholder, value, onChange, type = 'text', icon, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      {icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7280]">
          {icon}
        </div>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className={`w-full bg-[#2A2F46] text-white rounded-xl px-4 py-3 ${icon ? 'pl-12' : ''} border border-white/10 focus:border-[#7B61FF] focus:outline-none transition-all`}
      />
    </div>
  );
}
