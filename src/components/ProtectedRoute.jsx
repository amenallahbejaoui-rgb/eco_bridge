import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = useAuthStore((s) => s.token);
  const roleId = useAuthStore((s) => s.roleId);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && (!roleId || !allowedRoles.includes(Number(roleId)))) {
    return <Navigate to="/" replace />;
  }

  return children;
}