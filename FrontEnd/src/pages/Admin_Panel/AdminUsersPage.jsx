import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  fetchAllUsers,
  fetchPendingUsers,
  updateUserStatus,
} from "../../api/adminApi";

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
  if (data.error) {
    return data.error;
  }
  if (data.detail) {
    return data.detail;
  }
  if (data.approval_status) {
    return Array.isArray(data.approval_status)
      ? data.approval_status.join(", ")
      : String(data.approval_status);
  }
  return JSON.stringify(data);
}

function AdminUsersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get("mode") === "PENDING" ? "PENDING" : "ALL";

  const [users, setUsers] = useState([]);
  const [viewMode, setViewMode] = useState(initialMode);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const modeFromUrl = searchParams.get("mode") === "PENDING" ? "PENDING" : "ALL";
    setViewMode(modeFromUrl);
  }, [searchParams]);

  const loadUsers = async (mode = viewMode) => {
    setLoading(true);
    setError("");
    try {
      const data =
        mode === "PENDING" ? await fetchPendingUsers() : await fetchAllUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(formatApiError(err, "Failed to load users. Please login as Admin."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(viewMode);
  }, [viewMode]);

  const switchMode = (mode) => {
    setSearchParams({ mode });
    setViewMode(mode);
  };

  const handleStatusUpdate = async (userId, nextStatus) => {
    setUpdatingId(userId);
    setError("");
    setStatusMessage("");

    try {
      const res = await updateUserStatus(userId, nextStatus);
      setStatusMessage(
        res?.Message || `User #${userId} updated to ${nextStatus}.`
      );
      await loadUsers(viewMode);
    } catch (err) {
      console.error("Status update failed:", err);
      setError(formatApiError(err, "Could not update user status."));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div style={{ maxWidth: "900px", margin: "30px auto", padding: "0 16px" }}>
      <div style={{ marginBottom: "12px" }}>
        <Link to="/admin">← Back to Admin Home</Link>
      </div>

      <h2>
        {viewMode === "PENDING"
          ? "Update Users (Pending / Rejected)"
          : "All Users"}
      </h2>

      <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
        <button
          type="button"
          onClick={() => switchMode("ALL")}
          disabled={viewMode === "ALL"}
        >
          All Users
        </button>
        <button
          type="button"
          onClick={() => switchMode("PENDING")}
          disabled={viewMode === "PENDING"}
        >
          Update Users (Pending)
        </button>
        <button type="button" onClick={() => loadUsers(viewMode)}>
          Refresh
        </button>
      </div>

      {statusMessage && <p style={{ color: "green" }}>{statusMessage}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {loading ? (
        <p>Loading users...</p>
      ) : users.length === 0 ? (
        <p>No users found.</p>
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
              <th>Username</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.username}</td>
                <td>{user.email}</td>
                <td>{user.phone || "-"}</td>
                <td>{user.role}</td>
                <td>{user.approval_status || "-"}</td>
                <td>
                  <button
                    type="button"
                    disabled={updatingId === user.id}
                    onClick={() => handleStatusUpdate(user.id, "APPROVED")}
                  >
                    Approve
                  </button>{" "}
                  <button
                    type="button"
                    disabled={updatingId === user.id}
                    onClick={() => handleStatusUpdate(user.id, "REJECTED")}
                  >
                    Reject
                  </button>{" "}
                  <button
                    type="button"
                    disabled={updatingId === user.id}
                    onClick={() => handleStatusUpdate(user.id, "PENDING")}
                  >
                    Pending
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminUsersPage;