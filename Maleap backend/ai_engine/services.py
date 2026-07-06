import numpy as np
from datetime import datetime, timedelta
from expenses.models import MonthlyExpense, Income

def predict_future_balance(user, months_ahead=6):
    """
    نموذج ذكاء بسيط لتوقع الرصيد القادم بناءً على متوسط الإنفاق السابق.
    """
    # 1. جلب آخر 6 أشهر من المصروفات
    current_date = datetime.now()
    expenses = MonthlyExpense.objects.filter(user=user, month__gte=current_date - timedelta(days=180))
    
    if not expenses.exists():
        # لا توجد بيانات كافية
        return 0.0, 0, 0.0

    # 2. حساب متوسط الإنفاق الشهري
    total_spent = sum([e.amount for e in expenses])
    num_months = len(set([e.month for e in expenses])) # عدد الأشهر الفريدة
    avg_monthly_spend = total_spent / num_months if num_months > 0 else 0

    # 3. جلب آخر دخل
    last_income = Income.objects.filter(user=user).last()
    income_amount = last_income.salary if last_income else 0
    
    # 4. حساب الرصيد المتوقع (نموذج خطي بسيط)
    # الرصيد = الراتب - (متوسط الإنفاق * عدد الأشهر)
    remaining_balance = income_amount - (avg_monthly_spend * months_ahead)
    
    # تصنيف المخاطر (إذا كان الرصيد المتوقع سلبياً)
    risk_score = 80 if remaining_balance < 0 else 20
    
    return float(remaining_balance), risk_score, avg_monthly_spend