import { useEffect, useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Lightbulb, TrendingUp, DollarSign, Target, CheckCircle, AlertTriangle } from 'lucide-react';
import { fetchRecommendations } from '../api/recommendations';

export function Recommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const typeStyleMap = {
    saving: { icon: Target, color: '#00C48C' },
    spending: { icon: DollarSign, color: '#FF5A5F' },
    investment: { icon: TrendingUp, color: '#7B61FF' },
    debt: { icon: CheckCircle, color: '#00D1FF' },
    warning: { icon: AlertTriangle, color: '#FF9F1C' },
  };

  const loadRecommendations = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchRecommendations();
      const normalized = data.map((rec, index) => ({
        id: rec.id ?? `${rec.type || 'rec'}-${index}`,
        title: rec.title || 'توصية جديدة',
        description: rec.description || '',
        type: rec.type || 'saving',
        savings: Number(rec.potential_savings || 0),
        successRate: Number(rec.success_rate ?? 0),
      }));
      setRecommendations(normalized);
    } catch (loadError) {
      setError(loadError.message || 'تعذر تحميل التوصيات');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const t = window.setTimeout(() => { void loadRecommendations(); }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const totalSavings = useMemo(() => {
    return recommendations.reduce((sum, rec) => sum + (rec.savings || 0), 0);
  }, [recommendations]);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl text-white mb-2">التوصيات الذكية</h1>
        <p className="text-white/70">نصائح مخصصة لتحسين وضعك المالي</p>
      </div>

      {error ? (
        <div className="p-4 rounded-xl border border-[#FF5A5F] bg-[#FF5A5F]/10 text-[#1A1F36]">
          {error}
        </div>
      ) : null}

      <Card gradient hover>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-white/20 rounded-2xl">
              <Lightbulb className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-white text-xl">
                {isLoading ? 'جاري تحميل التوصيات...' : `لديك ${recommendations.length} توصيات جديدة`}
              </h3>
              <p className="text-white/80 text-sm">
                تطبيق هذه التوصيات يمكن أن يوفر لك {totalSavings.toFixed(0)} ريال شهرياً
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-white/70 text-sm">التوفير السنوي المتوقع</p>
            <h2 className="text-white text-3xl">{(totalSavings * 12).toFixed(0)} ريال</h2>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6">
        {isLoading ? (
          <Card hover>
            <div className="p-6 text-center text-[#6B7280]">جاري تحميل التوصيات...</div>
          </Card>
        ) : recommendations.length === 0 ? (
          <Card hover>
            <div className="p-6 text-center text-[#6B7280]">لا توجد توصيات حالياً.</div>
          </Card>
        ) : (
          recommendations.map((rec) => {
            const style = typeStyleMap[rec.type] || typeStyleMap.saving;
            const Icon = style.icon;
            const difficulty = rec.type === 'warning' ? 'عاجل' : 'سهل';
            const impact = rec.savings >= 1000 ? 'عالي' : rec.savings >= 300 ? 'متوسط' : 'منخفض';
            const successRate = Number.isFinite(rec.successRate) && rec.successRate > 0
              ? rec.successRate
              : Math.min(95, Math.max(55, Math.round(60 + (rec.savings / 100))));
          return (
            <Card key={rec.id} hover>
              <div className="flex items-start gap-6">
                <div
                  className="p-4 rounded-2xl shrink-0"
                  style={{ backgroundColor: style.color + '20' }}
                >
                  <Icon className="w-8 h-8" style={{ color: style.color }} />
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-[#1A1F36] text-xl">{rec.title}</h3>
                    <div className="flex gap-2">
                      <span className="px-3 py-1 bg-[#F3F4F6] rounded-lg text-[#1A1F36] text-sm">
                        {difficulty}
                      </span>
                      <span
                        className="px-3 py-1 rounded-lg text-sm"
                        style={{
                          backgroundColor: style.color + '20',
                          color: style.color
                        }}
                      >
                        تأثير {impact}
                      </span>
                    </div>
                  </div>

                  <p className="text-[#6B7280] mb-4">{rec.description}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      {rec.savings > 0 && (
                        <div>
                          <p className="text-[#6B7280] text-sm">التوفير الشهري</p>
                          <p className="text-[#1A1F36] font-medium">{rec.savings} ريال</p>
                        </div>
                      )}
                      <div>
                        <p className="text-[#6B7280] text-sm">نسبة النجاح</p>
                        <p className="text-[#1A1F36] font-medium">{successRate}%</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button variant="secondary">تفاصيل</Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
            );
          })
        )}
      </div>

      {/* Applied recommendations removed as per request */}
    </div>
  );
}
