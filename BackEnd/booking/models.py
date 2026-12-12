from django.conf import settings
from django.db import models


class BookedFlight(models.Model):
    """Stores a snapshot of all flight and airplane details at booking time."""

    # When "Book" clicked all data about plane stored here

    flight_code = models.CharField(max_length=20, blank=True)
    airline_name = models.CharField(max_length=120)
    from_airport = models.CharField(max_length=10)
    from_airport_name = models.CharField(max_length=180, blank=True)
    departure_time = models.CharField(max_length=100, blank=True)
    to_airport = models.CharField(max_length=10)
    to_airport_name = models.CharField(max_length=180, blank=True)
    arrival_time = models.CharField(max_length=100, blank=True)
    flight_status = models.CharField(max_length=40, default="scheduled")
    available_seats_at_search = models.PositiveIntegerField(default=0)
    ticket_price = models.DecimalField(max_digits=8, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    gateway_id = models.CharField(max_length=100, blank=True) # Razorpay gateway ID (mock)

    def __str__(self):
        label = self.flight_code or self.airline_name
        return f"{label} ({self.from_airport} -> {self.to_airport})"


class Booking(models.Model):
    """Stores who booked | how many seats | total price."""

    STATUS_CHOICES = [
        ("CONFIRMED", "Confirmed"),
        ("CANCELLED", "Cancelled"),
    ]

    # This is table connecting BookedFlight & user with total amt, seats

    user = models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name="flight_bookings",)
    flight = models.ForeignKey(BookedFlight,on_delete=models.CASCADE,related_name="bookings",)

    seats_selected = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=8, decimal_places=2)
    total_price = models.DecimalField(max_digits=10, decimal_places=2, editable=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="CONFIRMED")
    booked_at = models.DateTimeField(auto_now_add=True)
    payment_id = models.CharField(max_length=120, blank=True) # Razorpay generates 
    signature = models.CharField(max_length=255, blank=True)  # Razorpay generates

    def __str__(self):
        return f"{self.user} - {self.flight} ({self.seats_selected} seats, ${self.total_price})"