from django.shortcuts import render

# Create your views here.
from decimal import Decimal, InvalidOperation

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from maleap_project.utils import get_request_user
from .models import SimulationScenario
from expenses.models import Income, MonthlyExpense

class SimulationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user = get_request_user(request)
        data = request.data
        
        # حساب تأثير القرار المالي
        income_obj = Income.objects.filter(user=user).last()
        current_income = income_obj.salary if income_obj else Decimal("0")
        expenses = MonthlyExpense.objects.filter(user=user)
        total_expenses = sum([e.amount for e in expenses], Decimal("0")) if expenses else Decimal("0")
        current_balance = current_income - total_expenses

        scenario_type = data.get('scenario_type')
        if not scenario_type:
            return Response({"error": "scenario_type is required"}, status=400)

        try:
            amount = Decimal(str(data.get('amount', 0)))
        except (TypeError, ValueError, InvalidOperation):
            return Response({"error": "amount must be a number"}, status=400)

        # حساب التأثير لكل نوع
        if scenario_type == 'loan':
            monthly_impact = -amount * Decimal("0.1")  # افترض أن القرض يسدد على 10 أشهر
            impact_1_month = current_balance + monthly_impact
            impact_3_months = current_balance + (monthly_impact * 3)
            impact_6_months = current_balance + (monthly_impact * 6)
        elif scenario_type == 'investment':
            monthly_impact = amount * Decimal("0.05")  # 5% عائد شهري افتراضي
            impact_1_month = current_balance + monthly_impact
            impact_3_months = current_balance + (monthly_impact * 3)
            impact_6_months = current_balance + (monthly_impact * 6)
        elif scenario_type == 'expense_increase':
            monthly_impact = -amount
            impact_1_month = current_balance - amount
            impact_3_months = current_balance - (amount * 3)
            impact_6_months = current_balance - (amount * 6)
        elif scenario_type == 'income_increase':
            monthly_impact = amount
            impact_1_month = current_balance + amount
            impact_3_months = current_balance + (amount * 3)
            impact_6_months = current_balance + (amount * 6)
        else:
            return Response({"error": "Invalid scenario type"}, status=400)

        # حفظ السيناريو
        scenario = SimulationScenario.objects.create(
            user=user,
            scenario_type=scenario_type,
            title=data.get('title', 'سيناريو جديد'),
            description=data.get('description', ''),
            amount=amount,
            monthly_impact=monthly_impact,
            impact_1_month=impact_1_month,
            impact_3_months=impact_3_months,
            impact_6_months=impact_6_months
        )

        return Response({
            "id": scenario.id,
            "impact_1_month": round(impact_1_month, 2),
            "impact_3_months": round(impact_3_months, 2),
            "impact_6_months": round(impact_6_months, 2)
        })

class SimulationHistoryView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = get_request_user(request)
        scenarios = SimulationScenario.objects.filter(user=user).order_by('-created_at')
        data = [
            {
                "id": s.id,
                "title": s.title,
                "type": s.scenario_type,
                "amount": float(s.amount),
                "impact_1_month": float(s.impact_1_month),
                "impact_3_months": float(s.impact_3_months),
                "impact_6_months": float(s.impact_6_months),
                "created_at": s.created_at
            }
            for s in scenarios
        ]
        return Response(data)