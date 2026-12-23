"use client";

import { useEffect, useMemo, useState } from "react";
import { IconPencil, IconPhoto, IconPlus, IconSearch, IconTrash } from "@tabler/icons-react";
import { ApiError, petsApi, type Pet, type PetInput } from "@/lib/admin-api";
import { formatAge, formatFechaCita, formatHora, SPECIES_LABEL, splitCitas } from "@/lib/pet-schema";
import { PetForm } from "./pet-form";
import { PetDetail } from "./pet-detail";
import { WriteOwner } from "./write-owner";
import { InviteButton, InvitePanel, OwnerStatus } from "./invite-owner";
import { LinkOwnerButton, LinkOwnerPanel, UnlinkOwner } from "./link-owner";
import { fieldClass, primaryButton } from "./login";

type Editing = { mode: "new" } | { mode: "edit"; pet: Pet } | null;

export function PetsPanel({ onSessionExpired }: { onSessionExpired: () => void }) {
  const [pets, setPets] = useState<Pet[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Editing>(null);
  // Ficha abierta (datos, citas y medicinas).
  const [viewing, setViewing] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  // Enlaces de invitación recién creados, por ficha.
  const [links, setLinks] = useState<Record<string, string>>({});
  // Ficha con el buscador de cuentas abierto.
  const [linking, setLinking] = useState<string | null>(null);

  function replacePet(updated: Pet) {
    setPets((list) => (list ?? []).map((x) => (x.id === updated.id ? updated : x)));
  }

  function handleError(err: unknown): never {
    if (err instanceof ApiError && err.status === 401) onSessionExpired();
    throw err;
  }

  useEffect(() => {
    petsApi.list().then(setPets, (err) => {
      if (err instanceof ApiError && err.status === 401) return onSessionExpired();
      setLoadError("No pudimos cargar las fichas. Recarga la página para intentar de nuevo.");
    });
  }, [onSessionExpired]);

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("es");
    if (!pets || !q) return pets ?? [];
    return pets.filter((p) =>
      [p.nombre, p.raza, p.especie, p.propietarioDui, p.propietarioCorreo, p.propietarioTelefono, p.referidoPor]
        .join(" ")
        .toLocaleLowerCase("es")
        .includes(q),
    );
  }, [pets, query]);

  async function save(input: PetInput) {
    const saved =
      editing?.mode === "edit"
        ? await petsApi.update(editing.pet.id, input).catch(handleError)
        : await petsApi.create(input).catch(handleError);
    setPets((list) =>
      [...(list ?? []).filter((p) => p.id !== saved.id), saved].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    );
    setStatus(editing?.mode === "edit" ? `Ficha de ${saved.nombre} actualizada.` : `Ficha de ${saved.nombre} creada.`);
    setEditing(null);
  }

  async function remove(pet: Pet) {
    try {
      await petsApi.remove(pet.id);
      setPets((list) => (list ?? []).filter((p) => p.id !== pet.id));
      setStatus(`Ficha de ${pet.nombre} eliminada.`);
      if (editing?.mode === "edit" && editing.pet.id === pet.id) setEditing(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onSessionExpired();
      setStatus(`No se pudo eliminar la ficha de ${pet.nombre}. Intenta de nuevo.`);
    } finally {
      setConfirmDelete(null);
    }
  }

  const viewed = viewing ? pets?.find((p) => p.id === viewing) : undefined;
  if (viewed && !editing) {
    return (
      <PetDetail
        key={viewed.id}
        pet={viewed}
        onBack={() => setViewing(null)}
        onEdit={() => setEditing({ mode: "edit", pet: viewed })}
        onChange={replacePet}
        onSessionExpired={onSessionExpired}
      />
    );
  }

  if (editing) {
    return (
      <PetForm
        key={editing.mode === "edit" ? editing.pet.id : "nueva"}
        pet={editing.mode === "edit" ? editing.pet : null}
        onSave={save}
        onCancel={() => setEditing(null)}
      />
    );
  }

  return (
    <div>
      <section aria-labelledby="fichas-titulo">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 id="fichas-titulo" className="text-[2.2rem] font-black leading-[1.05] tracking-[-0.02em] text-teal-dark">
              Fichas de mascotas
            </h1>
            {pets && (
              <p className="tabular mt-1 text-muted">
                {pets.length} {pets.length === 1 ? "ficha" : "fichas"}
              </p>
            )}
          </div>
          <button type="button" onClick={() => setEditing({ mode: "new" })} className={primaryButton}>
            <IconPlus aria-hidden size={20} stroke={2} />
            Nueva ficha
          </button>
        </div>

        <p role="status" aria-live="polite" className="mt-4 min-h-6 font-medium text-teal-dark">
          {status}
        </p>

        <div className="relative mt-2 max-w-md">
          <label htmlFor="buscar" className="sr-only">
            Buscar por mascota, raza, DUI, correo o teléfono
          </label>
          <IconSearch aria-hidden size={20} stroke={1.75} className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-muted" />
          <input
            id="buscar"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por mascota, raza, DUI, correo o teléfono"
            className={`${fieldClass} pl-11`}
          />
        </div>

        {loadError && (
          <p role="alert" className="mt-6 font-medium text-[#a2301a]">
            {loadError}
          </p>
        )}
        {!pets && !loadError && <p className="mt-6 text-muted">Cargando fichas…</p>}
        {pets && pets.length === 0 && (
          <p className="mt-6 max-w-[48ch] text-muted">Aún no hay fichas. Crea la primera con «Nueva ficha».</p>
        )}
        {pets && pets.length > 0 && visible.length === 0 && (
          <p className="mt-6 text-muted">Ninguna ficha coincide con «{query}».</p>
        )}

        {visible.length > 0 && (
          <ul role="list" className="mt-6 divide-y divide-teal-dark/10 overflow-hidden rounded-[var(--radius-card)] bg-white shadow-card">
            {visible.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 sm:px-6">
                <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#e9eeee] text-muted">
                  {p.fotoUrl ? (
                    <img src={p.fotoUrl} alt="" loading="lazy" className="size-full object-cover" />
                  ) : (
                    <IconPhoto aria-hidden size={24} stroke={1.5} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => setViewing(p.id)}
                    className="text-left font-display text-[1.2rem] font-extrabold leading-tight text-teal-dark underline decoration-teal-dark/25 underline-offset-4 hover:decoration-teal-dark"
                  >
                    {p.nombre}
                    <span className="sr-only"> (abrir ficha con citas y medicinas)</span>
                  </button>
                  <p className="mt-0.5 text-[0.98rem] text-ink">
                    {SPECIES_LABEL[p.especie] ?? p.especie} · {p.raza} · {formatAge(p.fechaNacimiento)}
                  </p>
                  <NextCita pet={p} />
                  <p className="tabular mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.92rem] text-muted">
                    {p.propietarioDui ? `DUI ${p.propietarioDui} · ${p.propietarioTelefono}` : "Faltan los datos del propietario"}
                    <OwnerStatus pet={p} />
                    <UnlinkOwner
                      pet={p}
                      onUnlinked={(updated) => {
                        replacePet(updated);
                        setStatus(`${updated.nombre} ya no está asociado a la cuenta del dueño.`);
                      }}
                    />
                  </p>
                </div>
                {confirmDelete === p.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-[0.95rem] font-medium">¿Eliminar la ficha?</span>
                    <button
                      type="button"
                      onClick={() => remove(p)}
                      className="min-h-11 rounded-full bg-[#a2301a] px-4 font-semibold text-white hover:bg-[#8a2915]"
                    >
                      Sí, eliminar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(null)}
                      className="min-h-11 rounded-full px-4 font-semibold text-teal-dark hover:bg-teal-dark/8"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-1">
                    <WriteOwner pet={p} />
                    <InviteButton
                      pet={p}
                      onCreated={(link, updated) => {
                        setLinking(null);
                        setLinks((l) => ({ ...l, [p.id]: link }));
                        replacePet(updated);
                      }}
                    />
                    <LinkOwnerButton
                      pet={p}
                      onOpen={() => {
                        setLinks(({ [p.id]: _closed, ...rest }) => rest);
                        setLinking(linking === p.id ? null : p.id);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setEditing({ mode: "edit", pet: p })}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-semibold text-teal-dark hover:bg-teal-dark/8"
                    >
                      <IconPencil aria-hidden size={18} stroke={1.75} />
                      Editar<span className="sr-only"> ficha de {p.nombre}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(p.id)}
                      className="inline-flex size-11 items-center justify-center rounded-full text-[#a2301a] hover:bg-[#a2301a]/8"
                    >
                      <IconTrash aria-hidden size={19} stroke={1.75} />
                      <span className="sr-only">Eliminar ficha de {p.nombre}</span>
                    </button>
                  </div>
                )}
                {linking === p.id && (
                  <LinkOwnerPanel
                    pet={p}
                    onClose={() => setLinking(null)}
                    onLinked={(updated) => {
                      setLinking(null);
                      replacePet(updated);
                      setStatus(`${updated.nombre} quedó asociado a ${updated.propietarioCuenta}.`);
                    }}
                  />
                )}
                {links[p.id] && (
                  <InvitePanel
                    pet={p}
                    link={links[p.id]}
                    onClose={() => setLinks(({ [p.id]: _closed, ...rest }) => rest)}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

    </div>
  );
}

function NextCita({ pet }: { pet: Pet }) {
  const next = splitCitas(pet.citas).proximas[0];
  if (!next) return null;
  return (
    <p className="tabular mt-0.5 text-[0.92rem] font-semibold text-teal-dark">
      Próxima cita: {formatFechaCita(next.fecha)} · {formatHora(next.hora)}
    </p>
  );
}
