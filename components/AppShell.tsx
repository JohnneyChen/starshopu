"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AppHeader } from "./AppHeader";
import { LoadingScreen } from "./LoadingScreen";
import { UserProvider, useUser } from "./UserProvider";

function Guard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user && path !== "/login") {
      router.replace("/login");
    }
    if (user && path === "/login") {
      router.replace("/calendar");
    }
  }, [user, loading, path, router]);

  if (path === "/login") {
    return <>{children}</>;
  }
  if (loading || !user) {
    return <LoadingScreen />;
  }

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <Guard>{children}</Guard>
    </UserProvider>
  );
}
