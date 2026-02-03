import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth, type AppRole } from "@/hooks/useAuth";

interface RequireAuthProps {
  children: ReactNode;
  redirectTo?: string;
  allowedRoles?: AppRole[];
  unauthorizedTo?: string;
}

export function RequireAuth({
  children,
  redirectTo = "/auth",
  allowedRoles,
  unauthorizedTo = "/",
}: RequireAuthProps) {
  const { user, isLoading, role } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={redirectTo} replace />;
  }

  if (allowedRoles && (!role || !allowedRoles.includes(role))) {
    return <Navigate to={unauthorizedTo} replace />;
  }

  return <>{children}</>;
}
