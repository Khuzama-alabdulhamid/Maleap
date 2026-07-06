from decimal import Decimal

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from maleap_project.utils import get_request_user
from expenses.models import MonthlyExpense
from .models import FinancialBehaviorProfile


class BehaviorAnalysisView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = get_request_user(request)
        profile, _ = FinancialBehaviorProfile.objects.get_or_create(user=user)
        expenses = MonthlyExpense.objects.filter(user=user)

        total_expenses = sum((e.amount for e in expenses), Decimal("0"))
        category_totals = {}
        for expense in expenses:
            category_name = expense.category.name if expense.category else "غير مصنف"
            category_totals[category_name] = category_totals.get(category_name, Decimal("0")) + expense.amount

        breakdown = [
            {
                "category": name,
                "amount": float(amount),
                "percentage": float((amount / total_expenses) * 100) if total_expenses > 0 else 0.0,
            }
            for name, amount in category_totals.items()
        ]

        patterns = []
        if profile.behavior_type == "spender":
            patterns.append("سلوك إنفاق مرتفع مقارنة بالدخل.")
        elif profile.behavior_type == "saver":
            patterns.append("سلوك ادخار جيد ومستقر.")
        else:
            patterns.append("سلوك إنفاق متوازن خلال الأشهر الأخيرة.")

        tips = []
        if profile.saving_rate < 10:
            tips.append("حاول رفع نسبة الادخار إلى 10% كخطوة أولى.")
        if total_expenses > 0:
            tips.append("راجع أعلى تصنيف إنفاق وقلل منه بنسبة 5-10%.")

        return Response({
            "expense_breakdown": breakdown,
            "patterns": patterns,
            "tips": tips,
        })