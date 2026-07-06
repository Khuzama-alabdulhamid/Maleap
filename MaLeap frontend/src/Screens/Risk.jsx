import { useEffect, useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { ProgressRing } from '../components/ProgressRing';
import { AlertTriangle, TrendingDown, Clock, Shield } from 'lucide-react';
import { fetchRiskAlerts, fetchRiskAssessment, fetchRiskPlan } from '../api/risk';

export function Risk() {
  const [assessment, setAssessment] = useState({
    riskScore: 0,
    debtRatio: 0,
    savingsRatio: 0,
    lastAssessment: null,
  });
  const [alerts, setAlerts] = useState([]);
  const [planActions, setPlanActions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const normalizeRatio = (value) => {
    if (value == null || Number.isNaN(Number(value))) {
      return 0;
    }
    const numericValue = Number(value);
    return numericValue <= 1 ? numericValue * 100 : numericValue;
  };

  const loadRiskData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [assessmentData, alertsData, planData] = await Promise.all([
        fetchRiskAssessment(),
        fetchRiskAlerts(),
        fetchRiskPlan(),
      ]);
      setAssessment({
        riskScore: Number(assessmentData.risk_score || 0),
        debtRatio: normalizeRatio(assessmentData.debt_ratio),
        savingsRatio: normalizeRatio(assessmentData.savings_ratio),
        lastAssessment: assessmentData.last_assessment || null,
      });
      setAlerts(alertsData);
      setPlanActions(Array.isArray(planData.actions) ? planData.actions : []);
    } catch (loadError) {
      setError(loadError.message || 'تعذر تحميل بيانات المخاطر');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRiskData();
  }, []);

  const riskStatus = assessment.riskScore < 40 ? 'منخفض' : assessment.riskScore < 70 ? 'متوسط' : 'مرتفع';
  const riskColor = assessment.riskScore < 40 ? '#00C48C' : assessment.riskScore < 70 ? '#7B61FF' : '#FF5A5F';
  const healthScore = Math.max(0, 100 - assessment.riskScore);

  const riskFactors = useMemo(() => {
    const factors = [
      {
        title: 'نسبة الديون للدخل',
        value: assessment.debtRatio,
        color: assessment.debtRatio >= 60 ? '#FF5A5F' : assessment.debtRatio >= 30 ? '#7B61FF' : '#00C48C',
      },
      {
        title: 'نسبة الادخار',
        value: assessment.savingsRatio,
        color: assessment.savingsRatio < 10 ? '#FF5A5F' : assessment.savingsRatio < 20 ? '#7B61FF' : '#00C48C',
      },
    ];

    return factors.map((factor) => ({
      ...factor,
      value: Math.min(Math.max(factor.value, 0), 100),
      status: factor.value >= 60 ? 'مرتفع' : factor.value >= 30 ? 'متوسط' : 'جيد',
    }));
  }, [assessment.debtRatio, assessment.savingsRatio]);

  const monthsUntilRisk = assessment.riskScore >= 80 ? 2 : assessment.riskScore >= 60 ? 4 : assessment.riskScore >= 40 ? 6 : 10;
  const stabilityLabel = assessment.riskScore >= 70
    ? 'الوضع يحتاج مراجعة عاجلة'
    : assessment.riskScore >= 40
      ? 'الوضع قابل للتحسن'
      : 'الوضع مستقر نسبياً';
  const trendNote = assessment.riskScore >= 70
    ? 'إذا استمر النمط الحالي ستزداد المخاطر سريعاً'
    : assessment.riskScore >= 40
      ? 'إذا استمر النمط الحالي قد تظهر مخاطر خلال عدة أشهر'
      : 'إذا استمر النمط الحالي دون تعديل';
  const planStyles = {
    high: { color: '#FF5A5F', label: 'أولوية عالية' },
    medium: { color: '#FF9F1C', label: 'أولوية متوسطة' },
    low: { color: '#00C48C', label: 'أولوية منخفضة' },
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl text-white mb-2">تحليل المخاطر المالية</h1>
        <p className="text-white/70">تقييم شامل لمستوى المخاطر المالية</p>
      </div>

      {error ? (
        <div className="p-4 rounded-xl border border-[#FF5A5F] bg-[#FF5A5F]/10 text-[#1A1F36]">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-4">
          <Card className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5" style={{ color: riskColor }} />
              <h3 className="text-[#1A1F36]">مستوى المخاطر الكلي</h3>
            </div>
            <ProgressRing progress={assessment.riskScore} />
            <div className="mt-4">
              <p className="font-bold" style={{ color: riskColor }}>{riskStatus}</p>
              <p className="text-[#6B7280] text-sm mt-1">{stabilityLabel}</p>
            </div>
          </Card>
        </div>

        <div className="col-span-4">
          <Card className="h-full flex flex-col justify-center">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-[#FF5A5F]/10 rounded-xl">
                <Clock className="w-6 h-6 text-[#FF5A5F]" />
              </div>
              <div>
                <p className="text-[#6B7280] text-sm">الوقت حتى مشكلة مالية محتملة</p>
              </div>
            </div>
            <h2 className="text-[#1A1F36] text-3xl">
              {isLoading ? 'جارٍ التحليل...' : `${monthsUntilRisk} أشهر`}
            </h2>
            <p className="text-[#6B7280] text-sm mt-2">
              {trendNote}
            </p>
          </Card>
        </div>

        <div className="col-span-4">
          <Card className="h-full flex flex-col justify-center">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-[#00C48C]/10 rounded-xl">
                <Shield className="w-6 h-6 text-[#00C48C]" />
              </div>
              <div>
                <p className="text-[#6B7280] text-sm">درجة الصحة المالية</p>
              </div>
            </div>
            <h2 className="text-[#1A1F36] text-3xl">{healthScore}/100</h2>
            <p className="text-[#00C48C] text-sm mt-2">
              {healthScore >= 70 ? 'أداء جيد - استمر في التحسين' : 'تحسين مطلوب - ركز على الادخار'}
            </p>
          </Card>
        </div>

        <div className="col-span-12">
          <Card>
            <h3 className="text-[#1A1F36] mb-6">تفاصيل عوامل المخاطر</h3>
            <div className="grid grid-cols-2 gap-6">
              {riskFactors.map((factor, index) => (
                <div key={index} className="p-6 bg-[#F3F4F6] rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-[#1A1F36]">{factor.title}</h4>
                    <span
                      className="px-3 py-1 rounded-lg text-sm"
                      style={{
                        backgroundColor: factor.color + '20',
                        color: factor.color
                      }}
                    >
                      {factor.status}
                    </span>
                  </div>
                  <div className="relative h-3 bg-white rounded-full overflow-hidden">
                    <div
                      className="absolute h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${factor.value}%`,
                        backgroundColor: factor.color
                      }}
                    />
                  </div>
                  <p className="text-[#6B7280] text-sm mt-2">{factor.value.toFixed(0)}%</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="col-span-6">
          <Card>
            <h3 className="text-[#1A1F36] mb-4">التحذيرات النشطة</h3>
            <div className="space-y-3">
              {isLoading ? (
                <div className="p-4 bg-[#F3F4F6] rounded-lg text-[#6B7280]">جاري تحميل التحذيرات...</div>
              ) : alerts.length === 0 ? (
                <div className="p-4 bg-[#F3F4F6] rounded-lg text-[#6B7280]">لا توجد تحذيرات حالياً.</div>
              ) : (
                alerts.map((alert) => {
                  const alertColor = alert.type === 'critical'
                    ? '#FF5A5F'
                    : alert.type === 'high'
                      ? '#FF9F1C'
                      : alert.type === 'medium'
                        ? '#7B61FF'
                        : '#00C48C';
                  const Icon = alert.type === 'critical' ? AlertTriangle : TrendingDown;

                  return (
                    <div
                      key={alert.id}
                      className="p-4 border-r-4 rounded-lg"
                      style={{ backgroundColor: `${alertColor}20`, borderColor: alertColor }}
                    >
                      <div className="flex items-start gap-3">
                        <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: alertColor }} />
                        <div>
                          <p className="text-[#1A1F36] font-medium">{alert.title}</p>
                          <p className="text-[#6B7280] text-sm mt-1">{alert.description}</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        <div className="col-span-6">
          <Card gradient hover className="h-full">
            <h3 className="text-white mb-4">خطة تقليل المخاطر</h3>
            <div className="space-y-3">
              {isLoading ? (
                <div className="p-4 bg-white/10 rounded-lg backdrop-blur-sm text-white/80">
                  جاري تحميل الخطة...
                </div>
              ) : planActions.length === 0 ? (
                <div className="p-4 bg-white/10 rounded-lg backdrop-blur-sm text-white/80">
                  لا توجد خطة حالياً.
                </div>
              ) : (
                planActions.map((action, index) => {
                  const style = planStyles[action.priority] || planStyles.low;
                  return (
                    <div key={`${action.title}-${index}`} className="p-4 bg-white/10 rounded-lg backdrop-blur-sm">
                      <p className="text-white/90 font-medium mb-1">
                        {index + 1}. {action.title}
                      </p>
                      <p className="text-white/70 text-sm">{action.description}</p>
                      <p className="text-xs mt-2" style={{ color: style.color }}>
                        {style.label}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
