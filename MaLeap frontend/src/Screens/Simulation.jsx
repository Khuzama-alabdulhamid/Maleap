import { useEffect, useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Calculator, TrendingUp, TrendingDown } from 'lucide-react';
import { fetchSimulationHistory, simulateScenario } from '../api/simulation';

export function Simulation() {
  const [amount, setAmount] = useState('2000');
  const [decision, setDecision] = useState('expense');
  const [simulated, setSimulated] = useState(false);
  const [simulationResult, setSimulationResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const scenarioType = decision === 'expense' ? 'expense_increase' : 'investment';
  const impactColor = decision === 'expense' ? '#FF5A5F' : '#00C48C';
  const riskLabel = useMemo(() => {
    if (simulationResult?.risk_level) {
      return simulationResult.risk_level;
    }
    const riskScore = Number(simulationResult?.risk_score);
    if (!Number.isNaN(riskScore)) {
      return riskScore >= 70 ? 'مرتفع' : riskScore >= 40 ? 'متوسط' : 'منخفض';
    }
    const impact = Number(simulationResult?.impact_6_months || 0);
    if (impact < 0) {
      return 'مرتفع';
    }
    if (impact < 1000) {
      return 'متوسط';
    }
    return 'منخفض';
  }, [simulationResult]);

  const timelineData = useMemo(() => {
    if (!simulationResult) {
      return [];
    }

    return [
      { month: 'شهر 1', simulated: simulationResult.impact_1_month },
      { month: 'شهر 3', simulated: simulationResult.impact_3_months },
      { month: 'شهر 6', simulated: simulationResult.impact_6_months },
    ];
  }, [simulationResult]);

  const loadHistory = async () => {
    try {
      const data = await fetchSimulationHistory();
      setHistory(data);
    } catch (loadError) {
      setError(loadError.message || 'تعذر تحميل سجل المحاكاة');
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleSimulate = async () => {
    setIsLoading(true);
    setError('');
    try {
      const result = await simulateScenario({
        scenarioType,
        amount: parseFloat(amount) || 0,
        title: decision === 'expense' ? 'زيادة في المصاريف' : 'قرار استثماري',
        description: decision === 'expense'
          ? 'محاكاة تأثير زيادة المصاريف الشهرية'
          : 'محاكاة تأثير قرار استثماري شهري',
      });
      setSimulationResult(result);
      setSimulated(true);
      await loadHistory();
    } catch (simulateError) {
      setError(simulateError.message || 'تعذر تنفيذ المحاكاة');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl text-white mb-2">محاكاة القرارات المالية</h1>
        <p className="text-white/70">شاهد تأثير قراراتك قبل اتخاذها</p>
      </div>

      {error ? (
        <div className="p-4 rounded-xl border border-[#FF5A5F] bg-[#FF5A5F]/10 text-[#1A1F36]">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-5">
          <Card>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-gradient-to-r from-[#7B61FF] to-[#00D1FF] rounded-xl">
                <Calculator className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-[#1A1F36]">أدخل بيانات القرار</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[#1A1F36] mb-2">المبلغ (ريال)</label>
                <Input
                  type="number"
                  value={amount}
                  onChange={setAmount}
                  placeholder="أدخل المبلغ"
                />
              </div>

              <div>
                <label className="block text-[#1A1F36] mb-2">نوع القرار</label>
                <div className="space-y-2">
                  <button
                    onClick={() => setDecision('expense')}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-right ${
                      decision === 'expense'
                        ? 'border-[#FF5A5F] bg-[#FF5A5F]/10'
                        : 'border-gray-200 hover:border-[#FF5A5F]/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <TrendingDown className="w-5 h-5 text-[#FF5A5F]" />
                      <div className="flex-1">
                        <p className="text-[#1A1F36] font-medium">مصروف كبير</p>
                        <p className="text-[#6B7280] text-sm">شراء سيارة، سفر، إلخ</p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => setDecision('saving')}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-right ${
                      decision === 'saving'
                        ? 'border-[#00C48C] bg-[#00C48C]/10'
                        : 'border-gray-200 hover:border-[#00C48C]/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <TrendingUp className="w-5 h-5 text-[#00C48C]" />
                      <div className="flex-1">
                        <p className="text-[#1A1F36] font-medium">ادخار أو استثمار</p>
                        <p className="text-[#6B7280] text-sm">حفظ مبلغ، استثمار، إلخ</p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <Button onClick={handleSimulate} className="w-full">
                {isLoading ? 'جارٍ المحاكاة...' : 'ابدأ المحاكاة'}
              </Button>
            </div>
          </Card>
        </div>

        <div className="col-span-7">
          {simulated ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <h4 className="text-[#6B7280] mb-2">الرصيد بعد شهر</h4>
                  <p className="text-3xl font-bold" style={{ color: impactColor }}>
                    {simulationResult?.impact_1_month?.toFixed(0)} ريال
                  </p>
                </Card>

                <Card>
                  <h4 className="text-[#6B7280] mb-2">الرصيد بعد 6 أشهر</h4>
                  <p className="text-3xl font-bold" style={{ color: impactColor }}>
                    {simulationResult?.impact_6_months?.toFixed(0)} ريال
                  </p>
                </Card>
              </div>

              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[#1A1F36]">التوقعات على 6 أشهر</h3>
                  <div className="px-3 py-1 rounded-lg text-sm" style={{
                    backgroundColor: impactColor + '20',
                    color: impactColor
                  }}>
                    مستوى المخاطر: {riskLabel}
                  </div>
                </div>

                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={timelineData}>
                      <XAxis dataKey="month" stroke="#6B7280" />
                      <YAxis stroke="#6B7280" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1A1F36',
                          border: 'none',
                          borderRadius: '12px',
                          color: '#ffffff',
                        }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="simulated"
                        stroke={impactColor}
                        strokeWidth={3}
                        name="بعد القرار"
                        dot={{ fill: impactColor, r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card gradient hover>
                <h4 className="text-white mb-3">توصية الذكاء الاصطناعي</h4>
                <p className="text-white/90">
                  {decision === 'expense'
                    ? `قرار زيادة المصاريف بمبلغ ${amount} ريال سيؤثر على رصيدك المتوقع. راجع المصاريف لتجنب الضغط المالي.`
                    : `قرار ممتاز! استثمار ${amount} ريال شهرياً قد يحسن وضعك المالي تدريجياً.`}
                </p>
              </Card>
            </div>
          ) : (
            <Card className="h-full flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-r from-[#7B61FF] to-[#00D1FF] rounded-full flex items-center justify-center mx-auto mb-4 opacity-20">
                  <Calculator className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-[#1A1F36] mb-2">جاهز للمحاكاة</h3>
                <p className="text-[#6B7280]">أدخل بيانات القرار وابدأ المحاكاة لرؤية التأثير</p>
              </div>
            </Card>
          )}
        </div>
      </div>

      {history.length > 0 ? (
        <Card>
          <h3 className="text-[#1A1F36] mb-4">سجل المحاكاة</h3>
          <div className="space-y-3">
            {history.slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-[#F3F4F6] rounded-xl">
                <div>
                  <p className="text-[#1A1F36] font-medium">{item.title}</p>
                  <p className="text-[#6B7280] text-sm">{item.amount} ريال</p>
                </div>
                <div className="text-left">
                  <p className="text-[#1A1F36] text-sm">بعد 6 أشهر</p>
                  <p className="text-[#6B7280] text-sm">{item.impact_6_months.toFixed(0)} ريال</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
