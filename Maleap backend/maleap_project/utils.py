from django.contrib.auth.models import User


def get_request_user(request):
    if request.user and request.user.is_authenticated:
        return request.user
    user, _ = User.objects.get_or_create(username="demo")
    return user
