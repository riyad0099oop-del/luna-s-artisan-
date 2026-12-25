import { createFileRoute, Outlet, useNavigate, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { authService } from "../services/authService";
import { AdminLayout } from "../components/admin/AdminLayout";

export const Route = createFileRoute("/admin")({
  component: AdminGuard,
});

function AdminGuard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      try {
        const isAuth = await authService.isAuthenticatedAsync();
        if (!isMounted) return;

        setIsAuthorized(isAuth);
        const isLoginRoute = location.pathname.includes("/login");

        if (!isAuth && !isLoginRoute) {
          navigate({ to: "/admin/login" });
        } else if (isAuth && isLoginRoute) {
          navigate({ to: "/admin" });
        }
      } finally {
        if (isMounted) {
          setIsChecking(false);
        }
      }
    };
    checkAuth();

    return () => {
      isMounted = false;
    };
  }, [location.pathname, navigate]);

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-primary font-bold">
        جاري التحميل...
      </div>
    );
  }

  // The login route doesn't need the AdminLayout
  if (location.pathname.includes("/login")) {
    return <Outlet />;
  }

  if (!isAuthorized) {
    return null;
  }

  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}
