"use client";

import { useId, useState } from "react";
import { IconAlertCircle, IconArrowLeft, IconCalendarEvent, IconPencil, IconPhoto, IconPill, IconPlus, IconTrash } from "@tabler/icons-react";
import { ApiError, petsApi, shrinkPhoto, type Cita, type Medicina, type Pet } from "@/lib/admin-api";
import {
  formatAge,
  formatFechaCita,
  formatHora,
  SPECIES_LABEL,
  splitCitas,
  validateCita,
  validateMedicina,
} from "@/lib/pet-schema";
import { contact } from "@/lib/clinic";
import { DateField } from "./date-field";
import { fieldClass, primaryButton, secondaryButton } from "./login";
import { OwnerStatus } from "./invite-owner";
import { PhotoPicker, type PhotoValue } from "./photo-picker";
import { WriteOwner } from "./write-owner";

type Errors = Record<string, string | undefined>;

const localIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const sectionClass = "rounded-[var(--radius-card)] bg-white p-6 shadow-card sm:p-8";
const iconButton = "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-semibold text-teal-dark hover:bg-teal-dark/8";

/** Ficha completa para el personal: datos, citas y medicinas. */
export function PetDetail({
  pet,
  onBack,
  onEdit,
  onChange,
  onSessionExpired,
}: {
  pet: Pet;
  onBack: () => void;
  onEdit: () => void;
  onChange: (pet: Pet) => void;
  onSessionExpired: () => void;
}) {
  const [status, setStatus] = useState("");

  /** Guarda o borra una cita/medicina y actualiza la ficha. Devuelve los errores por campo, si los hay. */
  async function mutate(action: () => Promise<Pet>, done: string): Promise<Errors | null> {
    try {
      onChange(await action());
      setStatus(done);
      return null;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) onSessionExpired();
      if (err instanceof ApiError) return { ...err.fieldErrors, form: err.message };
      return { form: "No se pudo guardar. Revisa tu conexión e intenta de nuevo." };
    }
  }

  return (
    <div>
      <button type="button" onClick={onBack} className={`${iconButton} -ml-3`}>
        <IconArrowLeft aria-hidden size={19} stroke={1.75} />
        Volver a las fichas
      </button>

      <div className="mt-4 flex flex-wrap items-start gap-6">
        <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#e9eeee] text-muted">
          {pet.fotoUrl ? <img src={pet.fotoUrl} alt={`Foto de ${pet.nombre}`} className="size-full object-cover" /> : <IconPhoto aria-hidden size={36} stroke={1.5} />}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-[2.4rem] font-black leading-[1.02] tracking-[-0.02em] text-teal-dark">{pet.nombre}</h1>
          <p className="mt-1 text-[1.05rem]">
            {SPECIES_LABEL[pet.especie] ?? pet.especie} · {pet.raza} · {formatAge(pet.fechaNacimiento)} ·{" "}
            {pet.esterilizado ? "Castrado/esterilizada" : "Sin castrar/esterilizar"}
          </p>
          <p className="tabular mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.95rem] text-muted">
            {pet.propietarioDui ? `DUI ${pet.propietarioDui} · ${pet.propietarioTelefono} · ${pet.propietarioCorreo}` : "Faltan los datos del propietario"}
            <OwnerStatus pet={pet} />
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <WriteOwner pet={pet} variant="outline" />
          <button type="button" onClick={onEdit} className={secondaryButton}>
            <IconPencil aria-hidden size={18} stroke={1.75} />
            Editar datos
          </button>
        </div>
      </div>

      <p role="status" aria-live="polite" className="mt-4 min-h-6 font-medium text-teal-dark">
        {status}
      </p>

      <div className="mt-2 grid gap-8 lg:grid-cols-2">
        <Citas pet={pet} mutate={mutate} />
        <Medicinas pet={pet} mutate={mutate} />
      </div>
    </div>
  );
}

