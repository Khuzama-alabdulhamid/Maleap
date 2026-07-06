from django.db import models
from django.contrib.auth.models import User

class UserSettings(models.Model):
    CURRENCIES = [
        ('SAR', 'ريال سعودي'),
        ('USD', 'دولار أمريكي'),
        ('EUR', 'يورو'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    currency = models.CharField(max_length=3, choices=CURRENCIES, default='SAR')
    monthly_budget = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    saving_goal = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    notification_enabled = models.BooleanField(default=True)
    dark_mode = models.BooleanField(default=True)
    language = models.CharField(max_length=10, default='ar')

    def __str__(self):
        return f"{self.user.username} Settings"


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    phone_number = models.CharField(max_length=30, blank=True, default="")

    def __str__(self):
        return f"{self.user.username} Profile"