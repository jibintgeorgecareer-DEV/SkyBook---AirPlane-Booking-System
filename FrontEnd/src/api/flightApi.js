import axios from "axios";

const BASE_URL = "http://127.0.0.1:8000/api/flights";
const BOOKING_URL = "http://127.0.0.1:8000/api/booking";

function getAuthHeaders() {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
}

export async function searchFlights({ fromAirport, toAirport, travelDate }) {
  const params = {};

  if (fromAirport && fromAirport.trim()) {
    params.from_airport = fromAirport.trim();
  }
  if (toAirport && toAirport.trim()) {
    params.to_airport = toAirport.trim();
  }
  if (travelDate) {
    params.date = travelDate;
  }

  const response = await axios.get(`${BASE_URL}/search/`, {
    params,
    ...getAuthHeaders(),
  });

  return response.data;
}

export async function bookFlight(bookingData) {
  const response = await axios.post(
    `${BOOKING_URL}/book/`,
    bookingData,
    getAuthHeaders()
  );

  return response.data;
}

export async function getMyBookings() {
  const response = await axios.get(`${BOOKING_URL}/mybookings/`, getAuthHeaders());
  return response.data;
}

export async function cancelBooking(bookingId) {
  const response = await axios.patch(
    `${BOOKING_URL}/updatebooking/${bookingId}/`,
    { status: "CANCELLED" },
    getAuthHeaders()
  );
  return response.data;
}