type Mutate = (action: () => Promise<Pet>, done: string) => Promise<Errors | null>;

// ---------------------------------------------------------------------------
// Citas

function Citas({ pet, mutate }: { pet: Pet; mutate: Mutate }) {
  const [editing, setEditing] = useState<Cita | "new" | null>(null);
  const { proximas, anteriores } = splitCitas(pet.citas);

  return (
    <section aria-labelledby="citas-titulo" className={sectionClass}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="citas-titulo" className="flex items-center gap-2 text-[1.5rem] font-extrabold text-teal-dark">
          <IconCalendarEvent aria-hidden size={24} stroke={1.75} className="text-orange" />
          Citas
        </h2>
        {editing === null && (
          <button type="button" onClick={() => setEditing("new")} className={primaryButton}>
            <IconPlus aria-hidden size={19} stroke={2} />
            Nueva cita
          </button>
        )}
      </div>

      {editing === "new" && (
        <CitaForm
          onCancel={() => setEditing(null)}
          onSave={async (input) => {
            const errors = await mutate(() => petsApi.saveItem(pet.id, "citas", input), `Cita agendada para ${formatFechaCita(input.fecha)}.`);
            if (!errors) setEditing(null);
            return errors;
          }}
        />
      )}

      {proximas.length === 0 && editing !== "new" && <p className="mt-4 text-muted">No hay citas próximas.</p>}
      <ul role="list" className="mt-4 space-y-3">
        {proximas.map((c) =>
          editing !== "new" && editing?.id === c.id ? (
            <li key={c.id}>
              <CitaForm
                cita={c}
                onCancel={() => setEditing(null)}
                onSave={async (input) => {
                  const errors = await mutate(() => petsApi.saveItem(pet.id, "citas", input, c.id), "Cita actualizada.");
                  if (!errors) setEditing(null);
                  return errors;
                }}
              />
            </li>
          ) : (
            <CitaItem key={c.id} cita={c} onEdit={() => setEditing(c)} onDelete={() => mutate(() => petsApi.deleteItem(pet.id, "citas", c.id), "Cita eliminada.")} />
          ),
        )}
      </ul>

      {anteriores.length > 0 && (
        <details className="mt-6 border-t border-teal-dark/10 pt-4">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold text-teal-dark">
            Citas anteriores ({anteriores.length})
          </summary>
          <ul role="list" className="mt-2 space-y-3">
            {anteriores.map((c) => (
              <CitaItem key={c.id} cita={c} past onDelete={() => mutate(() => petsApi.deleteItem(pet.id, "citas", c.id), "Cita eliminada.")} />
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

function CitaItem({ cita, past, onEdit, onDelete }: { cita: Cita; past?: boolean; onEdit?: () => void; onDelete: () => Promise<unknown> }) {
  return (
    <li className={`rounded-2xl border p-4 ${past ? "border-teal-dark/10" : "border-teal-dark/20 bg-aqua/10"}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className={`tabular font-display text-[1.15rem] font-extrabold ${past ? "text-muted" : "text-teal-dark"}`}>
            {formatFechaCita(cita.fecha)} · {formatHora(cita.hora)}
          </p>
          {cita.motivo && <p className="mt-0.5 font-semibold">{cita.motivo}</p>}
        </div>
        <ItemActions label="la cita" onEdit={onEdit} onDelete={onDelete} />
      </div>
      {cita.indicaciones && (
        <p className="mt-2 whitespace-pre-line rounded-xl bg-white px-3 py-2 text-[0.98rem]">
          <span className="font-semibold text-teal-dark">Indicaciones: </span>
          {cita.indicaciones}
        </p>
      )}
    </li>
  );
}

function CitaForm({ cita, onSave, onCancel }: { cita?: Cita; onSave: (input: Cita | Omit<Cita, "id" | "createdAt" | "updatedBy">) => Promise<Errors | null>; onCancel: () => void }) {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;
  const today = localIso(new Date());
  const maxDate = localIso(new Date(Date.now() + 2 * 365 * 86_400_000));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const checked = validateCita(data);
    if (!checked.ok) {
      setErrors(checked.errors);
      document.getElementById(id(Object.keys(checked.errors)[0]))?.focus();
      return;
    }
    setBusy(true);
    setErrors((await onSave(checked.value)) ?? {});
    setBusy(false);
  }

  return (
    <form noValidate onSubmit={onSubmit} className="mt-4 rounded-2xl border-2 border-teal-dark/20 p-4 sm:p-5" aria-label={cita ? "Editar cita" : "Nueva cita"}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={id("fecha")} className="font-semibold text-teal-dark">
            Fecha
          </label>
          <DateField
            id={id("fecha")}
            name="fecha"
            defaultValue={cita?.fecha}
            min={cita && cita.fecha < today ? cita.fecha : today}
            max={maxDate}
            invalid={!!errors.fecha}
            describedBy={errors.fecha ? id("fecha-error") : undefined}
          />
          <FieldError id={id("fecha-error")} text={errors.fecha} />
        </div>
        <div>
          <label htmlFor={id("hora")} className="font-semibold text-teal-dark">
            Hora
          </label>
          <input
            id={id("hora")}
            name="hora"
            type="time"
            step={300}
            defaultValue={cita?.hora}
            aria-invalid={!!errors.hora}
            aria-describedby={`${id("hora-hint")}${errors.hora ? ` ${id("hora-error")}` : ""}`}
            className={`${fieldClass} tabular ${errors.hora ? "!border-[#b4361b]" : ""}`}
          />
          {contact.hours && (
            <p id={id("hora-hint")} className="mt-2 text-[0.88rem] text-muted">
              {contact.hours}
            </p>
          )}
          <FieldError id={id("hora-error")} text={errors.hora} />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor={id("motivo")} className="font-semibold text-teal-dark">
          Motivo <span className="font-normal text-muted">(opcional)</span>
        </label>
        <input id={id("motivo")} name="motivo" maxLength={120} defaultValue={cita?.motivo} placeholder="Ej.: Examen de sangre" className={fieldClass} />
        <FieldError id={id("motivo-error")} text={errors.motivo} />
      </div>

      <div className="mt-4">
        <label htmlFor={id("indicaciones")} className="font-semibold text-teal-dark">
          Indicaciones para el dueño <span className="font-normal text-muted">(opcional)</span>
        </label>
        <textarea
          id={id("indicaciones")}
          name="indicaciones"
          rows={3}
          maxLength={1000}
          defaultValue={cita?.indicaciones}
          placeholder="Ej.: No debe comer 8 horas antes del examen."
          className={`${fieldClass} resize-y`}
        />
        <FieldError id={id("indicaciones-error")} text={errors.indicaciones} />
      </div>

      <FormFooter busy={busy} saveText={cita ? "Guardar cita" : "Agendar cita"} error={errors.form} onCancel={onCancel} />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Medicinas

function Medicinas({ pet, mutate }: { pet: Pet; mutate: Mutate }) {
  const [editing, setEditing] = useState<Medicina | "new" | null>(null);
  const meds = pet.medicinas ?? [];

  return (
    <section aria-labelledby="medicinas-titulo" className={sectionClass}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="medicinas-titulo" className="flex items-center gap-2 text-[1.5rem] font-extrabold text-teal-dark">
          <IconPill aria-hidden size={24} stroke={1.75} className="text-orange" />
          Medicinas
        </h2>
        {editing === null && (
          <button type="button" onClick={() => setEditing("new")} className={primaryButton}>
            <IconPlus aria-hidden size={19} stroke={2} />
            Agregar medicina
          </button>
        )}
      </div>

      {editing === "new" && (
        <MedicinaForm
          onCancel={() => setEditing(null)}
          onSave={async (input) => {
            const errors = await mutate(() => petsApi.saveItem(pet.id, "medicinas", input), `${input.nombre} agregada.`);
            if (!errors) setEditing(null);
            return errors;
          }}
        />
      )}

      {meds.length === 0 && editing !== "new" && <p className="mt-4 text-muted">No hay medicinas registradas.</p>}
      <ul role="list" className="mt-4 space-y-3">
        {meds.map((m) =>
          editing !== "new" && editing?.id === m.id ? (
            <li key={m.id}>
              <MedicinaForm
                medicina={m}
                onCancel={() => setEditing(null)}
                onSave={async (input) => {
                  const errors = await mutate(() => petsApi.saveItem(pet.id, "medicinas", input, m.id), `${input.nombre} actualizada.`);
                  if (!errors) setEditing(null);
                  return errors;
                }}
              />
            </li>
          ) : (
            <li key={m.id} className="flex gap-4 rounded-2xl border border-teal-dark/20 p-4">
              <MedicinaThumb medicina={m} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="font-display text-[1.15rem] font-extrabold text-teal-dark">{m.nombre}</p>
                  <ItemActions
                    label={m.nombre}
                    onEdit={() => setEditing(m)}
                    onDelete={() => mutate(() => petsApi.deleteItem(pet.id, "medicinas", m.id), `${m.nombre} eliminada.`)}
                  />
                </div>
                {m.indicaciones && <p className="mt-1 whitespace-pre-line text-[0.98rem]">{m.indicaciones}</p>}
              </div>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}

export function MedicinaThumb({ medicina }: { medicina: Medicina }) {
  return medicina.fotoUrl ? (
    <a href={medicina.fotoUrl} target="_blank" rel="noopener noreferrer" className="block size-20 shrink-0 overflow-hidden rounded-xl bg-[#e9eeee]">
      <img src={medicina.fotoUrl} alt={`Foto de referencia de ${medicina.nombre}`} className="size-full object-cover" />
      <span className="sr-only"> (abrir en grande)</span>
    </a>
  ) : (
    <div className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-[#e9eeee] text-muted">
      <IconPill aria-hidden size={28} stroke={1.5} />
    </div>
  );
}

function MedicinaForm({
  medicina,
  onSave,
  onCancel,
}: {
  medicina?: Medicina;
  onSave: (input: { nombre: string; indicaciones: string; fotoKey: string }) => Promise<Errors | null>;
  onCancel: () => void;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [photo, setPhoto] = useState<PhotoValue>({ key: medicina?.fotoKey ?? "", url: medicina?.fotoUrl ?? null, file: null });
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = { ...Object.fromEntries(new FormData(e.currentTarget)), fotoKey: photo.key };
    const checked = validateMedicina(data);
    if (!checked.ok) {
      setErrors(checked.errors);
      document.getElementById(id(Object.keys(checked.errors)[0]))?.focus();
      return;
    }
    try {
      let fotoKey = checked.value.fotoKey;
      if (photo.file) {
        setBusy("Subiendo foto…");
        fotoKey = await petsApi.uploadPhoto(await shrinkPhoto(photo.file));
        setPhoto({ key: fotoKey, url: null, file: photo.file });
      }
      setBusy("Guardando…");
      setErrors((await onSave({ ...checked.value, fotoKey })) ?? {});
    } catch (err) {
      setErrors({ form: err instanceof ApiError ? err.message : "No se pudo subir la foto. Intenta de nuevo." });
    } finally {
      setBusy(null);
    }
  }

  return (
    <form noValidate onSubmit={onSubmit} className="mt-4 rounded-2xl border-2 border-teal-dark/20 p-4 sm:p-5" aria-label={medicina ? "Editar medicina" : "Nueva medicina"}>
      <div>
        <label htmlFor={id("nombre")} className="font-semibold text-teal-dark">
          Medicina
        </label>
        <input
          id={id("nombre")}
          name="nombre"
          maxLength={120}
          defaultValue={medicina?.nombre}
          placeholder="Ej.: Amoxicilina 250 mg"
          aria-invalid={!!errors.nombre}
          aria-describedby={errors.nombre ? id("nombre-error") : undefined}
          className={`${fieldClass} ${errors.nombre ? "!border-[#b4361b]" : ""}`}
        />
        <FieldError id={id("nombre-error")} text={errors.nombre} />
      </div>

      <div className="mt-4">
        <label htmlFor={id("indicaciones")} className="font-semibold text-teal-dark">
          Indicaciones <span className="font-normal text-muted">(opcional)</span>
        </label>
        <textarea
          id={id("indicaciones")}
          name="indicaciones"
          rows={3}
          maxLength={1000}
          defaultValue={medicina?.indicaciones}
          placeholder="Ej.: 1 tableta cada 12 horas por 7 días, con comida."
          className={`${fieldClass} resize-y`}
        />
        <FieldError id={id("indicaciones-error")} text={errors.indicaciones} />
      </div>

      <div className="mt-4">
        <PhotoPicker
          id={id("fotoKey")}
          label="Foto de referencia"
          value={photo}
          onChange={setPhoto}
          error={errors.fotoKey}
          onError={(m) => setErrors((x) => ({ ...x, fotoKey: m }))}
        />
      </div>

      <FormFooter busy={!!busy} busyText={busy ?? undefined} saveText={medicina ? "Guardar medicina" : "Agregar medicina"} error={errors.form} onCancel={onCancel} />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Piezas compartidas

function FieldError({ id, text }: { id: string; text?: string }) {
  return text ? (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-[0.92rem] font-medium text-[#a2301a]">
      <IconAlertCircle aria-hidden size={18} stroke={2} className="mt-0.5 shrink-0" />
      {text}
    </p>
  ) : null;
}

function FormFooter({ busy, busyText, saveText, error, onCancel }: { busy: boolean; busyText?: string; saveText: string; error?: string; onCancel: () => void }) {
  return (
    <>
      {error && (
        <p role="alert" className="mt-4 flex items-start gap-1.5 font-medium text-[#a2301a]">
          <IconAlertCircle aria-hidden size={20} stroke={2} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={busy} className={`${primaryButton} sm:min-w-44`}>
          {busy ? (busyText ?? "Guardando…") : saveText}
        </button>
        <button type="button" onClick={onCancel} className={secondaryButton}>
          Cancelar
        </button>
      </div>
    </>
  );
}

function ItemActions({ label, onEdit, onDelete }: { label: string; onEdit?: () => void; onDelete: () => Promise<unknown> }) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  if (confirm) {
    return (
      <span className="flex items-center gap-1">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onDelete();
            setBusy(false);
            setConfirm(false);
          }}
          className="min-h-11 rounded-full bg-[#a2301a] px-3 text-[0.9rem] font-semibold text-white hover:bg-[#8a2915]"
        >
          {busy ? "Eliminando…" : "Sí, eliminar"}
        </button>
        <button type="button" onClick={() => setConfirm(false)} className="min-h-11 rounded-full px-3 text-[0.9rem] font-semibold text-teal-dark hover:bg-teal-dark/8">
          No
        </button>
      </span>
    );
  }

  return (
    <span className="flex items-center">
      {onEdit && (
        <button type="button" onClick={onEdit} className="inline-flex size-11 items-center justify-center rounded-full text-teal-dark hover:bg-teal-dark/8">
          <IconPencil aria-hidden size={18} stroke={1.75} />
          <span className="sr-only">Editar {label}</span>
        </button>
      )}
      <button type="button" onClick={() => setConfirm(true)} className="inline-flex size-11 items-center justify-center rounded-full text-[#a2301a] hover:bg-[#a2301a]/8">
        <IconTrash aria-hidden size={18} stroke={1.75} />
        <span className="sr-only">Eliminar {label}</span>
      </button>
    </span>
  );
}
