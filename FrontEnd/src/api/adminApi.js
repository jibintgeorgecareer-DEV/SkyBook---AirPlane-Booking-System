import axios from "axios";

const BASE_URL = "http://127.0.0.1:8000/api/admin";

function getAuthHeaders() {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
}

export async function fetchAllUsers() {
  const response = await axios.get(`${BASE_URL}/users/all_users/`, getAuthHeaders());
  return response.data;
}

export async function fetchPendingUsers() {
  const response = await axios.get(`${BASE_URL}/users/pending/`, getAuthHeaders());
  return response.data;
}

export async function updateUserStatus(userId, approvalStatus) {
  const response = await axios.patch(
    `${BASE_URL}/users/status/${userId}`,
    { approval_status: approvalStatus },
    getAuthHeaders()
  );
  return response.data;
}

export async function fetchBookedFlights() {
  const response = await axios.get(`${BASE_URL}/flights/`, getAuthHeaders());
  return response.data;
}

export async function updateBookedFlight(flightId, payload) {
  const response = await axios.patch(
    `${BASE_URL}/flights/status/${flightId}`,
    payload,
    getAuthHeaders()
  );
  return response.data;
}