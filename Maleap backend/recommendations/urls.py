from django.urls import path
from . import views

urlpatterns = [
    path('list/', views.RecommendationListView.as_view(), name='recommendations-list'),
]