import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import SessionExpiryWarning from "./components/SessionExpiryWarning";
import { useSessionManager } from "./hooks/useSessionManager";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuthStore } from "./store/authStore";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import CreateDonation from "./pages/CreateDonation";
import DonorDashboard from "./pages/DonorDashboard";
import MyDonations from "./pages/MyDonations";
import DonationDetails from "./pages/DonationDetails";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminDonations from "./pages/admin/Donations";
import Assignments from "./pages/admin/Assignments";
import Users from "./pages/admin/Users";
import VolunteerDashboard from "./pages/volunteer/Dashboard";
import MissionList from "./pages/volunteer/MissionList";
import MissionDetail from "./pages/volunteer/MissionDetail";
import CharityDashboard from "./pages/charity/Dashboard";
import BrowseDonations from "./pages/charity/BrowseDonations";
import CharityDonationDetail from "./pages/charity/DonationDetail";
import AcceptedDonations from "./pages/charity/AcceptedDonations";

function RootRoute() {
  const token = useAuthStore((s) => s.token);
  const roleId = Number(useAuthStore((s) => s.roleId));

  if (token && roleId === 1) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Dashboard />;
}

function AppContent() {
  // Set up session expiry monitoring
  useSessionManager(
    (secondsRemaining) => {
      // Warning callback - 5 minutes before expiry
      window.__sessionWarning?.(secondsRemaining);
    },
    (reason) => {
      // Expiry callback
      window.__sessionExpired?.(reason);
    }
  );

  return (
    <>
      {/* 🔥 NAVBAR GLOBAL */}
      <Navbar />

      <Routes>

        <Route path="/" element={<RootRoute />} />

        {/* PUBLIC */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* PROTECTED */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={[1]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/donations"
          element={
            <ProtectedRoute allowedRoles={[1]}>
              <AdminDonations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/assignments"
          element={
            <ProtectedRoute allowedRoles={[1]}>
              <Assignments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={[1]}>
              <Users />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donor"
          element={
            <ProtectedRoute allowedRoles={[2]}>
              <DonorDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/charity"
          element={
            <ProtectedRoute allowedRoles={[3]}>
              <CharityDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/charity/browse"
          element={
            <ProtectedRoute allowedRoles={[3]}>
              <BrowseDonations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/charity/browse/:id"
          element={
            <ProtectedRoute allowedRoles={[3]}>
              <CharityDonationDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/charity/donations"
          element={
            <ProtectedRoute allowedRoles={[3]}>
              <AcceptedDonations />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={[1, 2, 3, 4]}>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/volunteer"
          element={
            <ProtectedRoute allowedRoles={[4]}>
              <VolunteerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/volunteer/missions"
          element={
            <ProtectedRoute allowedRoles={[4]}>
              <MissionList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/volunteer/missions/:id"
          element={
            <ProtectedRoute allowedRoles={[4]}>
              <MissionDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/donor/create"
          element={
            <ProtectedRoute allowedRoles={[2]}>
              <CreateDonation />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donor/donations"
          element={
            <ProtectedRoute allowedRoles={[2]}>
              <MyDonations />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donor/donations/:id"
          element={
            <ProtectedRoute allowedRoles={[2]}>
              <DonationDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to={Number(useAuthStore.getState().roleId) === 1 ? "/admin/dashboard" : "/"} replace />}
        />

      </Routes>

      {/* Session expiry warning modal */}
      <SessionExpiryWarning />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}