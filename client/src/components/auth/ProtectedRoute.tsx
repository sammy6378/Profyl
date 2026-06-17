import { useEffect, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@/api/store/store";

type ProtectedRouteProps = {
  children: ReactNode;
};

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrated = useAuthStore((state) => state.hydrated);
  const setReturnTo = useAuthStore((state) => state.setReturnTo);
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setReturnTo(`${location.pathname}${location.search}`);
    }
  }, [isAuthenticated, location.pathname, location.search, setReturnTo]);

  if (!hydrated) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  return children;
}
