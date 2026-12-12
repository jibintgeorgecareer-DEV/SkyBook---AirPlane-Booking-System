import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cancelBooking, getMyBookings } from "../../api/flightApi";
import "./UserHomePage.css";

function formatDateTime(value) {
  if (!value) return "Not available";
  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return String(value);
  return parsedDate.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function MyBookingsPage() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [emptyMessage, setEmptyMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [actionMsg, setActionMsg] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadBookings = async () => {
    setLoading(true);
    setErrorMsg("");
    setEmptyMessage("");

    try {
      const data = await getMyBookings();
      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } catch (err) {
      if (err.response?.status === 404) {
        setBookings([]);
        setEmptyMessage(err.response?.data?.Message || "You have no bookings");
      } else {
        setErrorMsg(
          err.response?.data?.error ||
            err.response?.data?.detail ||
            err.response?.data?.Message ||
            "Failed to load bookings."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    setUpdatingId(bookingId);
    setErrorMsg("");
    setActionMsg("");

    try {
      const res = await cancelBooking(bookingId);
      setActionMsg(res.Message || res.message || "Booking Updated!");
      setBookings((prev) =>
        prev.map((item) =>
          item.id === bookingId ? { ...item, status: "CANCELLED" } : item
        )
      );
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error ||
          err.response?.data?.detail ||
          "Could not update booking status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="skybook-page">
      <header className="skybook-navbar">
        <div className="skybook-navbar-inner">
          <Link to="/user" className="skybook-logo">
            <span>✈️</span>
            <span>SkyBook</span>
          </Link>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              className="btn-outline-blue"
              onClick={() => navigate("/user")}
            >
              Search Flights
            </button>
          </div>
        </div>
      </header>

      <section className="skybook-hero" style={{ paddingBottom: "72px" }}>
        <div className="skybook-hero-content">
          <h1>My Bookings</h1>
          <p>View your flight tickets, payment receipts, and booking status</p>
        </div>
      </section>

      <main className="skybook-main">
        {actionMsg && (
          <div
            style={{
              color: "#16a34a",
              backgroundColor: "#f0fdf4",
              border: "1px solid #bbf7d0",
              borderRadius: "10px",
              padding: "12px 16px",
              marginBottom: "18px",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            {actionMsg}
          </div>
        )}

        {errorMsg && (
          <div
            style={{
              color: "#dc2626",
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "10px",
              padding: "12px 16px",
              marginBottom: "18px",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="search-panel" style={{ marginTop: 0, textAlign: "center" }}>
            <p className="flight-subtext">Loading your bookings...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="search-panel" style={{ marginTop: 0, textAlign: "center" }}>
            <h2>{emptyMessage || "You have no bookings"}</h2>
            <p className="flight-subtext" style={{ marginBottom: "18px" }}>
              Search for a flight to make your first booking.
            </p>
            <button
              type="button"
              className="btn-accent-orange"
              onClick={() => navigate("/user")}
            >
              Book a Flight
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {bookings.map((booking) => {
              const flight = booking.flight || {};
              const isConfirmed = booking.status === "CONFIRMED";

              return (
                <div key={booking.id} className="search-panel" style={{ marginTop: 0 }}>
                  {/* Header Row */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "12px",
                      paddingBottom: "14px",
                      borderBottom: "1px solid #cbd5e1",
                    }}
                  >
                    <div>
                      <div className="flight-airline">
                        {flight.airline_name || "Airline"}{" "}
                        {flight.flight_code && (
                          <span className="flight-code-badge">{flight.flight_code}</span>
                        )}
                      </div>
                      <div className="flight-route" style={{ marginTop: "4px" }}>
                        {flight.from_airport || "N/A"} → {flight.to_airport || "N/A"}
                      </div>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "5px 12px",
                          borderRadius: "8px",
                          fontSize: "13px",
                          fontWeight: 700,
                          backgroundColor: isConfirmed ? "#dcfce7" : "#fee2e2",
                          color: isConfirmed ? "#16a34a" : "#dc2626",
                        }}
                      >
                        {booking.status}
                      </span>
                      <div className="flight-price" style={{ marginTop: "6px" }}>
                        Rs {booking.total_price}
                      </div>
                    </div>
                  </div>

                  {/* Flight Snapshot & Booking Details */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                      gap: "14px",
                      marginTop: "16px",
                      fontSize: "14px",
                    }}
                  >
                    <div>
                      <div className="flight-subtext">Booking ID / User</div>
                      <div>
                        #{booking.id} (User ID: {booking.user})
                      </div>
                    </div>

                    <div>
                      <div className="flight-subtext">Booked At</div>
                      <div>{formatDateTime(booking.booked_at)}</div>
                    </div>

                    <div>
                      <div className="flight-subtext">From Airport</div>
                      <div>
                        {flight.from_airport || "N/A"} — {flight.from_airport_name || "—"}
                      </div>
                    </div>

                    <div>
                      <div className="flight-subtext">To Airport</div>
                      <div>
                        {flight.to_airport || "N/A"} — {flight.to_airport_name || "—"}
                      </div>
                    </div>

                    <div>
                      <div className="flight-subtext">Departure Time</div>
                      <div>{formatDateTime(flight.departure_time)}</div>
                    </div>

                    <div>
                      <div className="flight-subtext">Arrival Time</div>
                      <div>{formatDateTime(flight.arrival_time)}</div>
                    </div>

                    <div>
                      <div className="flight-subtext">Flight Status</div>
                      <div>{flight.flight_status || "scheduled"}</div>
                    </div>

                    <div>
                      <div className="flight-subtext">Available Seats at Search</div>
                      <div>{flight.available_seats_at_search ?? "—"}</div>
                    </div>

                    <div>
                      <div className="flight-subtext">Seats Selected</div>
                      <div>{booking.seats_selected}</div>
                    </div>

                    <div>
                      <div className="flight-subtext">Unit Price / Ticket Price</div>
                      <div>
                        Rs {booking.unit_price} / Rs {flight.ticket_price}
                      </div>
                    </div>

                    <div>
                      <div className="flight-subtext">Razorpay Gateway ID (Order)</div>
                      <div style={{ wordBreak: "break-all" }}>
                        {flight.gateway_id || "—"}
                      </div>
                    </div>

                    <div>
                      <div className="flight-subtext">Razorpay Payment ID</div>
                      <div style={{ wordBreak: "break-all" }}>
                        {booking.payment_id || "—"}
                      </div>
                    </div>

                    <div style={{ gridColumn: "1 / -1" }}>
                      <div className="flight-subtext">Razorpay Signature</div>
                      <div style={{ wordBreak: "break-all", fontSize: "12px" }}>
                        {booking.signature || "—"}
                      </div>
                    </div>
                  </div>

                  {/* Status Action (Only CANCELLED allowed) */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginTop: "20px",
                      paddingTop: "14px",
                      borderTop: "1px solid #e2e8f0",
                    }}
                  >
                    {isConfirmed ? (
                      <button
                        type="button"
                        className="btn-outline-blue"
                        style={{ borderColor: "#dc2626", color: "#dc2626" }}
                        disabled={updatingId === booking.id}
                        onClick={() => handleCancelBooking(booking.id)}
                      >
                        {updatingId === booking.id ? "Cancelling..." : "Cancel Booking"}
                      </button>
                    ) : (
                      <span className="flight-subtext">Booking Cancelled</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyBookingsPage;