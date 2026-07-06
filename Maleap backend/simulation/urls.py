from django.urls import path
from . import views

urlpatterns = [
    path('simulate/', views.SimulationView.as_view(), name='simulate'),
    path('history/', views.SimulationHistoryView.as_view(), name='simulation-history'),
]