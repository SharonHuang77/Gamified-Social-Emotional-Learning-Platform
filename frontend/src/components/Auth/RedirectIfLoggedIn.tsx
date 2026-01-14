import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

interface User {
  role?: string | null;
}

interface Props {
  user?: User | null;
  children: ReactNode;
}

export default function RedirectIfLoggedIn({ user, children }: Props) {
  if (user) {
    // If already authenticated, send them where they belong
    const home = user.role === "teacher"
      ? "/teacherhomepage"
      : "/studenthomepage";
    return <Navigate to={home} replace />;
  }

  // Return children wrapped in a fragment to satisfy JSX return
  return <>{children}</>;
}