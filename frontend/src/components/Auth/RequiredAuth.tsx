import { Navigate, Outlet, useLocation } from "react-router-dom";

interface RequireAuthProps {
  user: any; // you can type this better later
}

export default function RequireAuth({ user }: RequireAuthProps) {
  const location = useLocation();

  // If not logged in, send to /signin
  if (!user) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  // If logged in, render the nested routes
  return <Outlet />;
}
