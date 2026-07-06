import { useEffect, useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { ProgressRing } from '../components/ProgressRing';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { TrendingUp, Minus } from 'lucide-react';
import { analyzeBehavior } from '../api/aiEngine';
import { fetchBehaviorAnalysis } from '../api/behavior';

export function BehaviorAnalysis() {
  const [analysis, setAnalysis] = useState(null);
  const [breakdown, setBreakdown] = useState([]);
  const [patterns, setPatterns] = useState([]);
  const [tips, setTips] = useState([]);
  const [analysisError, setAnalysisError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const palette = ['#7B61FF', '#00D1FF', '#00C48C', '#FF5A5F', '#6B7280', '#FF9F1C'];
  const expenseData = breakdown.map((item, index) => ({
    name: item.category,
    value: Number(item.amount || 0),
    percentage: Number(item.percentage || 0),
    color: palette[index % palette.length],
  }));

  const userTypeLabel = useMemo(() => {
    switch (analysis?.behavior_type) {
      case 'spender':
        return 'منفق';
      case 'saver':
        return 'مدخر';
      case 'balanced':
      default:
        return 'متوازن';
    }
  }, [analysis]);

  const savingRate = Math.max(0, Math.min(100, Number(analysis?.saving_rate || 0)));
  const spendingRate = Math.max(0, Math.min(100, 100 - savingRate));
  const behaviorInsight = analysis?.insight || 'لا توجد توصية حالياً.';
  const behaviorDescription = analysis?.behavior_type === 'spender'
    ? 'أنت تميل للإنفاق المرتفع مقارنة بدخلك'
    : analysis?.behavior_type === 'saver'
      ? 'أنت تحقق ادخاراً ممتازاً شهرياً'
      : 'تحافظ على توازن جيد بين الإنفاق والادخار';
  const spendingLabel = spendingRate >= 70 ? 'أعلى من المتوسط' : spendingRate >= 40 ? 'ضمن المعدل الطبيعي' : 'منخفض';
  const savingLabel = savingRate >= 20 ? 'أعلى من المتوسط' : savingRate >= 10 ? 'ضمن المعدل الطبيعي' : 'منخفض';

  useEffect(() => {
    const loadAnalysis = async () => {
      setIsLoading(true);
      setAnalysisError('');
      try {
        const [behaviorData, analysisData] = await Promise.all([
          analyzeBehavior(),
          fetchBehaviorAnalysis(),
        ]);
        setAnalysis(behaviorData);
        setBreakdown(Array.isArray(analysisData.expense_breakdown) ? analysisData.expense_breakdown : []);
        setPatterns(Array.isArray(analysisData.patterns) ? analysisData.patterns : []);
        setTips(Array.isArray(analysisData.tips) ? analysisData.tips : []);
      } catch (loadError) {
        setAnalysisError(loadError.message || 'تعذر تحميل تحليل السلوك المالي');
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalysis();
  }, []);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl text-white mb-2">تحليل السلوك المالي</h1>
        <p className="text-white/70">فهم أعمق لعادات الإنفاق والادخار</p>
      </div>

      {analysisError ? (
        <div className="p-4 rounded-xl border border-[#FF5A5F] bg-[#FF5A5F]/10 text-[#1A1F36]">
          {analysisError}
        </div>
      ) : null}

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-4">
          <Card className="text-center">
            <h3 className="text-[#1A1F36] mb-4">معدل الإنفاق</h3>
            <ProgressRing progress={spendingRate} />
            <div className="mt-4 flex items-center justify-center gap-2 text-[#FF5A5F]">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">{spendingLabel}</span>
            </div>
          </Card>
        </div>

        <div className="col-span-4">
          <Card className="text-center">
            <h3 className="text-[#1A1F36] mb-4">معدل الادخار</h3>
            <ProgressRing progress={savingRate} />
            <div className="mt-4 flex items-center justify-center gap-2 text-[#00C48C]">
              <Minus className="w-4 h-4" />
              <span className="text-sm">{savingLabel}</span>
            </div>
          </Card>
        </div>

        <div className="col-span-4">
          <Card gradient hover className="text-center flex flex-col items-center justify-center h-full">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-4">
              <TrendingUp className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-white mb-2">نوع المستخدم</h3>
            <p className="text-white/90 text-2xl font-bold">{userTypeLabel}</p>
            <p className="text-white/70 text-sm mt-2">
              {isLoading ? 'جارٍ تحليل السلوك...' : behaviorDescription}
            </p>
          </Card>
        </div>

        <div className="col-span-12">
          <Card>
            <h3 className="text-[#1A1F36] mb-6">توزيع المصاريف حسب الفئة</h3>
            <div className="grid grid-cols-2 gap-8">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {expenseData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1A1F36',
                        border: 'none',
                        borderRadius: '12px',
                        color: '#ffffff',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-4">
                {expenseData.length === 0 ? (
                  <div className="p-4 bg-[#F3F4F6] rounded-xl text-[#6B7280]">
                    لا توجد بيانات مصاريف لعرضها.
                  </div>
                ) : expenseData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-[#F3F4F6] rounded-xl hover:bg-[#E5E7EB] transition-colors">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[#1A1F36]">{item.name}</span>
                    </div>
                    <div className="text-left">
                      <p className="text-[#1A1F36] font-medium">{item.value} ريال</p>
                      <p className="text-[#6B7280] text-sm">
                        {item.percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        <div className="col-span-6">
          <Card>
            <h3 className="text-[#1A1F36] mb-4">الأنماط الملحوظة</h3>
            <div className="space-y-3">
              {isLoading ? (
                <div className="p-4 bg-[#F3F4F6] rounded-lg text-[#6B7280]">جاري تحميل الأنماط...</div>
              ) : patterns.length === 0 ? (
                <div className="p-4 bg-[#F3F4F6] rounded-lg text-[#6B7280]">لا توجد أنماط متاحة.</div>
              ) : patterns.map((pattern, index) => (
                <div
                  key={`${pattern}-${index}`}
                  className="p-4 bg-[#7B61FF]/10 border-r-4 border-[#7B61FF] rounded-lg"
                >
                  <p className="text-[#1A1F36]">{pattern}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="col-span-6">
          <Card>
            <h3 className="text-[#1A1F36] mb-4">نصائح ذكية</h3>
            <div className="space-y-3">
              <div className="p-4 bg-[#F3F4F6] rounded-lg">
                <p className="text-[#1A1F36] text-sm">💡 {behaviorInsight}</p>
              </div>
              {isLoading ? (
                <div className="p-4 bg-[#F3F4F6] rounded-lg text-[#6B7280]">جاري تحميل النصائح...</div>
              ) : tips.length === 0 ? (
                <div className="p-4 bg-[#F3F4F6] rounded-lg text-[#6B7280]">لا توجد نصائح حالياً.</div>
              ) : tips.map((tip, index) => (
                <div key={`${tip}-${index}`} className="p-4 bg-[#F3F4F6] rounded-lg">
                  <p className="text-[#1A1F36] text-sm">💡 {tip}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
