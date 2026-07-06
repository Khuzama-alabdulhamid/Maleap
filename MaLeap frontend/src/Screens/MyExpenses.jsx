import { useCallback, useEffect, useState } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { DollarSign, TrendingDown, Plus, Trash2, Save } from 'lucide-react';
import {
  createExpense,
  deleteExpense,
  fetchExpenses as fetchExpensesApi,
  fetchIncome as fetchIncomeApi,
  saveIncome as saveIncomeApi,
  updateExpense as updateExpenseApi,
} from '../api/expenses';

const formatMonthToDate = (monthValue) => {
  if (!monthValue) return '';
  return `${monthValue}-01`;
};

const normalizeExpense = (expense) => ({
  id: expense.id?.toString() || Date.now().toString(),
  serverId: expense.id ?? null,
  name: expense.category_name || '',
  amount: expense.amount?.toString() || '0',
  categoryType: expense.category_type || 'general',
});

const getDefaultMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

export function MyExpenses() {
  const [salary, setSalary] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [deletedExpenseIds, setDeletedExpenseIds] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(getDefaultMonth);

  const loadData = useCallback(async () => {
    const month = formatMonthToDate(selectedMonth);

    if (!month) return;

    setIsLoading(true);
    setError('');

    try {
      const [fetchedExpenses, fetchedSalary] = await Promise.all([
        fetchExpensesApi(month),
        fetchIncomeApi(month),
      ]);

      setExpenses(fetchedExpenses.map(normalizeExpense));
      setDeletedExpenseIds([]);
      setSalary(fetchedSalary);
    } catch (loadError) {
      setError(loadError.message || 'خطأ');
    } finally {
      setIsLoading(false);
    }
  }, [selectedMonth]);

  useEffect(() => {
    if (selectedMonth) {
      const timer = window.setTimeout(() => {
        void loadData();
      }, 0);

      return () => window.clearTimeout(timer);
    }
  }, [loadData, selectedMonth]);


  const addExpenseCategory = () => {
    const newExpense = {
      id: Date.now().toString(),
      serverId: null,
      name: '',
      amount: '0',
      categoryType: 'general',
    };
    setExpenses([...expenses, newExpense]);
  };

  const removeExpenseCategory = (id) => {
    const target = expenses.find((exp) => exp.id === id);
    if (target?.serverId) {
      setDeletedExpenseIds((prev) => [...prev, target.serverId]);
    }
    setExpenses(expenses.filter(exp => exp.id !== id));
  };

  const updateExpense = (id, field, value) => {
    setExpenses(expenses.map(exp =>
      exp.id === id ? { ...exp, [field]: value } : exp
    ));
  };

  const saveIncome = async () => {
    const month = formatMonthToDate(selectedMonth);

    await saveIncomeApi({
      salary: parseFloat(salary) || 0,
      month,
    });
  };

  const saveNewExpenses = async () => {
    const month = formatMonthToDate(selectedMonth);
    const newExpenses = expenses.filter(expense => !expense.serverId);

    const createRequests = newExpenses.map((expense) => createExpense({
      categoryInput: expense.name?.trim() || '',
      categoryTypeInput: expense.categoryType || 'general',
      amount: parseFloat(expense.amount) || 0,
      month,
    }));

    try {
      await Promise.all(createRequests);
    } catch (saveError) {
      throw new Error('تعذر حفظ بعض المصاريف', { cause: saveError });
    }
  };

  const saveUpdatedExpenses = async () => {
    const month = formatMonthToDate(selectedMonth);
    const existingExpenses = expenses.filter((expense) => expense.serverId);
    const updateRequests = existingExpenses.map((expense) => updateExpenseApi({
      id: expense.serverId,
      categoryInput: expense.name?.trim() || '',
      categoryTypeInput: expense.categoryType || 'general',
      amount: parseFloat(expense.amount) || 0,
      month,
    }));

    try {
      await Promise.all(updateRequests);
    } catch (saveError) {
      throw new Error('تعذر تحديث بعض المصاريف', { cause: saveError });
    }
  };

  const saveDeletedExpenses = async () => {
    if (deletedExpenseIds.length === 0) return;

    try {
      await Promise.all(deletedExpenseIds.map((id) => deleteExpense(id)));
      setDeletedExpenseIds([]);
    } catch (saveError) {
      throw new Error('تعذر حذف بعض المصاريف', { cause: saveError });
    }
  };

  const handleSave = async () => {
    if (!selectedMonth) {
      setError('يرجى اختيار الشهر أولاً');
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      await saveIncome();
      await saveDeletedExpenses();
      await saveUpdatedExpenses();
      await saveNewExpenses();
      await loadData();
      // notify other components (e.g., FinancialHealthCard) to refresh
      try {
        window.dispatchEvent(new CustomEvent('financialHealthChanged'));
      } catch (e) {
        // noop
      }
    } catch (saveError) {
      setError(saveError.message || 'تعذر حفظ البيانات');
    } finally {
      setIsSaving(false);
    }
  };

  const totalExpenses = expenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0);
  const salaryValue = parseFloat(salary) || 0;
  const remaining = salaryValue - totalExpenses;
  const savingsPercentage = salaryValue ? ((remaining / salaryValue) * 100).toFixed(1) : '0.0';

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl text-white mb-2">مصاريفي</h1>
        <p className="text-white/70">أدخل راتبك ومصاريفك لتحليل دقيق لوضعك المالي</p>
      </div>

      {error ? (
        <div className="p-4 rounded-xl border border-[#FF5A5F] bg-[#FF5A5F]/10 text-[#1A1F36]">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8">
          <Card>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-linear-to-r from-[#7B61FF] to-[#00D1FF] rounded-xl">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-[#1A1F36]">الراتب الشهري</h3>
            </div>

            <div className="mb-8">
<div className="mb-4">
  <Input
    type="month"
    value={selectedMonth}
    onChange={setSelectedMonth}
    className="mb-3"
  />
</div>

<Input
  type="number"
  value={salary}
  onChange={setSalary}
  placeholder="أدخل راتبك الشهري"
  className="text-2xl"
/>
              <p className="text-[#6B7280] text-sm mt-2">
                أدخل إجمالي دخلك الشهري بالريال السعودي
              </p>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[#1A1F36]">المصاريف الشهرية</h3>
                <Button
                  variant="secondary"
                  onClick={addExpenseCategory}
                  disabled={isLoading || isSaving}
                  className="flex items-center gap-2 py-2 px-4"
                >
                  <Plus className="w-4 h-4" />
                  إضافة فئة
                </Button>
              </div>

              <div className="space-y-3">
                {expenses.map((expense) => (
                  <div key={expense.id} className="flex flex-wrap items-center gap-3 p-4 bg-[#F3F4F6] rounded-xl">
                    <TrendingDown className="w-5 h-5 text-[#FF5A5F] shrink-0" />

                    <input
                      type="text"
                      value={expense.name}
                      onChange={(e) => updateExpense(expense.id, 'name', e.target.value)}
                      placeholder="اسم الفئة"
                      className="flex-1 bg-white text-[#1A1F36] rounded-lg px-4 py-2 border border-gray-200 focus:border-[#7B61FF] focus:outline-none"
                      disabled={isLoading || isSaving}
                    />

                    <select
                      value={expense.categoryType || 'general'}
                      onChange={(e) => updateExpense(expense.id, 'categoryType', e.target.value)}
                      className="w-36 bg-white text-[#1A1F36] rounded-lg px-4 py-2 border border-gray-200 focus:border-[#7B61FF] focus:outline-none"
                      disabled={isLoading || isSaving}
                    >
                      <option value="general">general</option>
                      <option value="debt">debt</option>
                    </select>

                    <input
                      type="number"
                      value={expense.amount}
                      onChange={(e) => updateExpense(expense.id, 'amount', e.target.value)}
                      placeholder="0"
                      className="w-32 bg-white text-[#1A1F36] rounded-lg px-4 py-2 border border-gray-200 focus:border-[#7B61FF] focus:outline-none text-left"
                      disabled={isLoading || isSaving}
                    />

                    <span className="text-[#6B7280] shrink-0">ريال</span>

                    <button
                      onClick={() => removeExpenseCategory(expense.id)}
                      className="p-2 text-[#FF5A5F] hover:bg-[#FF5A5F]/10 rounded-lg transition-colors shrink-0"
                      disabled={isLoading || isSaving}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-linear-to-r from-[#7B61FF]/10 to-[#00D1FF]/10 rounded-xl border-2 border-[#7B61FF]/20">
                <div className="flex items-center justify-between">
                  <span className="text-[#1A1F36] font-medium">إجمالي المصاريف</span>
                  <span className="text-2xl font-bold text-[#1A1F36]">{totalExpenses.toFixed(2)} ريال</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Button
                className="flex-1 flex items-center justify-center gap-2"
                onClick={handleSave}
                disabled={isLoading || isSaving}
              >
                <Save className="w-5 h-5" />
                {isSaving ? 'جارٍ الحفظ...' : 'حفظ البيانات'}
              </Button>
              <Button variant="secondary" className="px-6" disabled={isLoading || isSaving}>
                إلغاء
              </Button>
            </div>
          </Card>
        </div>

        <div className="col-span-4 space-y-6">
          <Card gradient hover>
            <h3 className="text-white mb-4">ملخص سريع</h3>
            <div className="space-y-4">
              <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                <p className="text-white/70 text-sm mb-1">الراتب الشهري</p>
                <p className="text-white text-2xl font-bold">{salaryValue.toFixed(2)} ريال</p>
              </div>

              <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                <p className="text-white/70 text-sm mb-1">إجمالي المصاريف</p>
                <p className="text-white text-2xl font-bold">{totalExpenses.toFixed(2)} ريال</p>
              </div>

              <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                <p className="text-white/70 text-sm mb-1">المتبقي</p>
                <p className={`text-2xl font-bold ${remaining >= 0 ? 'text-white' : 'text-[#FF5A5F]'}`}>
                  {remaining.toFixed(2)} ريال
                </p>
              </div>

              <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                <p className="text-white/70 text-sm mb-1">نسبة الادخار</p>
                <p className="text-white text-2xl font-bold">{savingsPercentage}%</p>
              </div>
            </div>
          </Card>

          <Card>
            <h4 className="text-[#1A1F36] mb-3">نصيحة ذكية</h4>
            {remaining < 0 ? (
              <div className="p-3 bg-[#FF5A5F]/10 border-r-4 border-[#FF5A5F] rounded-lg">
                <p className="text-[#1A1F36] text-sm">
                  ⚠️ مصاريفك أعلى من دخلك! حاول تقليل بعض الفئات لتحقيق التوازن المالي
                </p>
              </div>
            ) : remaining < salaryValue * 0.2 ? (
              <div className="p-3 bg-[#7B61FF]/10 border-r-4 border-[#7B61FF] rounded-lg">
                <p className="text-[#1A1F36] text-sm">
                  💡 نسبة الادخار منخفضة. حاول رفعها إلى 20% على الأقل لتحقيق أهدافك المالية
                </p>
              </div>
            ) : (
              <div className="p-3 bg-[#00C48C]/10 border-r-4 border-[#00C48C] rounded-lg">
                <p className="text-[#1A1F36] text-sm">
                  ✅ ممتاز! أنت تحافظ على توازن جيد بين المصاريف والادخار
                </p>
              </div>
            )}
          </Card>

          <Card>
            <h4 className="text-[#1A1F36] mb-3">أكبر 3 مصاريف</h4>
            <div className="space-y-2">
              {[...expenses]
                .sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount))
                .slice(0, 3)
                .map((exp, index) => (
                  <div key={exp.id} className="flex items-center justify-between p-3 bg-[#F3F4F6] rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 bg-linear-to-r from-[#7B61FF] to-[#00D1FF] text-white rounded-full flex items-center justify-center text-xs">
                        {index + 1}
                      </span>
                      <span className="text-[#1A1F36] text-sm">{exp.name || 'غير محدد'}</span>
                    </div>
                    <span className="text-[#6B7280] text-sm">{parseFloat(exp.amount).toFixed(0)} ريال</span>
                  </div>
                ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
