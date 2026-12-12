import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchBookedFlights, updateBookedFlight } from "../../api/adminApi";

function formatApiError(err, fallbackMessage) {
  const data = err.response?.data;

  if (!data) {
    return err.message || fallbackMessage;
  }
  if (typeof data === "string") {
    return data;
  }
  if (data.Message) {
    return data.Message;
  }
  if (data.message) {
    return data.message;
  }
  if (data.error) {
    return data.error;
  }
  if (data.detail) {
    return data.detail;
  }
  return JSON.stringify(data);
}

function AdminFlightsPage() {
  const [flights, setFlights] = useState([]);
  const [edits, setEdits] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadFlights = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchBookedFlights();
      const list = Array.isArray(data?.bookings) ? data.bookings : [];
      setFlights(list);

      const initialEdits = {};
      list.forEach((item) => {
        initialEdits[item.id] = {
          arrival_time: item.arrival_time || "",
          status: item.flight_status || item.status || "scheduled",
        };
      });
      setEdits(initialEdits);
    } catch (err) {
      setError(
        formatApiError(err, "Failed to load booked flights. Please login as Admin.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFlights();
  }, []);

  const handleFieldChange = (flightId, field, value) => {
    setEdits((prev) => ({
      ...prev,
      [flightId]: {
        ...(prev[flightId] || {}),
        [field]: value,
      },
    }));
  };

  const handleSave = async (flightId) => {
    const rowEdit = edits[flightId];
    if (!rowEdit) return;

    setUpdatingId(flightId);
    setError("");
    setStatusMessage("");

    try {
      const res = await updateBookedFlight(flightId, {
        arrival_time: rowEdit.arrival_time,
        status: rowEdit.status,
      });
      setStatusMessage(
        res?.message || res?.Message || `Booked flight #${flightId} updated.`
      );
      await loadFlights();
    } catch (err) {
      console.error("Flight update failed:", err);
      setError(formatApiError(err, "Could not update booked flight."));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div style={{ maxWidth: "1100px", margin: "30px auto", padding: "0 16px" }}>
      <div style={{ marginBottom: "12px" }}>
        <Link to="/admin">← Back to Admin Home</Link>
      </div>

      <h2>Booked Flights Management</h2>

      <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
        <button type="button" onClick={loadFlights}>
          Refresh
        </button>
      </div>

      {statusMessage && <p style={{ color: "green" }}>{statusMessage}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {loading ? (
        <p>Loading booked flights...</p>
      ) : flights.length === 0 ? (
        <p>No booked flights found.</p>
      ) : (
        <table
          border="1"
          cellPadding="8"
          cellSpacing="0"
          style={{ width: "100%", borderCollapse: "collapse" }}
        >
          <thead>
            <tr>
              <th>ID</th>
              <th>Flight Code</th>
              <th>Airline</th>
              <th>Route</th>
              <th>Departure</th>
              <th>Arrival Time</th>
              <th>Status</th>
              <th>Price</th>
              <th>Gateway ID</th>
              <th>Save</th>
            </tr>
          </thead>
          <tbody>
            {flights.map((item) => {
              const rowEdit = edits[item.id] || {
                arrival_time: item.arrival_time || "",
                status: item.flight_status || item.status || "",
              };

              return (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.flight_code || "-"}</td>
                  <td>{item.airline_name}</td>
                  <td>
                    {item.from_airport} → {item.to_airport}
                  </td>
                  <td>{item.departure_time || "-"}</td>
                  <td>
                    <input
                      type="text"
                      value={rowEdit.arrival_time}
                      onChange={(e) =>
                        handleFieldChange(item.id, "arrival_time", e.target.value)
                      }
                      style={{ width: "170px" }}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      value={rowEdit.status}
                      onChange={(e) =>
                        handleFieldChange(item.id, "status", e.target.value)
                      }
                      style={{ width: "120px" }}
                    />
                  </td>
                  <td>Rs {item.ticket_price}</td>
                  <td>{item.gateway_id || "-"}</td>
                  <td>
                    <button
                      type="button"
                      disabled={updatingId === item.id}
                      onClick={() => handleSave(item.id)}
                    >
                      {updatingId === item.id ? "Saving..." : "Save"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminFlightsPage;