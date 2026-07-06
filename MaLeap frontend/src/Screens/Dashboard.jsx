import { useEffect, useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { TrendingUp, TrendingDown, DollarSign, Wallet } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import heroImage from '../assets/Gemini_Generated_Image_d8pw15d8pw15d8pw.png';
import { fetchAiPrediction } from '../api/aiEngine';
import { fetchDashboardRecommendations, fetchDashboardSummary } from '../api/dashboard';
import { fetchUserProfile } from '../api/settings';
import { fetchExpenses, fetchIncome } from '../api/expenses';
import { FinancialHealthCard } from '../components/FinancialHealthCard';

export function Dashboard({ onNavigate }) {
  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState('');
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [predictionError, setPredictionError] = useState('');
  const [isPredictionLoading, setIsPredictionLoading] = useState(false);
  const [dashboardRecs, setDashboardRecs] = useState([]);
  const [recError, setRecError] = useState('');
  const [balanceChangeText, setBalanceChangeText] = useState('');
  const [expensesChangeText, setExpensesChangeText] = useState('');

  const predictionData = useMemo(() => {
    if (!prediction) {
      return [];
    }

    const predicted6Months = Number(prediction.predicted_balance_6_months || 0);
    const predicted1Month = Math.round(predicted6Months / 6);
    const predicted3Months = Math.round(predicted6Months / 2);

    return [
      { month: 'شهر 1', amount: predicted1Month },
      { month: 'شهر 3', amount: predicted3Months },
      { month: 'شهر 6', amount: predicted6Months },
    ];
  }, [prediction]);

  const getMonthParam = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}-01`;
  };

  const formatChangeText = (value) => {
    if (value == null || Number.isNaN(value)) {
      return 'لا توجد بيانات كافية';
    }
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(1)}% عن الشهر الماضي`;
  };


  useEffect(() => {
    const loadSummary = async () => {
      setIsSummaryLoading(true);
      setSummaryError('');
      try {
        const data = await fetchDashboardSummary();
        setSummary(data);
      } catch (loadError) {
        setSummaryError(loadError.message || 'تعذر تحميل ملخص لوحة التحكم');
      } finally {
        setIsSummaryLoading(false);
      }
    };

    const loadProfile = async () => {
      try {
        const data = await fetchUserProfile();
        setProfile(data);
      } catch {
        setProfile(null);
      }
    };

    const loadPrediction = async () => {
      setIsPredictionLoading(true);
      setPredictionError('');
      try {
        const data = await fetchAiPrediction();
        setPrediction(data);
      } catch (loadError) {
        setPredictionError(loadError.message || 'تعذر تحميل توقعات الذكاء الاصطناعي');
      } finally {
        setIsPredictionLoading(false);
      }
    };

    const loadRecommendations = async () => {
      setRecError('');
      try {
        const data = await fetchDashboardRecommendations();
        setDashboardRecs(data);
      } catch (loadError) {
        setRecError(loadError.message || 'تعذر تحميل توصيات الداشبورد');
      }
    };

    const loadMonthComparison = async () => {
      try {
        const now = new Date();
        const previous = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const currentMonth = getMonthParam(now);
        const previousMonth = getMonthParam(previous);

        const [currentExpenses, currentIncome, previousExpenses, previousIncome] = await Promise.all([
          fetchExpenses(currentMonth),
          fetchIncome(currentMonth),
          fetchExpenses(previousMonth),
          fetchIncome(previousMonth),
        ]);

        const sumExpenses = (items) => items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
        const currentExpensesTotal = sumExpenses(currentExpenses);
        const previousExpensesTotal = sumExpenses(previousExpenses);
        const currentIncomeTotal = Number(currentIncome || 0);
        const previousIncomeTotal = Number(previousIncome || 0);
        const currentBalance = currentIncomeTotal - currentExpensesTotal;
        const previousBalance = previousIncomeTotal - previousExpensesTotal;

        const expensesChange = previousExpensesTotal > 0
          ? ((currentExpensesTotal - previousExpensesTotal) / previousExpensesTotal) * 100
          : null;
        const balanceChange = previousBalance !== 0
          ? ((currentBalance - previousBalance) / Math.abs(previousBalance)) * 100
          : null;

        setExpensesChangeText(formatChangeText(expensesChange));
        setBalanceChangeText(formatChangeText(balanceChange));
      } catch {
        setExpensesChangeText('لا توجد بيانات كافية');
        setBalanceChangeText('لا توجد بيانات كافية');
      }
    };


    loadSummary();
    loadProfile();
    loadPrediction();
    loadRecommendations();
    loadMonthComparison();
  }, []);

  const greetingName = profile?.full_name?.trim();
  const welcomeMessage = greetingName
    ? `مرحبا ${greetingName}`
    : summary?.welcome_message || '!مستعد للقفزة النوعية لأموالك';

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl text-white mb-2">
            {welcomeMessage}
          </h1>
          <p className="text-white/70">إليك ملخص وضعك المالي اليوم</p>
        </div>
        <Button
          onClick={() => onNavigate?.('myexpenses')}
          className="flex items-center gap-2 px-6 py-3"
        >
          <Wallet className="w-5 h-5" />
          مصاريفي
        </Button>
      </div>

      <div className="relative overflow-hidden rounded-2xl">
        <img
          src={heroImage}
          alt="ماLeap Hero"
          className="w-full h-64 object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-r from-black/60 to-transparent flex items-center">
          <div className="p-8 flex items-center justify-between w-full">
            <div>
              <h3 className="text-white text-2xl mb-2">ابدأ رحلتك المالية</h3>
              <p className="text-white/90 text-base max-w-lg">
                أدخل راتبك ومصاريفك للحصول على تحليل دقيق وتوصيات مخصصة
              </p>
            </div>
            <Button
              onClick={() => onNavigate?.('myexpenses')}
              variant="primary"
              className="px-8 py-4 text-lg"
            >
              ابدأ الآن
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-4">
          <FinancialHealthCard />
        </div>

        <div className="col-span-4">
          <Card>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-[#6B7280] mb-1">الرصيد الحالي</p>
                <h2 className="text-[#1A1F36]">
                  {isSummaryLoading
                    ? '...'
                    : `${Number(summary?.current_balance_sar || 0).toFixed(0)} ريال`}
                </h2>
              </div>
              <div className="p-3 bg-[#00C48C]/10 rounded-xl">
                <DollarSign className="w-6 h-6 text-[#00C48C]" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-[#00C48C]">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">{balanceChangeText || 'جارٍ الحساب...'}</span>
            </div>
          </Card>
        </div>

        <div className="col-span-4">
          <Card>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-[#6B7280] mb-1">المصاريف الشهرية</p>
                <h2 className="text-[#1A1F36]">
                  {isSummaryLoading
                    ? '...'
                    : `${Number(summary?.total_expenses_sar || 0).toFixed(0)} ريال`}
                </h2>
              </div>
              <div className="p-3 bg-[#FF5A5F]/10 rounded-xl">
                <TrendingDown className="w-6 h-6 text-[#FF5A5F]" />
              </div>
            </div>
            <div className="flex items-center gap-2 text-[#FF5A5F]">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">{expensesChangeText || 'جارٍ الحساب...'}</span>
            </div>
          </Card>
        </div>

        <div className="col-span-8">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[#1A1F36]">التوقعات المالية - الأشهر القادمة</h3>
              <div className="px-3 py-1 bg-linear-to-r from-[#7B61FF] to-[#00D1FF] text-white rounded-lg text-sm">
                AI
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={predictionData}>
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
                  <defs>
                    <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#7B61FF" />
                      <stop offset="100%" stopColor="#00D1FF" />
                    </linearGradient>
                  </defs>
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="url(#lineGradient)"
                    strokeWidth={3}
                    dot={{ fill: '#7B61FF', r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            {predictionError ? (
              <p className="text-sm mt-2 text-[#FF5A5F]">{predictionError}</p>
            ) : (
              <p className="text-[#6B7280] text-sm mt-2">
                {isPredictionLoading
                  ? 'جارٍ تحميل التوقعات...'
                  : `الرصيد المتوقع بعد 6 أشهر: ${Number(prediction?.predicted_balance_6_months || summary?.prediction_6_months || 0).toFixed(0)} ريال`}
              </p>
            )}
          </Card>
        </div>

        <div className="col-span-4">
          <Card className="h-full">
            <h3 className="text-[#1A1F36] mb-4">التوصيات الذكية</h3>
            {summaryError ? (
              <p className="text-sm text-[#FF5A5F] mb-3">{summaryError}</p>
            ) : null}
            {recError ? (
              <p className="text-sm text-[#FF5A5F] mb-3">{recError}</p>
            ) : null}
            <div className="space-y-3">
              {dashboardRecs.length === 0 ? (
                <div className="p-3 bg-[#F3F4F6] rounded-lg text-[#6B7280] text-sm">
                  لا توجد توصيات حالياً.
                </div>
              ) : dashboardRecs.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3 bg-[#F3F4F6] rounded-lg hover:bg-[#E5E7EB] transition-colors"
                >
                    <p className="text-[#1A1F36] text-sm mb-2">{rec.title}</p>
                    {rec.description ? (
                      <p className="text-[#6B7280] text-xs mb-2">{rec.description}</p>
                    ) : null}

                    <div className="flex items-center justify-between text-xs text-[#6B7280] mb-3">
                      <span>
                        التوفير: {Number(rec.potential_savings ?? rec.savings ?? 0).toFixed(0)} ريال
                      </span>
                      <span>
                        نجاح: {Math.round(Number(rec.success_rate ?? rec.successRate ?? 0))}%
                      </span>
                    </div>

                    <Button variant="secondary" className="w-full py-2 text-sm">
                      تطبيق الآن
                    </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
