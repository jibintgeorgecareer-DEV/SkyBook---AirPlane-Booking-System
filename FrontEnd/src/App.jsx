import { BrowserRouter, Route, Routes } from "react-router-dom";
import AdminHome from "./pages/Admin_Panel/AdminHome";
import AdminUsersPage from "./pages/Admin_Panel/AdminUsersPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AllUsersPage from "./pages/Admin_Panel/AllUsersPage";
import UserHomePage from "./pages/User/UserHomePage";
import FlightDetailsPage from "./pages/User/FlightDetailsPage";
import MyBookingsPage from "./pages/User/MyBookingsPage";
import AdminFlightsPage from "./pages/Admin_Panel/AdminFlightsPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Admin routes */}
        <Route path="/admin" element={<AdminHome />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/all-users" element={<AllUsersPage />} />
        <Route path="/admin/flights" element={<AdminFlightsPage />} />

        {/* User routes */}
        <Route path="/user" element={<UserHomePage />} />
        <Route path="/user/flight-details" element={<FlightDetailsPage />} />
        <Route path="/user/mybookings/" element={<MyBookingsPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;