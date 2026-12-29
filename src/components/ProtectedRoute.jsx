
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function ProtectedRoute({ allowedRole }) {
  const { isAuthenticated, user, loading } = useAuth();

  // Wait until the saved JWT has been validated
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFAF6]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />
          <p className="mt-4 text-sm font-medium text-gray-600">
            Verifying your session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const roleHome =
      user.role === "restaurant"
        ? "/restaurant/dashboard"
        : user.role === "delivery"
          ? "/delivery/dashboard"
          : "/";

    return <Navigate to={roleHome} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
