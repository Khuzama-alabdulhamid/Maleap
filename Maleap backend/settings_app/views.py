from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from maleap_project.utils import get_request_user
from .models import UserProfile, UserSettings

class SettingsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = get_request_user(request)
        settings, _ = UserSettings.objects.get_or_create(user=user)
        return Response({
            "currency": settings.currency,
            "monthly_budget": float(settings.monthly_budget),
            "saving_goal": float(settings.saving_goal),
            "notification_enabled": settings.notification_enabled,
            "dark_mode": settings.dark_mode,
            "language": settings.language
        })

    def post(self, request):
        user = get_request_user(request)
        settings, _ = UserSettings.objects.get_or_create(user=user)
        data = request.data
        
        settings.currency = data.get('currency', settings.currency)
        settings.monthly_budget = data.get('monthly_budget', settings.monthly_budget)
        settings.saving_goal = data.get('saving_goal', settings.saving_goal)
        settings.notification_enabled = data.get('notification_enabled', settings.notification_enabled)
        settings.dark_mode = data.get('dark_mode', settings.dark_mode)
        settings.language = data.get('language', settings.language)
        settings.save()
        
        return Response({"status": "settings updated successfully"})


class ProfileView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = get_request_user(request)
        profile, _ = UserProfile.objects.get_or_create(user=user)
        full_name = (f"{user.first_name} {user.last_name}").strip() or user.username
        return Response({
            "full_name": full_name,
            "email": user.email,
            "phone_number": profile.phone_number,
        })

    def post(self, request):
        user = get_request_user(request)
        profile, _ = UserProfile.objects.get_or_create(user=user)
        data = request.data

        full_name = data.get("full_name")
        if full_name:
            parts = str(full_name).strip().split()
            user.first_name = parts[0] if parts else ""
            user.last_name = " ".join(parts[1:]) if len(parts) > 1 else ""

        email = data.get("email")
        if email is not None:
            user.email = str(email).strip()

        phone_number = data.get("phone_number")
        if phone_number is not None:
            profile.phone_number = str(phone_number).strip()

        user.save()
        profile.save()

        return Response({"status": "profile updated successfully"})