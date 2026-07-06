from django.urls import path

from .views import DashboardSummaryView, DashboardRecommendationsView, FinancialHealthView

app_name = "dashboard"

urlpatterns = [
	path("summary/", DashboardSummaryView.as_view(), name="summary"),
	path("recommendations/", DashboardRecommendationsView.as_view(), name="dashboard-recommendations"),
	path("financial-health/", FinancialHealthView.as_view(), name="financial-health"),
]
