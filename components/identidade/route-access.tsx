"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getUnauthorizedRouteRedirect } from "@/app/shared/identidade/permissions";
import { useRole } from "@/components/identidade/rbac-context";

export function RouteAccess({ children }: { children: ReactNode }) {
  const role = useRole();
  const pathname = usePathname();
  const router = useRouter();
  const redirectTo = getUnauthorizedRouteRedirect(role, pathname);

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  return redirectTo ? (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600"
    >
      Redirecionando para a página inicial do seu perfil…
    </div>
  ) : (
    children
  );
}
