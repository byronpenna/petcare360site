"use client";

import { useEffect, useMemo, useState } from "react";
import { IconLink, IconSearch, IconUnlink, IconX } from "@tabler/icons-react";
import { ApiError, petsApi, type ClientAccount, type Pet } from "@/lib/admin-api";
import { fieldClass } from "./login";

const MAX_RESULTS = 8;

/** Botón que abre el buscador de cuentas existentes. */
export function LinkOwnerButton({ pet, onOpen }: { pet: Pet; onOpen: () => void }) {
  if (pet.propietarioSub) return null;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-semibold text-teal-dark hover:bg-teal-dark/8"
    >
      <IconLink aria-hidden size={18} stroke={1.75} />
      Asociar a cuenta
      <span className="sr-only"> existente para {pet.nombre}</span>
    </button>
  );
}

/**
 * Buscador de cuentas de dueños (rol cliente). La que coincide con el correo
 * de la ficha aparece primero. Al asociar, se anula la invitación pendiente.
 */
export function LinkOwnerPanel({ pet, onLinked, onClose }: { pet: Pet; onLinked: (pet: Pet) => void; onClose: () => void }) {
  const [clients, setClients] = useState<ClientAccount[] | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    petsApi.clients().then(setClients, () => setError("No pudimos cargar las cuentas. Intenta de nuevo."));
  }, []);

  const fichaEmail = pet.propietarioCorreo.toLowerCase();
  const results = useMemo(() => {
    if (!clients) return [];
    const q = query.trim().toLowerCase();
    const list = q ? clients.filter((c) => c.email.toLowerCase().includes(q)) : clients;
    return [...list].sort((a, b) => Number(b.email === fichaEmail) - Number(a.email === fichaEmail)).slice(0, MAX_RESULTS);
  }, [clients, query, fichaEmail]);

  async function link(account: ClientAccount) {
    setBusy(account.sub);
    setError(null);
    try {
      onLinked(await petsApi.linkOwner(pet.id, account.sub));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo asociar. Intenta de nuevo.");
      setBusy(null);
    }
  }

  return (
    <div role="group" aria-label={`Asociar a ${pet.nombre} con una cuenta existente`} className="basis-full rounded-2xl bg-aqua/15 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <p className="text-[0.98rem]">
          Elige la cuenta del dueño. {pet.nombre} aparecerá en su vista «Mi mascota» sin necesidad de invitación.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-teal-dark hover:bg-teal-dark/8"
        >
          <IconX aria-hidden size={20} stroke={1.75} />
          <span className="sr-only">Cerrar</span>
        </button>
      </div>

      <div className="relative mt-3 max-w-md">
        <label htmlFor={`buscar-cuenta-${pet.id}`} className="sr-only">
          Buscar cuenta por correo
        </label>
        <IconSearch aria-hidden size={20} stroke={1.75} className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-muted" />
        <input
          id={`buscar-cuenta-${pet.id}`}
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por correo"
          className={`${fieldClass} pl-11`}
        />
      </div>

      {error && (
        <p role="alert" className="mt-3 font-medium text-[#a2301a]">
          {error}
        </p>
      )}
      {!clients && !error && <p className="mt-3 text-muted">Cargando cuentas…</p>}
      {clients && clients.length === 0 && (
        <p className="mt-3 text-muted">Todavía no hay cuentas de dueños. Usa «Invitar al dueño» para crear la primera.</p>
      )}
      {clients && clients.length > 0 && results.length === 0 && <p className="mt-3 text-muted">Ninguna cuenta coincide con «{query}».</p>}

      {results.length > 0 && (
        <ul role="list" className="mt-3 divide-y divide-teal-dark/10 overflow-hidden rounded-xl bg-white">
          {results.map((c) => (
            <li key={c.sub} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="break-all font-semibold text-ink">{c.email}</p>
                <p className="flex flex-wrap items-center gap-x-2 text-[0.9rem] text-muted">
                  {c.mascotas === 0 ? "Sin mascotas asociadas" : `${c.mascotas} ${c.mascotas === 1 ? "mascota" : "mascotas"}`}
                  {c.email === fichaEmail && (
                    <span className="rounded-full bg-teal-dark px-2 py-0.5 text-[0.78rem] font-semibold text-white">
                      Mismo correo que la ficha
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => link(c)}
                disabled={!!busy}
                className="inline-flex min-h-11 items-center rounded-full bg-teal-dark px-4 font-semibold text-white hover:bg-teal-deep disabled:opacity-60"
              >
                {busy === c.sub ? "Asociando…" : "Asociar"}
                <span className="sr-only"> {c.email}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {clients && clients.length > MAX_RESULTS && !query && (
        <p className="mt-2 text-[0.9rem] text-muted">Mostrando {MAX_RESULTS} de {clients.length}. Escribe para buscar.</p>
      )}
    </div>
  );
}

/** Quitar la asociación, con confirmación en línea. */
export function UnlinkOwner({ pet, onUnlinked }: { pet: Pet; onUnlinked: (pet: Pet) => void }) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!pet.propietarioSub) return null;

  async function unlink() {
    setBusy(true);
    setError(null);
    try {
      onUnlinked(await petsApi.unlinkOwner(pet.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo desvincular. Intenta de nuevo.");
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  }

  if (confirm) {
    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <span className="text-[0.9rem] font-medium text-ink">¿Quitar a {pet.nombre} de esa cuenta?</span>
        <button
          type="button"
          onClick={unlink}
          disabled={busy}
          className="min-h-11 rounded-full bg-[#a2301a] px-3 text-[0.9rem] font-semibold text-white hover:bg-[#8a2915]"
        >
          {busy ? "Quitando…" : "Sí, desvincular"}
        </button>
        <button type="button" onClick={() => setConfirm(false)} className="min-h-11 rounded-full px-3 text-[0.9rem] font-semibold text-teal-dark hover:bg-teal-dark/8">
          No
        </button>
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirm(true)}
        className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-[0.9rem] font-semibold text-teal-dark underline decoration-teal-dark/30 hover:decoration-teal-dark"
      >
        <IconUnlink aria-hidden size={16} stroke={1.75} />
        Desvincular<span className="sr-only"> la cuenta del dueño de {pet.nombre}</span>
      </button>
      {error && (
        <span role="alert" className="text-[0.9rem] font-medium text-[#a2301a]">
          {error}
        </span>
      )}
    </>
  );
}
