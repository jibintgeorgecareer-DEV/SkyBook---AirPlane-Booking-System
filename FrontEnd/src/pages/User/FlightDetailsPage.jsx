import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { bookFlight } from "../../api/flightApi";
import "./UserHomePage.css";

function formatDateTime(value) {
  if (!value) return "Not available";
  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return value;
  return parsedDate.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getSavedFlight(locationState) {
  if (locationState?.flight) {
    return locationState.flight;
  }

  const savedJson = sessionStorage.getItem("selected_flight");
  if (!savedJson) return null;

  try {
    return JSON.parse(savedJson);
  } catch {
    return null;
  }
}

function FlightDetailsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const flight = getSavedFlight(location.state);

  const [showModal, setShowModal] = useState(false);
  const [seatsSelected, setSeatsSelected] = useState(1);
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  if (!flight) {
    return (
      <div className="skybook-page">
        <header className="skybook-navbar">
          <div className="skybook-navbar-inner">
            <Link to="/user" className="skybook-logo">
              <span>✈️</span>
              <span>SkyBook</span>
            </Link>
            <button
              type="button"
              className="btn-outline-blue"
              onClick={() => navigate("/user")}
            >
              Back to Search
            </button>
          </div>
        </header>

        <main className="skybook-main" style={{ paddingTop: "48px" }}>
          <div className="search-panel" style={{ marginTop: 0, textAlign: "center" }}>
            <h2>No flight selected</h2>
            <p className="flight-subtext" style={{ marginBottom: "18px" }}>
              Please search for flights and click Select Flight to view details.
            </p>
            <button
              type="button"
              className="btn-primary-blue"
              onClick={() => navigate("/user")}
            >
              Go to Flight Search
            </button>
          </div>
        </main>
      </div>
    );
  }

  const unitPrice = Number(flight.ticket_price || 0);
  const seatsCount = Math.max(1, Number(seatsSelected) || 1);
  const totalAmount = (unitPrice * seatsCount).toFixed(2);

  const handleOpenModal = () => {
    setErrorText("");
    setConfirmedBooking(null);
    setSeatsSelected(1);
    setPin("");
    setShowModal(true);
  };

  const handlePayAndBook = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorText("");

    try {
      const payload = {
        flight_code: flight.flight_code || "",
        airline_name: flight.airline_name,
        from_airport: flight.from_airport,
        from_airport_name: flight.from_airport_name || "",
        departure_time: flight.departure_time || "",
        to_airport: flight.to_airport,
        to_airport_name: flight.to_airport_name || "",
        arrival_time: flight.arrival_time || "",
        flight_status: flight.flight_status || "scheduled",
        available_seats_at_search: flight.available_seats ?? 50,
        ticket_price: flight.ticket_price,
        seats_selected: seatsCount,
        account_pin: pin,
      };

      const result = await bookFlight(payload);
      setConfirmedBooking(result);
    } catch (err) {
      setErrorText(
        err.response?.data?.error ||
          err.response?.data?.detail ||
          "Booking failed. Please check your login or try again."
      );
    } finally {
      setLoading(false);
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

          <button
            type="button"
            className="btn-outline-blue"
            onClick={() => navigate("/user")}
          >
            Back to Search
          </button>
        </div>
      </header>

      <section className="skybook-hero" style={{ paddingBottom: "72px" }}>
        <div className="skybook-hero-content">
          <h1>
            {flight.airline_name}{" "}
            {flight.flight_code ? `(${flight.flight_code})` : ""}
          </h1>
          <p>
            {flight.from_airport || "N/A"} → {flight.to_airport || "N/A"}
          </p>
        </div>
      </section>

      <main className="skybook-main">
        <div className="search-panel">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "16px",
              paddingBottom: "18px",
              borderBottom: "1px solid #cbd5e1",
            }}
          >
            <div>
              <div className="flight-airline">
                {flight.airline_name}
                {flight.flight_code && (
                  <span className="flight-code-badge">{flight.flight_code}</span>
                )}
              </div>
              <div className="flight-subtext">
                Status: <strong>{flight.flight_status || "scheduled"}</strong>
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <div className="flight-price">Rs {flight.ticket_price}</div>
              <div className="flight-subtext">
                Available Seats: <strong>{flight.available_seats}</strong>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "18px",
              marginTop: "20px",
            }}
          >
            <div>
              <div className="flight-subtext">From Airport</div>
              <div className="flight-route">
                {flight.from_airport || "N/A"} — {flight.from_airport_name || "Departure"}
              </div>
            </div>

            <div>
              <div className="flight-subtext">To Airport</div>
              <div className="flight-route">
                {flight.to_airport || "N/A"} — {flight.to_airport_name || "Arrival"}
              </div>
            </div>

            <div>
              <div className="flight-subtext">Departure Time</div>
              <div className="flight-route">{formatDateTime(flight.departure_time)}</div>
            </div>

            <div>
              <div className="flight-subtext">Arrival Time</div>
              <div className="flight-route">{formatDateTime(flight.arrival_time)}</div>
            </div>

            <div>
              <div className="flight-subtext">Ticket Price</div>
              <div className="flight-route">Rs {flight.ticket_price}</div>
            </div>

            <div>
              <div className="flight-subtext">Seats Available</div>
              <div className="flight-route">{flight.available_seats} seats</div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
              marginTop: "28px",
            }}
          >
            <button
              type="button"
              className="btn-outline-blue"
              onClick={() => navigate("/user")}
            >
              Search Again
            </button>
            <button
              type="button"
              className="btn-accent-orange"
              onClick={handleOpenModal}
            >
              Book Flight
            </button>
          </div>
        </div>
      </main>

      {/* Mock Razorpay Popup Window */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 100,
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "420px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              boxShadow: "0 10px 30px rgba(15, 23, 42, 0.2)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg, #0f172a, #1e3a8a)",
                color: "#ffffff",
                padding: "16px 20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: "17px" }}>Razorpay Mock Pay</div>
                <div style={{ fontSize: "12px", opacity: 0.85 }}>
                  {flight.airline_name} ({flight.from_airport} → {flight.to_airport})
                </div>
              </div>
              <span
                style={{
                  backgroundColor: "#38bdf8",
                  color: "#0f172a",
                  fontSize: "11px",
                  fontWeight: 700,
                  padding: "4px 8px",
                  borderRadius: "6px",
                }}
              >
                MOCK
              </span>
            </div>

            {!confirmedBooking ? (
              <form
                onSubmit={handlePayAndBook}
                style={{
                  padding: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <label
                    htmlFor="seatsSelected"
                    style={{ fontSize: "13px", fontWeight: 600, color: "#64748b" }}
                  >
                    Number of Seats
                  </label>
                  <input
                    id="seatsSelected"
                    type="number"
                    min="1"
                    max={flight.available_seats || 50}
                    value={seatsSelected}
                    onChange={(e) => setSeatsSelected(e.target.value)}
                    required
                    style={{
                      padding: "10px 12px",
                      fontSize: "15px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      color: "#1e293b",
                    }}
                  />
                </div>

                <div
                  style={{
                    backgroundColor: "#e7f0ff",
                    borderRadius: "10px",
                    padding: "12px 14px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#64748b" }}>
                    Total Amount
                  </span>
                  <span style={{ fontSize: "20px", fontWeight: 700, color: "#0b5ed7" }}>
                    Rs {totalAmount}
                  </span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <label
                    htmlFor="accountPin"
                    style={{ fontSize: "13px", fontWeight: 600, color: "#64748b" }}
                  >
                    Enter PIN
                  </label>
                  <input
                    id="accountPin"
                    type="password"
                    placeholder="Enter PIN"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    style={{
                      padding: "10px 12px",
                      fontSize: "15px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      color: "#1e293b",
                    }}
                  />
                </div>

                {errorText && (
                  <div
                    style={{
                      color: "#dc2626",
                      backgroundColor: "#fef2f2",
                      border: "1px solid #fecaca",
                      borderRadius: "8px",
                      padding: "10px 12px",
                      fontSize: "14px",
                    }}
                  >
                    {errorText}
                  </div>
                )}

                <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
                  <button
                    type="button"
                    className="btn-outline-blue"
                    style={{ flex: 1 }}
                    onClick={() => setShowModal(false)}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-accent-orange"
                    style={{ flex: 1 }}
                    disabled={loading}
                  >
                    {loading ? "Processing..." : "Pay & Book"}
                  </button>
                </div>
              </form>
            ) : (
              <div
                style={{
                  padding: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                <div
                  style={{
                    color: "#16a34a",
                    backgroundColor: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                    borderRadius: "8px",
                    padding: "12px 14px",
                    fontSize: "14px",
                    lineHeight: 1.5,
                  }}
                >
                  <strong>Flight Booked!</strong>
                  <div>Booking ID: #{confirmedBooking.id}</div>
                  <div>Gateway ID: {confirmedBooking.flight?.gateway_id}</div>
                  <div>Payment ID: {confirmedBooking.payment_id}</div>
                  <div>Seats: {confirmedBooking.seats_selected}</div>
                  <div>Total Paid: Rs {confirmedBooking.total_price}</div>
                </div>

                <button
                  type="button"
                  className="btn-primary-blue"
                  onClick={() => {
                    setShowModal(false);
                    navigate("/user");
                  }}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default FlightDetailsPage;
