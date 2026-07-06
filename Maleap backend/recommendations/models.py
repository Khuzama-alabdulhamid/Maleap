from django.db import models
from django.contrib.auth.models import User

class Recommendation(models.Model):
    RECOMMENDATION_TYPES = [
        ('saving', 'توفير'),
        ('spending', 'تقليل الإنفاق'),
        ('investment', 'استثمار'),
        ('debt', 'إدارة الديون'),
        ('warning', 'تحذير'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    rec_type = models.CharField(max_length=20, choices=RECOMMENDATION_TYPES)
    title = models.CharField(max_length=200)
    description = models.TextField()
    potential_savings = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.title}"