from django.shortcuts import render

# Create your views here.
from decimal import Decimal

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from maleap_project.utils import get_request_user
from .models import Recommendation
from behavior.models import FinancialBehaviorProfile
from expenses.models import MonthlyExpense, Income


def _clamp(value, min_value, max_value):
    return max(min_value, min(max_value, value))


def _success_rate(potential_savings):
    try:
        savings_value = float(potential_savings)
    except (TypeError, ValueError):
        savings_value = 0.0
    return _clamp(60 + (savings_value / 100), 55, 95)

class RecommendationListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = get_request_user(request)
        behavior, _ = FinancialBehaviorProfile.objects.get_or_create(user=user)
        expenses = MonthlyExpense.objects.filter(user=user)
        income = Income.objects.filter(user=user).order_by("-month").first()
        
        # تحليل الإنفاق
        total_expenses = sum((e.amount for e in expenses), Decimal("0"))
        total_income = Decimal("0")
        if income:
            total_income = income.salary + income.other_income
        remaining = total_income - total_expenses
        
        recommendations = []
        
        # قاعدة: إذا كان الإنفاق مرتفعاً
        if total_expenses > 5000:  # مثال
            recommendations.append({
                "type": "spending",
                "title": "خفض الإنفاق الشهري",
                "description": f"إنفاقك الشهري {total_expenses} ريال، حاول توفير 10% منه",
                "potential_savings": float(total_expenses) * 0.1
            })
        
        # قاعدة: إذا كان التوفير منخفضاً
        if behavior.saving_rate < 10:
            target_saving = total_income * Decimal("0.15")
            recommendations.append({
                "type": "saving",
                "title": "زيادة معدل التوفير",
                "description": "معدل توفيرك أقل من 10%، حاول تخصيص 15% من راتبك للتوفير",
                "potential_savings": float(target_saving)
            })
        
        # قاعدة: تنويع الاستثمار
        recommendations.append({
            "type": "investment",
            "title": "ابدأ الاستثمار",
            "description": "فكر في استثمار جزء من مدخراتك في صناديق استثمارية متنوعة",
            "potential_savings": float(max(remaining, Decimal("0")) * Decimal("0.10"))
        })

        for rec in recommendations:
            rec["success_rate"] = _success_rate(rec.get("potential_savings"))

        return Response(recommendations)


