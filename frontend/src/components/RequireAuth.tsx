import { Navigate, useLocation } from "react-router-dom";
import type { UserRole } from "../types";

interface RequireAuthProps {
  children: React.ReactNode;
  isAuthenticated: boolean;
  allowedRoles?: UserRole[];
  user: { role: UserRole } | null;
}

export function RequireAuth({
  children,
  isAuthenticated,
  allowedRoles,
  user,
}: RequireAuthProps) {
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/"} replace />;
  }

  return <>{children}</>;
}
