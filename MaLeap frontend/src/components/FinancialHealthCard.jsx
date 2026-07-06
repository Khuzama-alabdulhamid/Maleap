import { useEffect, useMemo, useState } from 'react';
import { Brain } from 'lucide-react';
import { fetchFinancialHealth } from '../api/dashboard';

export function FinancialHealthCard() {
  const [health, setHealth] = useState(null);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadHealth = async () => {
      setIsLoading(true);
      setError('');
      try {
        const data = await fetchFinancialHealth();
        setHealth(data);
        setProgress(0);
        setTimeout(() => {
          const score = Number(data.financial_health_score ?? 0);
          setProgress(Math.max(0, Math.min(100, score)));
        }, 60);
      } catch (loadError) {
        setError(loadError.message || 'تعذر تحميل البيانات');
      } finally {
        setIsLoading(false);
      }
    };

    loadHealth();

    const handler = () => {
      void loadHealth();
    };

    window.addEventListener('financialHealthChanged', handler);
    return () => window.removeEventListener('financialHealthChanged', handler);
  }, []);

  const score = Number(health?.financial_health_score ?? 0);
  const normalizedScore = Math.max(0, Math.min(100, score));
  const statusLabel = health?.status || (normalizedScore >= 80 ? 'ممتاز' : normalizedScore >= 60 ? 'جيد' : 'خطر');
  const statusColor = normalizedScore >= 80 ? '#00C48C' : normalizedScore >= 60 ? '#7B61FF' : '#FF5A5F';

  const normalizeRatio = (value) => {
    const numericValue = Number(value ?? 0);
    if (Number.isNaN(numericValue)) {
      return 0;
    }
    return numericValue <= 1 ? numericValue * 100 : numericValue;
  };

  const savingsRatio = normalizeRatio(health?.savings_ratio);
  const debtRatio = normalizeRatio(health?.debt_ratio);

  const radius = 64;
  const stroke = 10;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  const statusBadgeClass = useMemo(() => (
    normalizedScore >= 80
      ? 'bg-[#00C48C]/15 text-[#00C48C]'
      : normalizedScore >= 60
        ? 'bg-[#7B61FF]/15 text-[#7B61FF]'
        : 'bg-[#FF5A5F]/15 text-[#FF5A5F]'
  ), [normalizedScore]);

  if (isLoading) {
    return (
      <div className="rounded-2xl p-6 bg-gradient-to-br from-[#7B61FF]/15 to-[#00D1FF]/15 shadow-xl border border-white/40 animate-pulse">
        <div className="h-6 w-40 bg-white/50 rounded-full mb-6" />
        <div className="h-40 w-40 bg-white/30 rounded-full mx-auto mb-6" />
        <div className="h-6 w-24 bg-white/40 rounded-full mx-auto mb-6" />
        <div className="space-y-4">
          <div className="h-4 w-full bg-white/30 rounded-full" />
          <div className="h-4 w-full bg-white/30 rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl p-6 bg-gradient-to-br from-[#7B61FF]/15 to-[#00D1FF]/15 shadow-xl border border-white/40 hover:shadow-2xl transition-shadow text-white">
      <h3 className="font-semibold mb-6">الصحة المالية</h3>

      {error ? (
        <div className="p-4 rounded-xl border border-[#FF5A5F] bg-[#FF5A5F]/10 text-[#1A1F36]">
          {error}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-center mb-5">
            <div className="relative">
              <svg width="160" height="160" className="-rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke="#E5E7EB"
                  strokeWidth={stroke}
                  fill="none"
                />
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke={statusColor}
                  strokeWidth={stroke}
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-3xl font-bold">{normalizedScore.toFixed(0)}</div>
                <div className="text-xs text-white/70">الصحة المالية</div>
              </div>
            </div>
          </div>

          <div className="flex justify-center mb-6">
            <span className={`px-4 py-1 rounded-full text-sm font-medium ${statusBadgeClass}`}>
              {statusLabel}
            </span>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span>نسبة الادخار</span>
                <span className="text-white/70">{savingsRatio.toFixed(0)}%</span>
              </div>
              <div className="h-2 bg-white/60 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{ width: `${Math.min(Math.max(savingsRatio, 0), 100)}%`, backgroundColor: '#00C48C' }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span>نسبة الديون</span>
                <span className="text-white/70">{debtRatio.toFixed(0)}%</span>
              </div>
              <div className="h-2 bg-white/60 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{ width: `${Math.min(Math.max(debtRatio, 0), 100)}%`, backgroundColor: '#FF5A5F' }}
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-r from-white/70 to-white/40 border border-white/60">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-white">
                <Brain className="w-4 h-4 text-[#7B61FF]" />
              </div>
              <p className="text-[#1A1F36] text-sm leading-relaxed">
                {health?.insight || 'تحقق من تفاصيل حسابك لمعرفة المزيد.'}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
