from django.urls import path
from . import views

urlpatterns = [
    path('alerts/', views.RiskAlertListView.as_view(), name='risk-alerts'),
    path('assessment/', views.RiskAssessmentView.as_view(), name='risk-assessment'),
    path('plan/', views.RiskPlanView.as_view(), name='risk-plan'),
]