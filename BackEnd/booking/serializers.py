from rest_framework import serializers
from .models import BookedFlight, Booking


class CreateBookingSerializer(serializers.Serializer):
    # Flight details sent from Postman or React
    flight_code = serializers.CharField(max_length=20, required=False, allow_blank=True)
    airline_name = serializers.CharField(max_length=120)
    from_airport = serializers.CharField(max_length=10)
    from_airport_name = serializers.CharField(max_length=180, required=False, allow_blank=True)
    departure_time = serializers.CharField(max_length=100, required=False, allow_blank=True)
    to_airport = serializers.CharField(max_length=10)
    to_airport_name = serializers.CharField(max_length=180, required=False, allow_blank=True)
    arrival_time = serializers.CharField(max_length=100, required=False, allow_blank=True)
    flight_status = serializers.CharField(max_length=40, required=False, default="scheduled")
    available_seats_at_search = serializers.IntegerField(min_value=0, required=False, default=50)
    ticket_price = serializers.DecimalField(max_digits=8, decimal_places=2)
    seats_selected = serializers.IntegerField(min_value=1, default=1)
    # User account pin (Razorpay job for checking aginst Bank ACC)
    account_pin = serializers.CharField(max_length=50, required=False, allow_blank=True) 


class BookedFlightSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookedFlight
        fields = "__all__"


class BookingSerializer(serializers.ModelSerializer):
    flight = BookedFlightSerializer(read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "user",
            "flight",
            "seats_selected",
            "unit_price",
            "total_price",
            "status",
            "booked_at",
            "payment_id",
            "signature",
        ]
        read_only_fields = ["user", "total_price", "booked_at","payment_id","signature"]