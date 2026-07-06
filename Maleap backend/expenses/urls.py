from django.urls import path
from .views import ExpenseListCreateView, ExpenseDetailView, IncomeUpdateView

urlpatterns = [
    path('', ExpenseListCreateView.as_view(), name='expense-list'),
    path('<int:pk>/', ExpenseDetailView.as_view(), name='expense-detail'),
    path('income/', IncomeUpdateView.as_view(), name='income-update'),
]