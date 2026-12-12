import { Link, useNavigate } from "react-router-dom";

function AdminHome() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div style={{ maxWidth: "700px", margin: "40px auto", padding: "0 16px" }}>
      <h2>Admin Dashboard</h2>
      <p>Welcome, Admin. Choose an action below:</p>

      <div style={{ display: "flex", gap: "16px", marginTop: "20px" }}>

        <Link to="/admin/users?mode=PENDING">
          <button type="button">Update Users (Pending / Status)</button>
        </Link>

        <Link to="/admin/users">
          <button type="button">List All Users</button>
        </Link>

        <Link to="/admin/flights">
          <button type="button">Manage Flights</button>
        </Link>

        <button type="button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default AdminHome;