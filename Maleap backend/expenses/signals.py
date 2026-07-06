from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import Income, MonthlyExpense


def _recalculate_assessment(user):
    from risk.views import _calculate_and_update_assessment

    _calculate_and_update_assessment(user)


@receiver(post_save, sender=MonthlyExpense)
@receiver(post_delete, sender=MonthlyExpense)
def refresh_risk_after_expense_change(sender, instance, **kwargs):
    _recalculate_assessment(instance.user)


@receiver(post_save, sender=Income)
@receiver(post_delete, sender=Income)
def refresh_risk_after_income_change(sender, instance, **kwargs):
    _recalculate_assessment(instance.user)