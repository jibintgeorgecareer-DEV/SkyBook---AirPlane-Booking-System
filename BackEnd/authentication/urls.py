from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='REGISTER_USER'),
    path('login/', views.LoginView.as_view(), name='LOGIN_USER'),
    path("token/refresh/", TokenRefreshView.as_view(), name="TOKEN_REFRESH"),
]
