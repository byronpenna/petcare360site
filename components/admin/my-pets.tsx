"use client";

import { useEffect, useState } from "react";
import { IconCalendarEvent, IconPhoto, IconPill } from "@tabler/icons-react";
import { ApiError, petsApi, type Pet } from "@/lib/admin-api";
import { formatAge, formatFechaCita, formatHora, SPECIES_LABEL, splitCitas } from "@/lib/pet-schema";
import { MedicinaThumb } from "./pet-detail";
import { isoToDisplay } from "./date-field";

/** Fichas del dueño, solo lectura. */
export function MyPets({ onSessionExpired }: { onSessionExpired: () => void }) {
  const [pets, setPets] = useState<Pet[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    petsApi.mine().then(setPets, (err) => {
      if (err instanceof ApiError && err.status === 401) return onSessionExpired();
      setError("No pudimos cargar tus fichas. Recarga la página para intentar de nuevo.");
    });
  }, [onSessionExpired]);

  return (
    <section aria-labelledby="mis-titulo">
      <h1 id="mis-titulo" className="text-[2.2rem] font-black leading-[1.05] tracking-[-0.02em] text-teal-dark">
        {pets?.length === 1 ? `Ficha de ${pets[0].nombre}` : "Mis mascotas"}
      </h1>
      <p className="mt-2 max-w-[56ch] text-muted">
        Estos son los datos que tiene la clínica. Si algo no es correcto, avísanos por WhatsApp o en tu próxima visita.
      </p>

      {error && (
        <p role="alert" className="mt-6 font-medium text-[#a2301a]">
          {error}
        </p>
      )}
      {!pets && !error && <p className="mt-6 text-muted">Cargando…</p>}
      {pets && pets.length === 0 && (
        <p className="mt-6 text-muted">Todavía no hay mascotas asociadas a tu cuenta.</p>
      )}

      <div className="mt-8 grid gap-8">
        {pets?.map((p) => (
          <article key={p.id} aria-labelledby={`pet-${p.id}`} className="grid gap-6 rounded-[var(--radius-card)] bg-white p-6 shadow-card sm:p-8 md:grid-cols-[14rem_1fr]">
            <div className="flex aspect-square w-full max-w-56 items-center justify-center overflow-hidden rounded-2xl bg-[#e9eeee] text-muted">
              {p.fotoUrl ? (
                <img src={p.fotoUrl} alt={`Foto de ${p.nombre}`} className="size-full object-cover" />
              ) : (
                <IconPhoto aria-hidden size={40} stroke={1.5} />
              )}
            </div>
            <div>
              <h2 id={`pet-${p.id}`} className="text-[1.9rem] font-black leading-tight text-teal-dark">
                {p.nombre}
              </h2>
              <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                <Item label="Especie" value={SPECIES_LABEL[p.especie] ?? p.especie} />
                <Item label="Raza" value={p.raza} />
                <Item label="Fecha de nacimiento" value={p.fechaNacimiento ? `${isoToDisplay(p.fechaNacimiento)} (${formatAge(p.fechaNacimiento)})` : "—"} />
                <Item label="Castrado / esterilizada" value={p.esterilizado ? "Sí" : "No"} />
                {p.referidoPor && <Item label="Referido por" value={p.referidoPor} />}
              </dl>

              <Proximas pet={p} />
              <MisMedicinas pet={p} />

              <h3 className="mt-7 border-t border-teal-dark/10 pt-5 text-[1.15rem] font-extrabold text-teal-dark">Propietario</h3>
              <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                <Item label="DUI" value={p.propietarioDui} tabular />
                <Item label="Teléfono" value={p.propietarioTelefono} tabular />
                <Item label="Correo" value={p.propietarioCorreo} />
                <Item label="Dirección" value={p.propietarioDireccion} />
              </dl>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Item({ label, value, tabular }: { label: string; value: string; tabular?: boolean }) {
  return (
    <div>
      <dt className="text-[0.9rem] text-muted">{label}</dt>
      <dd className={`break-words font-semibold text-ink ${tabular ? "tabular" : ""}`}>{value || "—"}</dd>
    </div>
  );
}

function Proximas({ pet }: { pet: Pet }) {
  const { proximas } = splitCitas(pet.citas);
  return (
    <>
      <h3 className="mt-7 flex items-center gap-2 border-t border-teal-dark/10 pt-5 text-[1.15rem] font-extrabold text-teal-dark">
        <IconCalendarEvent aria-hidden size={22} stroke={1.75} className="text-orange" />
        Próximas citas
      </h3>
      {proximas.length === 0 ? (
        <p className="mt-2 text-muted">No hay citas agendadas.</p>
      ) : (
        <ul role="list" className="mt-3 space-y-3">
          {proximas.map((c) => (
            <li key={c.id} className="rounded-2xl border border-teal-dark/20 bg-aqua/10 p-4">
              <p className="tabular font-display text-[1.15rem] font-extrabold text-teal-dark">
                {formatFechaCita(c.fecha)} · {formatHora(c.hora)}
              </p>
              {c.motivo && <p className="mt-0.5 font-semibold">{c.motivo}</p>}
              {c.indicaciones && (
                <p className="mt-2 whitespace-pre-line rounded-xl bg-white px-3 py-2">
                  <span className="font-semibold text-teal-dark">Indicaciones: </span>
                  {c.indicaciones}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function MisMedicinas({ pet }: { pet: Pet }) {
  const meds = pet.medicinas ?? [];
  if (meds.length === 0) return null;
  return (
    <>
      <h3 className="mt-7 flex items-center gap-2 border-t border-teal-dark/10 pt-5 text-[1.15rem] font-extrabold text-teal-dark">
        <IconPill aria-hidden size={22} stroke={1.75} className="text-orange" />
        Medicinas
      </h3>
      <ul role="list" className="mt-3 space-y-3">
        {meds.map((m) => (
          <li key={m.id} className="flex gap-4 rounded-2xl border border-teal-dark/20 p-4">
            <MedicinaThumb medicina={m} />
            <div className="min-w-0">
              <p className="font-display text-[1.1rem] font-extrabold text-teal-dark">{m.nombre}</p>
              {m.indicaciones && <p className="mt-1 whitespace-pre-line">{m.indicaciones}</p>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
