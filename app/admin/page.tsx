"use client";

import { AuthShell, WrongRole } from "@/components/admin/auth-shell";
import { PetsPanel } from "@/components/admin/pets-panel";

export default function AdminPage() {
  return (
    <AuthShell badge="Panel">
      {({ roles, expire }) =>
        roles.includes("superadmin") ? (
          <PetsPanel onSessionExpired={expire} />
        ) : roles.includes("cliente") ? (
          <WrongRole text="Esta cuenta es de dueño de mascota. Tus fichas están en «Mi mascota»." href="/mi-mascota/" linkText="Ver mi mascota" />
        ) : (
          <WrongRole text="Tu cuenta todavía no tiene un rol asignado. Pide acceso al personal de la clínica." />
        )
      }
    </AuthShell>
  );
}
