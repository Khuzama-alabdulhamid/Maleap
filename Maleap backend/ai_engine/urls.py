from django.urls import path

from .views import AIPredictionView, AnalyzeBehaviorView

app_name = "ai_engine"

urlpatterns = [
	path("predict/", AIPredictionView.as_view(), name="predict"),
	path("analyze-behavior/", AnalyzeBehaviorView.as_view(), name="analyze_behavior"),
]
