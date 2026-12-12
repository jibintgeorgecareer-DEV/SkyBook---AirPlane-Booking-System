from django.urls import path
from . import views

urlpatterns = [
    path("users/all_users/", views.ListAllUsersView.as_view(), name="ALL_USERS"),
    path("users/pending/", views.PendingUsersView.as_view(), name="PENDING_USERS"),
    path("users/status/<int:pk>", views.StatusUserView.as_view(), name='APPROVE_USER'),
    path("flights/", views.AdminBookedFlightsListView.as_view(), name='FLIGHTS'),
    path("flights/status/<int:pk>", views.AdminBookedFlightUpdateView.as_view(),name='UPDATE'),

]