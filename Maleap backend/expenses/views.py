from django.shortcuts import render

# Create your views here.
from rest_framework import generics, permissions
from maleap_project.utils import get_request_user
from .models import MonthlyExpense, Income
from .serializers import ExpenseSerializer, IncomeSerializer

class ExpenseListCreateView(generics.ListCreateAPIView):
    serializer_class = ExpenseSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        # يعرض فقط مصاريف المستخدم الحالي
        user = get_request_user(self.request)
        return MonthlyExpense.objects.filter(user=user)

    def perform_create(self, serializer):
        user = get_request_user(self.request)
        serializer.save(user=user)


class ExpenseDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ExpenseSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        user = get_request_user(self.request)
        return MonthlyExpense.objects.filter(user=user)

    def perform_update(self, serializer):
        user = get_request_user(self.request)
        serializer.save(user=user)

    def perform_destroy(self, instance):
        instance.delete()

class IncomeUpdateView(generics.RetrieveUpdateAPIView):
    serializer_class = IncomeSerializer
    permission_classes = [permissions.AllowAny]

    def get_object(self):
        # يعثر على آخر دخل مسجل للمستخدم
        user = get_request_user(self.request)
        return Income.objects.filter(user=user).last()

    def perform_update(self, serializer):
        # يضمن ربط الدخل بالمستخدم الحالي
        user = get_request_user(self.request)
        serializer.save(user=user)