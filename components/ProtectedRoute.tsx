"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("marketlens_token");
    if (!isLoading && !isAuthenticated && !storedToken) {
      router.replace("/login");
    } else {
      setIsChecking(false);
    }
  }, [isAuthenticated, isLoading, router]);

  if (isChecking || isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <p className="text-sm text-slate-500 animate-pulse">
          Verificando sesión...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
