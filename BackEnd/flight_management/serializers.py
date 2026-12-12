from rest_framework import serializers


class FlightSearchInputSerializer(serializers.Serializer):
    from_airport = serializers.CharField(max_length=10, required=False, allow_blank=True)
    to_airport = serializers.CharField(max_length=10, required=False, allow_blank=True)
    travel_date = serializers.DateField(required=False, allow_null=True)  # YYYY-MM-DD


class FlightResultSerializer(serializers.Serializer):
    flight_code = serializers.CharField(allow_blank=True)
    airline_name = serializers.CharField(allow_blank=True)
    from_airport = serializers.CharField(allow_blank=True)
    from_airport_name = serializers.CharField(allow_blank=True)
    departure_time = serializers.CharField(allow_blank=True)
    to_airport = serializers.CharField(allow_blank=True)
    to_airport_name = serializers.CharField(allow_blank=True)
    arrival_time = serializers.CharField(allow_blank=True)
    flight_status = serializers.CharField(allow_blank=True)
    ticket_price = serializers.DecimalField(max_digits=8, decimal_places=2)
    available_seats = serializers.IntegerField()