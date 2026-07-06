from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from maleap_project.utils import get_request_user
from expenses.models import Income, MonthlyExpense
from behavior.models import FinancialBehaviorProfile
from ai_engine.models import FinancialPrediction
from recommendations.models import Recommendation
from recommendations.views import _success_rate
from risk.views import _calculate_and_update_assessment

class DashboardSummaryView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = get_request_user(request)
        # جلب البيانات الأساسية
        income_obj = Income.objects.filter(user=user).last()
        expenses = MonthlyExpense.objects.filter(user=user)
        behavior_profile = FinancialBehaviorProfile.objects.get(user=user)
        predictions = FinancialPrediction.objects.filter(user=user).last()

        total_expenses = sum([e.amount for e in expenses]) if expenses else 0
        current_salary = income_obj.salary if income_obj else 0
        remaining_balance = current_salary - total_expenses

        data = {
            "welcome_message": f"مرحبًا بك، {user.username}",
            "current_balance_sar": round(remaining_balance, 2),
            "total_expenses_sar": round(total_expenses, 2),
            "behavior_type": behavior_profile.behavior_type,
            "prediction_6_months": round(predictions.predicted_balance_6_months, 2) if predictions else "لا توجد توقعات",
        }
        return Response(data)


class DashboardRecommendationsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = get_request_user(request)
        recommendations = Recommendation.objects.filter(user=user).order_by("-created_at")[:3]
        data = [
            {
                "id": rec.id,
                "type": rec.rec_type,
                "title": rec.title,
                "description": rec.description,
                "potential_savings": float(rec.potential_savings),
                "success_rate": _success_rate(rec.potential_savings),
            }
            for rec in recommendations
        ]
        return Response(data)


class FinancialHealthView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = get_request_user(request)
        assessment = _calculate_and_update_assessment(user)

        risk_score = float(assessment.overall_risk_score)
        savings_ratio = float(assessment.savings_ratio)
        debt_ratio = float(assessment.debt_ratio)
        financial_health_score = float(max(0, min(100, 100 - risk_score)))

        if financial_health_score >= 80:
            status = "ممتاز"
        elif financial_health_score >= 60:
            status = "جيد"
        else:
            status = "خطر"

        if savings_ratio < 0.1:
            insight = "نسبة الادخار لديك منخفضة، حاول رفعها لتحسين وضعك المالي"
        elif debt_ratio >= 0.4:
            insight = "نسبة الديون مرتفعة، يُنصح بتقليل الالتزامات الشهرية"
        else:
            insight = "وضعك المالي مستقر، استمر بنفس النهج"

        return Response({
            "financial_health_score": financial_health_score,
            "risk_score": risk_score,
            "status": status,
            "savings_ratio": savings_ratio,
            "debt_ratio": debt_ratio,
            "insight": insight,
        })