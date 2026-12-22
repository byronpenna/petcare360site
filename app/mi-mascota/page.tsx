"use client";

import { AuthShell, WrongRole } from "@/components/admin/auth-shell";
import { MyPets } from "@/components/admin/my-pets";

export default function MiMascotaPage() {
  return (
    <AuthShell badge="Mi mascota">
      {({ roles, expire }) =>
        roles.includes("cliente") ? (
          <MyPets onSessionExpired={expire} />
        ) : roles.includes("superadmin") ? (
          <WrongRole text="Esta es la vista de los dueños. Las fichas se gestionan en el panel." href="/admin/" linkText="Ir al panel" />
        ) : (
          <WrongRole text="Tu cuenta todavía no tiene mascotas asociadas. Pide a la clínica que te envíe una invitación." />
        )
      }
    </AuthShell>
  );
}
