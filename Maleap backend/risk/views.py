from decimal import Decimal

from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from maleap_project.utils import get_request_user
from .models import RiskAlert, RiskAssessment
from expenses.models import ExpenseCategory, MonthlyExpense, Income


def _ensure_alert(user, alert_type, title, description):
    if not RiskAlert.objects.filter(user=user, title=title, is_resolved=False).exists():
        RiskAlert.objects.create(
            user=user,
            alert_type=alert_type,
            title=title,
            description=description,
        )


def _calculate_and_update_assessment(user):
    assessment, _ = RiskAssessment.objects.get_or_create(user=user)

    income = Income.objects.filter(user=user).order_by("-month").first()
    total_income = (income.salary + income.other_income) if income else Decimal("0")

    expenses = MonthlyExpense.objects.filter(user=user)
    total_expenses = sum((e.amount for e in expenses), Decimal("0"))

    debt_expenses = Decimal("0")
    for expense in expenses:
        if expense.category and expense.category.category_type == ExpenseCategory.CategoryType.DEBT:
            debt_expenses += expense.amount

    if total_income > 0:
        debt_ratio = float(debt_expenses / total_income)
        savings_ratio = float(max(total_income - total_expenses, Decimal("0")) / total_income)
    else:
        debt_ratio = 0.0
        savings_ratio = 0.0

    score = 0
    if total_income == 0 and total_expenses > 0:
        score = 80
    else:
        if debt_ratio >= 0.5:
            score += 40
        elif debt_ratio >= 0.3:
            score += 25

        if savings_ratio < 0.05:
            score += 30
        elif savings_ratio < 0.1:
            score += 20

        if total_expenses > total_income:
            score += 30

    assessment.overall_risk_score = max(0, min(100, score))
    assessment.debt_ratio = debt_ratio
    assessment.savings_ratio = savings_ratio
    assessment.save()

    if assessment.overall_risk_score >= 70:
        _ensure_alert(
            user,
            "high",
            "مخاطر مالية مرتفعة",
            "مستوى المخاطر مرتفع حالياً. راجع الديون والإنفاق الشهري.",
        )
    if debt_ratio >= 0.4:
        _ensure_alert(
            user,
            "high",
            "عبء ديون مرتفع",
            "نسبة الديون إلى الدخل مرتفعة. حاول تخفيض الأقساط الشهرية.",
        )
    if savings_ratio < 0.1:
        _ensure_alert(
            user,
            "medium",
            "نسبة ادخار منخفضة",
            "نسبة الادخار أقل من 10%. فكر بتخصيص جزء ثابت للادخار.",
        )

    return assessment

class RiskAlertListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = get_request_user(request)
        alerts = RiskAlert.objects.filter(user=user, is_resolved=False)
        data = [
            {
                "id": alert.id,
                "type": alert.alert_type,
                "title": alert.title,
                "description": alert.description,
                "created_at": alert.created_at
            }
            for alert in alerts
        ]
        return Response(data)

class RiskAssessmentView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = get_request_user(request)
        assessment = _calculate_and_update_assessment(user)
        return Response({
            "risk_score": assessment.overall_risk_score,
            "debt_ratio": assessment.debt_ratio,
            "savings_ratio": assessment.savings_ratio,
            "last_assessment": assessment.last_assessment
        })


class RiskPlanView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = get_request_user(request)
        assessment = _calculate_and_update_assessment(user)

        actions = []
        if assessment.overall_risk_score >= 70:
            actions.append({
                "title": "خفض المصاريف غير الضرورية",
                "description": "حدد 3 بنود يمكن تقليلها هذا الشهر بنسبة 10-15%.",
                "priority": "high",
            })
        if assessment.debt_ratio >= 0.4:
            actions.append({
                "title": "إعادة جدولة الديون",
                "description": "حاول خفض القسط الشهري أو دمج القروض لتقليل العبء.",
                "priority": "high",
            })
        if assessment.savings_ratio < 0.1:
            actions.append({
                "title": "رفع نسبة الادخار",
                "description": "خصص 10% من الدخل كادخار تلقائي قبل الصرف.",
                "priority": "medium",
            })

        if not actions:
            actions.append({
                "title": "استمر على الخطة الحالية",
                "description": "مؤشرات المخاطر مستقرة حالياً. راقب الإنفاق شهرياً.",
                "priority": "low",
            })

        return Response({
            "risk_score": assessment.overall_risk_score,
            "actions": actions,
        })