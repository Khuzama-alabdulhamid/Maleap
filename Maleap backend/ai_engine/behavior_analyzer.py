from behavior.models import FinancialBehaviorProfile
from expenses.models import MonthlyExpense, Income

def analyze_behavior(user):
    """
    تحليل سلوك المستخدم المالي وتحديد ما إذا كان منفقاً أو متوازناً أو مدخراً
    """
    # جلب البيانات
    income_objs = Income.objects.filter(user=user)
    expense_objs = MonthlyExpense.objects.filter(user=user)
    
    if not income_objs.exists() or not expense_objs.exists():
        return {
            "behavior_type": "balanced",
            "saving_rate": 0.0,
            "monthly_average_spending": 0.0,
            "insight": "ليس لديك بيانات كافية للتحليل"
        }
    
    # حساب المتوسطات
    total_income = sum([float(i.salary) for i in income_objs])
    total_expenses = sum([float(e.amount) for e in expense_objs])
    
    if total_income == 0:
        return {
            "behavior_type": "balanced",
            "saving_rate": 0.0,
            "monthly_average_spending": 0.0,
            "insight": "لا يوجد دخل مسجل"
        }
    
    saving_rate = ((total_income - total_expenses) / total_income) * 100
    monthly_average = total_expenses / max(len(expense_objs), 1)
    
    # تحديد نوع السلوك
    if saving_rate < 10:
        behavior_type = "spender"
        insight = "أنت منفق، حاول زيادة التوفير بنسبة 10%"
    elif saving_rate < 30:
        behavior_type = "balanced"
        insight = "أنت متوازن، استمر على هذا النهج"
    else:
        behavior_type = "saver"
        insight = "أنت مدخر ممتاز، فكر في الاستثمار الزائد"
    
    # حفظ أو تحديث ملف السلوك
    profile, _ = FinancialBehaviorProfile.objects.get_or_create(user=user)
    profile.behavior_type = behavior_type
    profile.saving_rate = saving_rate
    profile.monthly_average_spending = monthly_average
    profile.save()
    
    return {
        "behavior_type": behavior_type,
        "saving_rate": round(saving_rate, 2),
        "monthly_average_spending": round(monthly_average, 2),
        "insight": insight
    }