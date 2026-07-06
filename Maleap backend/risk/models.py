from django.db import models
from django.contrib.auth.models import User

class RiskAlert(models.Model):
    ALERT_TYPES = [
        ('low', 'منخفض'),
        ('medium', 'متوسط'),
        ('high', 'مرتفع'),
        ('critical', 'خطير'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    alert_type = models.CharField(max_length=20, choices=ALERT_TYPES, default='low')
    title = models.CharField(max_length=200)
    description = models.TextField()
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.title}"

class RiskAssessment(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    overall_risk_score = models.IntegerField(default=0)  # 0-100
    debt_ratio = models.FloatField(default=0.0)  # نسبة الدين للدخل
    savings_ratio = models.FloatField(default=0.0)  # نسبة التوفير
    last_assessment = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} - Risk Score: {self.overall_risk_score}"