from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from .services import predict_future_balance
from .models import FinancialPrediction
from rest_framework.permissions import AllowAny
from maleap_project.utils import get_request_user

class AIPredictionView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = get_request_user(request)
        balance_1m, risk_1m, _ = predict_future_balance(user, 1)
        balance_3m, risk_3m, _ = predict_future_balance(user, 3)
        balance_6m, risk_6m, avg_spend = predict_future_balance(user, 6)
        risk = max(risk_1m, risk_3m, risk_6m)
        
        # حفظ النتيجة في قاعدة البيانات
        pred, created = FinancialPrediction.objects.update_or_create(
            user=user,
            defaults={
                'predicted_balance_1_month': balance_1m,
                'predicted_balance_3_months': balance_3m,
                'predicted_balance_6_months': balance_6m,
                'risk_score': risk
            }
        )
        
        return Response({
            "status": "success",
            "predicted_balance_6_months": round(balance_6m, 2),
            "risk_level": "High" if risk > 50 else "Low",
            "average_monthly_spending": round(avg_spend, 2)
        })
    
from .behavior_analyzer import analyze_behavior

class AnalyzeBehaviorView(APIView):
    def post(self, request):
        user = get_request_user(request)
        result = analyze_behavior(user)
        return Response(result)    