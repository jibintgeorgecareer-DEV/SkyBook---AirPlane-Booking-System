from decimal import Decimal
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import BookedFlight, Booking
from . import razorpay
from .serializers import BookingSerializer, CreateBookingSerializer

"""When 'Book Flight' razorpay.create_order() generate gateway_id for the ticket, saved in DB (Django)
Django calls razorpay.pay() with gateway_id to get payment_id & signature
Django calls razorpay.verify() to confirm that the signature match order_id + payment_id + SECRET_KEY
If verifies saved in DB
"""


class BookFlightView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):
        # incoming DATA of flight & id
        serializer = CreateBookingSerializer(data=request.data) 

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        # Generate the Razorpay gateway_id for this ticket
        gateway_id = razorpay.create_order()

        # Save snapshot of flight details
        booked_flight = BookedFlight.objects.create(
            flight_code=data.get("flight_code", ""),
            airline_name=data["airline_name"],
            from_airport=data["from_airport"].strip().upper(),
            from_airport_name=data.get("from_airport_name", ""),
            departure_time=data.get("departure_time", ""),
            to_airport=data["to_airport"].strip().upper(),
            to_airport_name=data.get("to_airport_name", ""),
            arrival_time=data.get("arrival_time", ""),
            flight_status=data.get("flight_status", "scheduled"),
            available_seats_at_search=data.get("available_seats_at_search", 50),
            ticket_price=data["ticket_price"],
            gateway_id=gateway_id,
        )

        # generating razorpay id & sign
        payment_id, signature = razorpay.pay(gateway_id, success=True)

        if not razorpay.verify(gateway_id, payment_id, signature):
            return Response(
                {"error": "Payment signature verification failed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Total price & seats 
        seats_selected = data["seats_selected"]
        unit_price = Decimal(str(data["ticket_price"]))
        total_price = unit_price * Decimal(seats_selected)

        # save to DB
        booking = Booking.objects.create(
            user=request.user,
            flight=booked_flight,
            seats_selected=seats_selected,
            unit_price=unit_price,
            total_price=total_price,
            status="CONFIRMED",
            payment_id=payment_id,
            signature=signature,
        )

        output = BookingSerializer(booking)
        return Response(output.data, status=status.HTTP_201_CREATED)


class BookingsListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        bookings = (Booking.objects.filter(user=request.user).select_related("flight")
            .order_by("-booked_at")
        )

        if not bookings:
            return Response(
                {
                    "Message":"You have no bookings"
                }, status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = BookingSerializer(bookings, many=True)
        return Response({"bookings": serializer.data}, status=status.HTTP_200_OK)

class BookingStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):

        booking = Booking.objects.filter(pk=pk, user=request.user).select_related("flight").first()
        if not booking:
            return Response(
                {"error": "Booking not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        booking.status = "CANCELLED"
        booking.save()

        return Response(
            {
                "Message":"Booking Updated!"
            }, status=status.HTTP_200_OK
        )