import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { searchFlights } from "../../api/flightApi";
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

function UserHomePage() {
  const navigate = useNavigate();

  const [fromAirport, setFromAirport] = useState("");
  const [toAirport, setToAirport] = useState("");
  const [travelDate, setTravelDate] = useState("");

  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    navigate("/login");
  };

  const handleBookings = () => {
  navigate("/user/mybookings");
};

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setHasSearched(true);

  

    try {
      const results = await searchFlights({
        fromAirport,
        toAirport,
        travelDate,
      });
      setFlights(Array.isArray(results) ? results : []);
    } catch (err) {
      const responseData = err.response?.data;
      const errorMessage =
        responseData?.error ||
        responseData?.detail ||
        (responseData?.travel_date && responseData.travel_date[0]) ||
        "Unable to fetch flights right now.";
      setError(errorMessage);
      setFlights([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectFlight = (selectedFlight) => {
    sessionStorage.setItem("selected_flight", JSON.stringify(selectedFlight));
    navigate("/user/flight-details", {
    state: { flight: selectedFlight },
    });
  };

  return (
    <div className="skybook-page">
      {/* Top Navbar */}
      <header className="skybook-navbar">
        <div className="skybook-navbar-inner">
          <Link to="/user" className="skybook-logo">
            <span>✈️</span>
            <span>SkyBook</span>
          </Link>

          <div className="skybook-nav-actions">
            <button
              type="button"
              className="btn-outline-blue"
              onClick={handleLogout}
            >
              Logout
            </button>

            <button
              type="button"
              className="btn-outline-blue"
              onClick={handleBookings}>
              MyBookings
            </button>
          </div>
        </div>
      </header>

      {/* Sky Gradient Hero Section */}
      <section className="skybook-hero">
        <svg
          className="hero-plane-one"
          viewBox="0 0 24 24"
          fill="#FFFFFF"
          aria-hidden="true"
        >
          <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
        </svg>

        <svg
          className="hero-plane-two"
          viewBox="0 0 24 24"
          fill="#FFFFFF"
          aria-hidden="true"
        >
          <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
        </svg>

        <div className="skybook-hero-content">
          <h1>Where will you fly next?</h1>
          <p>Search live flights by city or airport code and book in seconds.</p>
        </div>
      </section>

      {/* Centered Search Panel & Flight Results */}
      <main className="skybook-main">
        <div className="search-panel">
          <form className="search-form-grid" onSubmit={handleSearchSubmit}>
            <div className="form-field">
              <label htmlFor="from_airport">From</label>
              <input
                id="from_airport"
                type="text"
                placeholder="Kochi or COK"
                value={fromAirport}
                onChange={(e) => setFromAirport(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="to_airport">To</label>
              <input
                id="to_airport"
                type="text"
                placeholder="Delhi or DEL"
                value={toAirport}
                onChange={(e) => setToAirport(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="travel_date">Date</label>
              <input
                id="travel_date"
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn-accent-orange"
              disabled={loading}
            >
              {loading ? "Searching..." : "Search Flights"}
            </button>
          </form>

          {error && <div className="message-error">{error}</div>}
        </div>

        {/* Flight Results List */}
        {loading && <p className="message-info">🔍 Searching live flights...</p>}

        {!loading && hasSearched && !error && flights.length === 0 && (
          <p className="message-info">
            No flights found for your search. Try another city, IATA code, or leave the date empty.
          </p>
        )}

        {!loading && flights.length > 0 && (
          <section className="results-section">
            <div className="results-header">
              <h2>Available Flights</h2>
              <span className="results-count">
                {flights.length} {flights.length === 1 ? "flight" : "flights"} found
              </span>
            </div>

            <div className="flight-list">
              {flights.map((flight, index) => (
                <div
                  key={`${flight.flight_code}-${flight.departure_time}-${index}`}
                  className="flight-card"
                >
                  <div>
                    <div className="flight-airline">
                      {flight.airline_name}
                      {flight.flight_code && (
                        <span className="flight-code-badge">
                          {flight.flight_code}
                        </span>
                      )}
                    </div>

                    <div className="flight-route">
                      {flight.from_airport || "N/A"} ({flight.from_airport_name || "Departure"}) →{" "}
                      {flight.to_airport || "N/A"} ({flight.to_airport_name || "Arrival"})
                    </div>

                    <div clasRs Name="flight-subtext">
                      Departure: {formatDateTime(flight.departure_time)} | Arrival:{" "}
                      {formatDateTime(flight.arrival_time)} | Status:{" "}
                      <strong>{flight.flight_status}</strong>|
                      Available Seats:{flight.available_seats}
                    </div>
                  </div>

                  <div className="flight-price-box">
                    <div className="flight-price">Rs {flight.ticket_price}</div>
                    <button
                      type="button"
                      className="btn-primary-blue"
                      onClick={() => handleSelectFlight(flight)}>
                      Select Flight
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default UserHomePage;