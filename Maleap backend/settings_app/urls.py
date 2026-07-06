from django.urls import path
from . import views

urlpatterns = [
    path('', views.SettingsView.as_view(), name='user-settings'),
    path('profile/', views.ProfileView.as_view(), name='user-profile'),
]