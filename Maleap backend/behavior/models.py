from django.db import models
from django.contrib.auth.models import User

class FinancialBehaviorProfile(models.Model):
    BEHAVIOR_TYPES = [
        ('spender', 'منفق'),
        ('balanced', 'متوازن'),
        ('saver', 'مدخر'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    behavior_type = models.CharField(max_length=20, choices=BEHAVIOR_TYPES, default='balanced')
    saving_rate = models.FloatField(default=0.0)  # نسبة التوفير
    monthly_average_spending = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)

    def __str__(self):
        return f"{self.user.username} - {self.behavior_type}"