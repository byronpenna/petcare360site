"use client";

import { useEffect, useId, useState } from "react";
import { IconAlertCircle, IconArrowLeft, IconPhoto, IconTrash } from "@tabler/icons-react";
import { ApiError, petsApi, shrinkPhoto, type Pet, type PetInput } from "@/lib/admin-api";
import { formatDui, PHOTO_TYPES, SPECIES, SPECIES_LABEL, validatePet, type PetErrors } from "@/lib/pet-schema";
import { fieldClass, primaryButton, secondaryButton } from "./login";
import { DateField } from "./date-field";

type Errors = PetErrors & { form?: string };

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const choiceClass = (invalid: boolean) =>
  `flex min-h-[3.25rem] cursor-pointer items-center justify-center rounded-xl border-2 px-3 font-semibold text-teal-dark transition-colors duration-200 has-[:checked]:border-teal-dark has-[:checked]:bg-teal-dark has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-teal-dark ${
    invalid ? "border-[#b4361b]" : "border-teal-dark/20 hover:border-teal-dark/40"
  }`;

/** Crear o editar una ficha. `pet` null = ficha nueva. */
export function PetForm({
  pet,
  onSave,
  onCancel,
}: {
  pet: Pet | null;
  onSave: (input: PetInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<string | null>(null);
  // Foto: la existente (clave + URL) o una nueva elegida en este formulario.
  const [photoKey, setPhotoKey] = useState(pet?.fotoKey ?? "");
  const [newPhoto, setNewPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(pet?.fotoUrl ?? null);
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;

  useEffect(() => {
    if (!newPhoto) return;
    const url = URL.createObjectURL(newPhoto);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [newPhoto]);

  function pickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!(PHOTO_TYPES as readonly string[]).includes(file.type)) {
      setErrors((x) => ({ ...x, fotoKey: "La foto debe ser JPG, PNG o WebP." }));
      return;
    }
    setErrors((x) => ({ ...x, fotoKey: undefined }));
    setNewPhoto(file);
  }

  function removePhoto() {
    setNewPhoto(null);
    setPhotoKey("");
    setPreview(null);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (k: string) => String(data.get(k) ?? "").trim();
    const ster = text("esterilizado");
    const raw = {
      propietarioDui: text("propietarioDui"),
      propietarioCorreo: text("propietarioCorreo"),
      propietarioTelefono: text("propietarioTelefono"),
      propietarioDireccion: text("propietarioDireccion"),
      nombre: text("nombre"),
      especie: text("especie"),
      raza: text("raza"),
      fechaNacimiento: text("fechaNacimiento"),
      esterilizado: ster === "si" ? true : ster === "no" ? false : undefined,
      referidoPor: text("referidoPor"),
      fotoKey: photoKey,
    };

    const checked = validatePet(raw);
    if (!checked.ok) {
      setErrors(checked.errors);
      document.getElementById(id(Object.keys(checked.errors)[0]))?.focus();
      return;
    }
    setErrors({});

    try {
      let fotoKey = checked.value.fotoKey;
      if (newPhoto) {
        setBusy("Subiendo foto…");
        fotoKey = await petsApi.uploadPhoto(await shrinkPhoto(newPhoto));
        setPhotoKey(fotoKey);
        setNewPhoto(null);
      }
      setBusy("Guardando…");
      await onSave({ ...checked.value, fotoKey });
    } catch (err) {
      if (err instanceof ApiError) setErrors({ ...err.fieldErrors, form: err.message });
      else setErrors({ form: "No se pudo guardar. Revisa tu conexión e intenta de nuevo." });
    } finally {
      setBusy(null);
    }
  }

  const err = (f: keyof Errors) =>
    errors[f] ? (
      <p id={id(`${f}-error`)} className="mt-2 flex items-start gap-1.5 text-[0.92rem] font-medium text-[#a2301a]">
        <IconAlertCircle aria-hidden size={18} stroke={2} className="mt-0.5 shrink-0" />
        {errors[f]}
      </p>
    ) : null;

  const field = (f: keyof PetInput) => ({
    id: id(f),
    name: f,
    "aria-invalid": !!errors[f],
    "aria-describedby": errors[f] ? id(`${f}-error`) : undefined,
    className: `${fieldClass} ${errors[f] ? "!border-[#b4361b]" : ""}`,
  });

  const label = (f: keyof PetInput, text: string, optional = false) => (
    <label htmlFor={id(f)} className="font-semibold text-teal-dark">
      {text}
      {optional && <span className="font-normal text-muted"> (opcional)</span>}
    </label>
  );

  const sectionTitle = "text-[1.25rem] font-extrabold text-teal-dark";

  return (
    <form noValidate onSubmit={onSubmit} aria-labelledby={id("title")}>
      <button
        type="button"
        onClick={onCancel}
        className="-ml-3 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-semibold text-teal-dark hover:bg-teal-dark/8"
      >
        <IconArrowLeft aria-hidden size={19} stroke={1.75} />
        Volver a las fichas
      </button>
      <h1 id={id("title")} className="mt-3 text-[2.2rem] font-black leading-[1.05] tracking-[-0.02em] text-teal-dark">
        {pet ? `Ficha de ${pet.nombre}` : "Nueva ficha"}
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <fieldset className="rounded-[var(--radius-card)] bg-white p-6 shadow-card sm:p-8">
          <legend className="sr-only">Datos del propietario</legend>
          <h2 aria-hidden className={sectionTitle}>
            Propietario
          </h2>

          <div className="mt-5">
            {label("propietarioDui", "Documento Único de Identidad (DUI)")}
            <input
              {...field("propietarioDui")}
              inputMode="numeric"
              autoComplete="off"
              placeholder="00000000-0"
              maxLength={10}
              defaultValue={pet?.propietarioDui}
              onBlur={(e) => (e.currentTarget.value = formatDui(e.currentTarget.value))}
              className={`${field("propietarioDui").className} tabular`}
            />
            {err("propietarioDui")}
          </div>

          <div className="mt-5">
            {label("propietarioCorreo", "Correo electrónico")}
            <input {...field("propietarioCorreo")} type="email" autoComplete="off" maxLength={120} defaultValue={pet?.propietarioCorreo} />
            {err("propietarioCorreo")}
          </div>

          <div className="mt-5">
            {label("propietarioTelefono", "Número de teléfono")}
            <input
              {...field("propietarioTelefono")}
              type="tel"
              inputMode="tel"
              autoComplete="off"
              maxLength={20}
              defaultValue={pet?.propietarioTelefono}
              className={`${field("propietarioTelefono").className} tabular`}
            />
            {err("propietarioTelefono")}
          </div>

          <div className="mt-5">
            {label("propietarioDireccion", "Dirección")}
            <textarea {...field("propietarioDireccion")} rows={3} maxLength={200} defaultValue={pet?.propietarioDireccion} className={`${field("propietarioDireccion").className} resize-y`} />
            {err("propietarioDireccion")}
          </div>
        </fieldset>

        <fieldset className="rounded-[var(--radius-card)] bg-white p-6 shadow-card sm:p-8">
          <legend className="sr-only">Datos de la mascota</legend>
          <h2 aria-hidden className={sectionTitle}>
            Mascota
          </h2>

          <div className="mt-5">
            {label("nombre", "Nombre de la mascota")}
            <input {...field("nombre")} autoComplete="off" maxLength={80} defaultValue={pet?.nombre} />
            {err("nombre")}
          </div>

          <fieldset className="mt-5" aria-describedby={errors.especie ? id("especie-error") : undefined}>
            <legend className="font-semibold text-teal-dark">Especie</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {SPECIES.map((sp, i) => (
                <label key={sp} className={choiceClass(!!errors.especie)}>
                  <input id={i === 0 ? id("especie") : undefined} type="radio" name="especie" value={sp} defaultChecked={pet?.especie === sp} className="sr-only" />
                  {SPECIES_LABEL[sp]}
                </label>
              ))}
            </div>
            {err("especie")}
          </fieldset>

          <div className="mt-5">
            {label("raza", "Raza")}
            <input {...field("raza")} autoComplete="off" maxLength={80} defaultValue={pet?.raza} />
            {err("raza")}
          </div>

          <div className="mt-5">
            {label("fechaNacimiento", "Fecha de nacimiento")}
            <DateField
              id={id("fechaNacimiento")}
              name="fechaNacimiento"
              defaultValue={pet?.fechaNacimiento}
              min="1980-01-01"
              max={today()}
              invalid={!!errors.fechaNacimiento}
              describedBy={[id("fechaNacimiento-hint"), errors.fechaNacimiento && id("fechaNacimiento-error")].filter(Boolean).join(" ")}
            />
            <p id={id("fechaNacimiento-hint")} className="mt-2 text-[0.92rem] text-muted">
              Escríbela (dd/mm/aaaa) o elígela en el calendario. Si no se sabe exacta, una aproximada.
            </p>
            {err("fechaNacimiento")}
          </div>

          <fieldset className="mt-5" aria-describedby={errors.esterilizado ? id("esterilizado-error") : undefined}>
            <legend className="font-semibold text-teal-dark">¿Está castrado / esterilizada?</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[
                ["si", "Sí", true],
                ["no", "No", false],
              ].map(([value, text, bool], i) => (
                <label key={value as string} className={choiceClass(!!errors.esterilizado)}>
                  <input
                    id={i === 0 ? id("esterilizado") : undefined}
                    type="radio"
                    name="esterilizado"
                    value={value as string}
                    defaultChecked={pet != null && pet.esterilizado === bool}
                    className="sr-only"
                  />
                  {text as string}
                </label>
              ))}
            </div>
            {err("esterilizado")}
          </fieldset>

          <div className="mt-5">
            {label("referidoPor", "¿Fue referido por alguien?", true)}
            <input
              {...field("referidoPor")}
              autoComplete="off"
              maxLength={120}
              placeholder="Nombre de la veterinaria o persona"
              defaultValue={pet?.referidoPor}
            />
            {err("referidoPor")}
          </div>

          <div className="mt-5">
            <p id={id("foto-label")} className="font-semibold text-teal-dark">
              Foto de la mascota <span className="font-normal text-muted">(opcional)</span>
            </p>
            <div className="mt-2 flex items-center gap-4">
              <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#e9eeee] text-muted">
                {preview ? (
                  <img src={preview} alt="Vista previa de la foto" className="size-full object-cover" />
                ) : (
                  <IconPhoto aria-hidden size={32} stroke={1.5} />
                )}
              </div>
              <div className="flex flex-col items-start gap-1">
                <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border-2 border-teal-dark px-4 font-semibold text-teal-dark hover:bg-teal-dark/8 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-teal-dark">
                  {preview ? "Cambiar foto" : "Elegir foto"}
                  <input
                    id={id("fotoKey")}
                    type="file"
                    accept={PHOTO_TYPES.join(",")}
                    onChange={pickPhoto}
                    aria-describedby={errors.fotoKey ? id("fotoKey-error") : undefined}
                    className="sr-only"
                  />
                </label>
                {preview && (
                  <button type="button" onClick={removePhoto} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-semibold text-[#a2301a] hover:bg-[#a2301a]/8">
                    <IconTrash aria-hidden size={17} stroke={1.75} />
                    Quitar foto
                  </button>
                )}
              </div>
            </div>
            {err("fotoKey")}
          </div>
        </fieldset>
      </div>

      {errors.form && (
        <p role="alert" className="mt-6 flex items-start gap-1.5 font-medium text-[#a2301a]">
          <IconAlertCircle aria-hidden size={20} stroke={2} className="mt-0.5 shrink-0" />
          {errors.form}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={!!busy} className={`${primaryButton} sm:min-w-56`}>
          {busy ?? (pet ? "Guardar cambios" : "Crear ficha")}
        </button>
        <button type="button" onClick={onCancel} className={secondaryButton}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
