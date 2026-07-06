from django.urls import path
from . import views

urlpatterns = [
    path('analysis/', views.BehaviorAnalysisView.as_view(), name='behavior-analysis'),
]