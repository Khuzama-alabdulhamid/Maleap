from django.db import models
from django.contrib.auth.models import User

class SimulationScenario(models.Model):
    SCENARIO_TYPES = [
        ('loan', 'قرض'),
        ('investment', 'استثمار'),
        ('expense_increase', 'زيادة في المصاريف'),
        ('income_increase', 'زيادة في الدخل'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    scenario_type = models.CharField(max_length=30, choices=SCENARIO_TYPES)
    title = models.CharField(max_length=200)
    description = models.TextField()
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    monthly_impact = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    
    # النتائج المتوقعة
    impact_1_month = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    impact_3_months = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    impact_6_months = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.title}"