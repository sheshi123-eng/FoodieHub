import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import localStorageService from "../services/localStorageService";

function ProtectedRoute({ allowedRole }) {
  const { isAuthenticated } = useAuth();

  const savedRole = localStorageService.getItem(
    "foodiehub_role",
    "customer"
  );
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && savedRole !== allowedRole) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
export default ProtectedRoute;
