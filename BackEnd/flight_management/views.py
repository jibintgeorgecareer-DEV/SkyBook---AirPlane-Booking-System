import requests
import random
from django.conf import settings
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from . import city_to_iata
from .serializers import FlightSearchInputSerializer, FlightResultSerializer

AVIATIONSTACK_URL = "https://api.apilayer.net/aviationstack/v1/flights"


class SearchFlightsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Accept  "from"/"to"/"date"  from USER input
        raw_from = request.query_params.get("from_airport") or ""
        raw_to = request.query_params.get("to_airport") or ""
        raw_date = request.query_params.get("date") or None

        raw_from = city_to_iata.city_to_IATA(raw_from) if raw_from.strip() else ""
        raw_to = city_to_iata.city_to_IATA(raw_to) if raw_to.strip() else ""

        print("========================================")
        print("             USER & SEARCH              ")
        print("========================================")
        print("User:", request.user.username)
        print("User ID:", request.user.id)
        print("FROM:", raw_from)
        print("TO:",raw_to)
        print("========================================")

        input_serializer = FlightSearchInputSerializer(  # Checking input with serializers.py
            data={
                "from_airport": raw_from.strip().upper(),
                "to_airport": raw_to.strip().upper(),
                "travel_date": raw_date,
            })

        if not input_serializer.is_valid():
            return Response(input_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # Cleaned validated data for API
        from_code = input_serializer.validated_data.get("from_airport", "")
        to_code = input_serializer.validated_data.get("to_airport", "")
        selected_date = input_serializer.validated_data.get("travel_date")

        print("AVIATION KEY:", settings.AVIATIONSTACK_API_KEY)

        # Setting to AVIATIONSTACK KEY (stored in settings.py)
        api_params = {
            "access_key": settings.AVIATIONSTACK_API_KEY,
            "limit": 20,
        }

        # Attaching from, to, date to API request
        if from_code:
            api_params["dep_iata"] = from_code
        if to_code:
            api_params["arr_iata"] = to_code

        # ------------------------------------------------------------------
        # Not sending date because flight_date AviationStack block free tier 
        # if selected_date:
        #     api_params["flight_date"] = selected_date.strftime("%Y-%m-%d")
        #-------------------------------------------------------------------

        # Sending request to AVIATIONSTACK API
        try:
            api_response = requests.get(
                AVIATIONSTACK_URL,
                params=api_params,
                timeout=10,
            )
            api_data = api_response.json()

        except Exception as error:  # Exception occurs
            return Response(
                {
                    "error": f"Failed to connect to flight API: {error}"
                },
                status=status.HTTP_502_BAD_GATEWAY,
            )

        print("========================================")
        print("             API WINDOW               ")
        print("========================================")
        print("APILayer URL:", AVIATIONSTACK_URL)
        print("Aviationstack API KEY:", settings.AVIATIONSTACK_API_KEY)
        print("========================================")

        if "error" in api_data:
            api_error_message = api_data["error"].get("message", "Flight API error")
            return Response(
                {
                    "error": api_error_message
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        raw_flight_list = api_data.get("data", [])
        formatted_flights = []

        # flight items one by one
        for flight_item in raw_flight_list:
            airline_info = flight_item.get("airline") or {}
            departure_info = flight_item.get("departure") or {}
            arrival_info = flight_item.get("arrival") or {}
            flight_number_info = flight_item.get("flight") or {}

            random_seats = random.randint(12, 120)
            random_price = f"{random.randint(90, 350)}.00"

            flight_entry = {
                "flight_code": flight_number_info.get("iata") or flight_number_info.get("icao") or "",
                "airline_name": airline_info.get("name") or "Unknown Airline",
                "from_airport": departure_info.get("iata") or "",
                "from_airport_name": departure_info.get("airport") or "",
                "departure_time": departure_info.get("scheduled") or "",
                "to_airport": arrival_info.get("iata") or "",
                "to_airport_name": arrival_info.get("airport") or "",
                "arrival_time": arrival_info.get("scheduled") or "",
                "flight_status": flight_item.get("flight_status") or "scheduled",
                "ticket_price": random_price,
                "available_seats": random_seats,
            }
            formatted_flights.append(flight_entry)

        output_serializer = FlightResultSerializer(formatted_flights, many=True)
        return Response(output_serializer.data, status=status.HTTP_200_OK)