from django.db import models
from django.contrib.auth.models import User

class FinancialPrediction(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    predicted_balance_1_month = models.DecimalField(max_digits=12, decimal_places=2)
    predicted_balance_3_months = models.DecimalField(max_digits=12, decimal_places=2)
    predicted_balance_6_months = models.DecimalField(max_digits=12, decimal_places=2)
    risk_score = models.IntegerField(default=0)  # 0-100
    generated_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Prediction for {self.user.username} - {self.generated_date}"