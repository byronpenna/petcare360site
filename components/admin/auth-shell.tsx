"use client";

import { useCallback, useEffect, useState } from "react";
import { IconLogout } from "@tabler/icons-react";
import { fetchUserAttributes, getCurrentUser, signOut } from "aws-amplify/auth";
import { configureAuth, currentRoles, type Role } from "@/lib/admin-api";
import { Login } from "./login";

configureAuth();

export type SignedIn = { email: string; roles: Role[]; expire: () => void };

type Session = { state: "loading" } | { state: "out"; expired?: boolean } | ({ state: "in" } & Omit<SignedIn, "expire">);

/**
 * Encabezado + inicio de sesión compartidos por el panel (/admin) y la vista
 * de dueños (/mi-mascota). Con sesión iniciada, dibuja `children`.
 */
export function AuthShell({
  badge,
  children,
}: {
  badge: string;
  children: (user: SignedIn) => React.ReactNode;
}) {
  const [session, setSession] = useState<Session>({ state: "loading" });

  const load = useCallback(async () => {
    try {
      await getCurrentUser();
      const [attrs, roles] = await Promise.all([
        fetchUserAttributes(),
        // Token nuevo: los roles pueden haber cambiado desde el último ingreso.
        currentRoles(true),
      ]);
      setSession({ state: "in", email: attrs.email ?? "", roles });
    } catch {
      setSession({ state: "out" });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const expire = useCallback(() => {
    signOut().finally(() => setSession({ state: "out", expired: true }));
  }, []);

  return (
    <div className="min-h-dvh">
      <header className="border-b border-teal-dark/10 bg-bg">
        <div className="mx-auto flex h-[4.5rem] max-w-[1200px] items-center gap-4 px-5 sm:px-8">
          <a href="/" className="shrink-0 rounded-md" aria-label="Ir al sitio de PetCare 360">
            <img src="/brand/logo-petcare360.png" alt="PetCare 360 Veterinaria" width={443} height={244} className="h-11 w-auto mix-blend-multiply" />
          </a>
          <span className="rounded-full bg-teal-dark px-3 py-0.5 text-[0.85rem] font-semibold text-white">{badge}</span>
          {session.state === "in" && (
            <div className="ml-auto flex items-center gap-3">
              <span className="hidden text-[0.95rem] text-muted sm:inline">{session.email}</span>
              <button
                type="button"
                onClick={() => signOut().finally(() => setSession({ state: "out" }))}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-semibold text-teal-dark hover:bg-teal-dark/8"
              >
                <IconLogout aria-hidden size={19} stroke={1.75} />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 lg:py-16">
        {session.state === "loading" && <p className="text-muted">Cargando…</p>}
        {session.state === "out" && (
          <div className="flex flex-col items-center gap-4">
            {session.expired && (
              <p role="status" className="max-w-md text-center font-medium text-teal-dark">
                Tu sesión terminó. Vuelve a entrar para seguir.
              </p>
            )}
            <Login onSignedIn={load} />
          </div>
        )}
        {session.state === "in" && children({ email: session.email, roles: session.roles, expire })}
      </main>
    </div>
  );
}

/** Aviso cuando la cuenta no tiene el rol que pide la página. */
export function WrongRole({ text, href, linkText }: { text: string; href?: string; linkText?: string }) {
  return (
    <div className="mx-auto max-w-md rounded-[var(--radius-card)] bg-white p-6 text-center shadow-card sm:p-8">
      <p className="text-[1.05rem]">{text}</p>
      {href && (
        <a
          href={href}
          className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-teal-dark px-6 font-semibold text-white hover:bg-teal-deep"
        >
          {linkText}
        </a>
      )}
    </div>
  );
}
