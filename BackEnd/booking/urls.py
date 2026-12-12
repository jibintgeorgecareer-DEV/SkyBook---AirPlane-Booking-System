from django.urls import path
from . import views

urlpatterns = [
    path('book/', views.BookFlightView.as_view(), name='BOOK'),
    path('mybookings/', views.BookingsListView.as_view(), name='MYBOOKINGS'),\
    path('updatebooking/<int:pk>/', views.BookingStatusUpdateView.as_view(), name='UPDATE'),
]