"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { DashboardHeader } from "@/components/dashboard-header";
import { RoleProvider } from "@/components/identidade/rbac-context";
import { RouteAccess } from "@/components/identidade/route-access";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import {
  canAccessPath,
  getRoleHomeRoute,
  type Role,
} from "@/app/shared/identidade/permissions";
import { navigationItems } from "@/app/shared/plataforma/navigation";

function LoggedOutState({ onResume }: { onResume: () => void }) {
  return (
    <section className="mx-auto max-w-xl border border-slate-200 bg-white p-8 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
        Sessão encerrada
      </p>
      <h1 className="mt-3 text-xl font-bold text-slate-950">
        Você saiu da plataforma
      </h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Esta demonstração não está conectada a um provedor de autenticação.
      </p>
      <button
        type="button"
        onClick={onResume}
        className="mt-5 min-h-10 bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"
      >
        Retomar demonstração
      </button>
    </section>
  );
}

export function DashboardShell({
  children,
  initialRole = "GESTOR",
}: {
  children: React.ReactNode;
  initialRole?: Role;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [role, setRole] = useState<Role>(initialRole);
  const [loggedOut, setLoggedOut] = useState(false);

  const allowedNavigation = navigationItems.filter((item) =>
    canAccessPath(role, item.href),
  );

  const handleLogout = () => setLoggedOut(true);
  const handleResume = () => setLoggedOut(false);
  const handleRoleChange = async (nextRole: Role) => {
    if (nextRole === role) return;
    const response = await fetch("/api/auth/switch-role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ role: nextRole }),
    });
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      throw new Error(body.error ?? "Não foi possível trocar de perfil.");
    }

    setRole(nextRole);
    setLoggedOut(false);

    // Cada perfil começa em uma tela compatível com suas permissões.
    // Isso evita deixar a demonstração em uma rota que geraria o aviso de acesso restrito.
    const home = getRoleHomeRoute(nextRole);
    if (pathname !== home) router.replace(home);
  };
  const expandSidebar = () => setSidebarExpanded(true);
  const collapseSidebar = () => setSidebarExpanded(false);

  return (
    <div className="min-h-[100dvh] bg-transparent text-slate-900 md:flex">
      <DashboardSidebar
        pathname={pathname}
        items={allowedNavigation}
        expanded={sidebarExpanded}
        onMouseEnter={expandSidebar}
        onMouseLeave={collapseSidebar}
      />

      <div className="min-w-0 flex-1">
        <DashboardHeader
          role={role}
          onRoleChange={handleRoleChange}
          onLogout={handleLogout}
        />

        <main className="w-full px-3 pb-24 pt-4 sm:p-6 sm:pb-6">
          {loggedOut ? (
            <LoggedOutState onResume={handleResume} />
          ) : (
            <RoleProvider role={role}>
              <RouteAccess>{children}</RouteAccess>
            </RoleProvider>
          )}
        </main>
      </div>
    </div>
  );
}
