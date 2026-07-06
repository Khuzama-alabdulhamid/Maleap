from rest_framework import serializers
from .models import MonthlyExpense, Income, ExpenseCategory

class ExpenseSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_input = serializers.CharField(write_only=True, required=False, allow_blank=True)
    category_type_input = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = MonthlyExpense
        fields = '__all__'
        extra_kwargs = {
            "user": {"read_only": True},
        }

    def create(self, validated_data):
        category_name = validated_data.pop("category_input", "").strip()
        category_type = validated_data.pop("category_type_input", "").strip() or ExpenseCategory.CategoryType.GENERAL
        if category_name:
            category, _ = ExpenseCategory.objects.get_or_create(
                name=category_name,
                category_type=category_type,
            )
            validated_data["category"] = category
        if not validated_data.get("category"):
            raise serializers.ValidationError({"category": "This field is required when category_input is not provided."})
        return super().create(validated_data)

    def update(self, instance, validated_data):
        category_name = validated_data.pop("category_input", None)
        category_type = validated_data.pop("category_type_input", None)

        if category_name is not None:
            category_name = category_name.strip()
            if category_type is not None:
                category_type = category_type.strip() or ExpenseCategory.CategoryType.GENERAL
            elif instance.category:
                category_type = instance.category.category_type
            else:
                category_type = ExpenseCategory.CategoryType.GENERAL
            if category_name:
                category, _ = ExpenseCategory.objects.get_or_create(
                    name=category_name,
                    category_type=category_type,
                )
                instance.category = category
            else:
                instance.category = None
        elif category_type is not None and instance.category:
            category_type = category_type.strip() or ExpenseCategory.CategoryType.GENERAL
            instance.category.category_type = category_type
            instance.category.save(update_fields=["category_type"])

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()
        return instance

class IncomeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Income
        fields = '__all__'
        extra_kwargs = {
            "user": {"read_only": True},
        }