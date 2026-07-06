from django.db import models

from django.contrib.auth.models import User

class ExpenseCategory(models.Model):
    class CategoryType(models.TextChoices):
        GENERAL = "general", "عام"
        DEBT = "debt", "ديون"

    name = models.CharField(max_length=100)
    category_type = models.CharField(max_length=20, choices=CategoryType.choices, default=CategoryType.GENERAL)

    def __str__(self):
        return self.name

class MonthlyExpense(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    category = models.ForeignKey(ExpenseCategory, on_delete=models.SET_NULL, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    month = models.DateField()  # نستخدم تاريخ بداية الشهر
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.category}"

class Income(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    salary = models.DecimalField(max_digits=12, decimal_places=2)
    month = models.DateField()
    other_income = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)

    def __str__(self):
        return f"{self.user.username} - {self.month}"