from rest_framework import status
from django.conf import settings
from django.core.mail import send_mail
from rest_framework.response import Response
from rest_framework.views import APIView

from .permissions import IsAdminRole
from .serializers import ListAllUsersSerializer, PendingUsersSerializer, StatusUserSerializer
from .serializers import AdminBookedFlightSerializer

from authentication.models import CustomUser
from booking.models import BookedFlight, Booking

# List all users in a system (admins, users)
class ListAllUsersView(APIView):

    permission_classes = [IsAdminRole]

    def get(self, request):

        users = CustomUser.objects.all().order_by('id')
        serializer = ListAllUsersSerializer(users, many=True)

        return Response(
            serializer.data, status=status.HTTP_200_OK
        )

# List only users that have approval_status = PENDING or REJECTED
class PendingUsersView(APIView):

    permission_classes = [IsAdminRole]

    def get(self, request):

        users = CustomUser.objects.filter(approval_status__in=["PENDING", "REJECTED"])
        serializer = PendingUsersSerializer(users, many=True)

        return Response(
            serializer.data, status=status.HTTP_200_OK
        )

# To "APPROVE" "REJETCT" "PENDING" a user account
class StatusUserView(APIView):

    permission_classes = [IsAdminRole]

    def patch(self, request, pk):

        user = CustomUser.objects.filter(id=pk).first()

        if not user:
            return Response(
                {
                    "Message": "User not found!, Please register"
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        # There are "APPROVED", "REJECTED", "PENDING" to send to this url in POSTMAN
        # { "approval_status":"APPROVED"}  -> request.data

        serializer = StatusUserSerializer(user, data=request.data, partial=True)

        if serializer.is_valid():
            updated_user = serializer.save()  # User state is updated.

            # If user is updated | Send a email message
            if updated_user.approval_status == "APPROVED" and updated_user.email:
                send_mail(
                    subject="Account Approved",
                    message="Your Account is Approved for Airplane Booking System",
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[updated_user.email],
                    fail_silently=False,
                )

            return Response(
                {
                    "Message":"User Status Updated",
                    "data":serializer.data
                }, 
                status=status.HTTP_200_OK
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# flight management by admin
class AdminBookedFlightsListView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        if not request.user.is_staff:
            return Response(
                {"error": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        flights = BookedFlight.objects.all().order_by("-id")
        serializer = AdminBookedFlightSerializer(flights, many=True)
        return Response({"bookings": serializer.data}, status=status.HTTP_200_OK)


class AdminBookedFlightUpdateView(APIView):
    permission_classes = [IsAdminRole]

    def patch(self, request, pk):
        if not request.user.is_staff:
            return Response(
                {"error": "Admin access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        booked_flight = BookedFlight.objects.filter(pk=pk).first()
        if not booked_flight:
            return Response(
                {"error": "Booked flight not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if "arrival_time" in request.data:
            booked_flight.arrival_time = request.data["arrival_time"]

        if "status" in request.data:
            booked_flight.flight_status = request.data["status"]

        booked_flight.save()

        serializer = AdminBookedFlightSerializer(booked_flight)
        return Response(
            {
                "message": "Booked flight updated.",
                "booking": serializer.data,
            },
            status=status.HTTP_200_OK,
        )