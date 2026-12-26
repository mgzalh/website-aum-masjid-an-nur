import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { sesi } from "../lib/api";

/** Halaman dashboard hanya bisa dibuka setelah login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const location = useLocation();
  if (!sesi.ada()) {
    return <Navigate to="/masuk" replace state={{ dari: location.pathname }} />;
  }
  return <>{children}</>;
}
