"use client";

import { useId, useState } from "react";
import { IconAlertCircle, IconBrandWhatsapp, IconCheck, IconChevronDown } from "@tabler/icons-react";
import { specialties, specialtyById, vetById, whatsappLink, type SpecialtyId } from "@/lib/clinic";
import { useSpecialty } from "./specialty-context";

type Field = "owner" | "phone" | "pet" | "species" | "reason";
type Errors = Partial<Record<Field, string>>;

const required: Record<Exclude<Field, "reason">, string> = {
  owner: "Escribe tu nombre para saber cómo llamarte.",
  phone: "Necesitamos un teléfono o WhatsApp para confirmar la cita.",
  pet: "Escribe el nombre de tu mascota.",
  species: "Indica si es perro o gato.",
};

/**
 * Solicitud de cita. Mientras no exista el sistema de reservas, la solicitud se
 * envía como mensaje de WhatsApp ya redactado: la clínica confirma el horario.
 */
export function AppointmentForm() {
  const { selected, select } = useSpecialty();
  const [errors, setErrors] = useState<Errors>({});
  const [sentLink, setSentLink] = useState<string | null>(null);
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (f: Field) => String(data.get(f) ?? "").trim();

    const next: Errors = {};
    (Object.keys(required) as (keyof typeof required)[]).forEach((f) => {
      if (!value(f)) next[f] = required[f];
    });
    if (value("phone") && value("phone").replace(/\D/g, "").length < 8) {
      next.phone = "Revisa el número: debe tener al menos 8 dígitos.";
    }
    setErrors(next);
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0];
      document.getElementById(id(first))?.focus();
      return;
    }

    const s = specialtyById(selected);
    const vet = vetById(s.vetId);
    const lines = [
      "Hola, PetCare 360. Quiero solicitar una cita.",
      `Especialidad: ${s.name} (${vet.title} ${vet.name})`,
      `Mascota: ${value("pet")} (${value("species")})`,
      `Tutor: ${value("owner")}`,
      `Teléfono: ${value("phone")}`,
      value("reason") && `Motivo: ${value("reason")}`,
    ].filter(Boolean);
    const link = whatsappLink(lines.join("\n"));
    setSentLink(link);
    window.open(link, "_blank", "noopener,noreferrer");
  }

  const fieldClass = (f: Field) =>
    `mt-2 block w-full rounded-xl border-2 bg-white px-4 py-3 text-[1rem] text-ink placeholder:text-muted transition-colors duration-200 focus:outline-none focus-visible:outline-none focus:border-teal-dark focus:ring-4 focus:ring-teal/20 ${
      errors[f] ? "border-[#b4361b]" : "border-teal-dark/20 hover:border-teal-dark/40"
    }`;

  const ErrorText = ({ f }: { f: Field }) =>
    errors[f] ? (
      <p id={id(`${f}-error`)} className="mt-2 flex items-start gap-1.5 text-[0.92rem] font-medium text-[#a2301a]">
        <IconAlertCircle aria-hidden size={18} stroke={2} className="mt-0.5 shrink-0" />
        {errors[f]}
      </p>
    ) : null;

  const describedBy = (f: Field) => (errors[f] ? id(`${f}-error`) : undefined);

  if (sentLink) {
    return (
      <div className="rounded-[var(--radius-card)] bg-white p-6 shadow-card sm:p-8" role="status">
        <span className="flex size-12 items-center justify-center rounded-full bg-teal-dark text-white">
          <IconCheck aria-hidden size={26} stroke={2} />
        </span>
        <h3 className="mt-5 text-[1.6rem] font-extrabold leading-tight text-teal-dark">
          Tu solicitud está lista en WhatsApp
        </h3>
        <p className="mt-3 max-w-[48ch] leading-relaxed">
          Envía el mensaje que abrimos para ti y te responderemos para confirmar el día y la hora.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={sentLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-teal-dark px-6 font-semibold text-white hover:bg-teal-deep"
          >
            <IconBrandWhatsapp aria-hidden size={20} stroke={1.75} />
            Abrir WhatsApp de nuevo
          </a>
          <button
            type="button"
            onClick={() => setSentLink(null)}
            className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-teal-dark px-6 font-semibold text-teal-dark hover:bg-teal-dark/8"
          >
            Hacer otra solicitud
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-labelledby="cita-titulo"
      className="rounded-[var(--radius-card)] bg-white p-6 shadow-card sm:p-8"
    >
      <div>
        <label htmlFor={id("specialty")} className="font-semibold text-teal-dark">
          Especialidad
        </label>
        <div className="relative">
        <select
          id={id("specialty")}
          name="specialty"
          value={selected}
          onChange={(e) => select(e.target.value as SpecialtyId)}
          className={`${fieldClass("reason")} appearance-none pr-12`}
        >
          {specialties.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
          <IconChevronDown aria-hidden size={22} stroke={2} className="pointer-events-none absolute right-4 top-1/2 mt-1 -translate-y-1/2 text-teal-dark" />
        </div>
        <p className="mt-2 text-[0.95rem] text-muted">
          Te atenderá {vetById(specialtyById(selected).vetId).title}{" "}
          <span className="font-semibold text-ink">{vetById(specialtyById(selected).vetId).name}</span>
        </p>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={id("pet")} className="font-semibold text-teal-dark">
            Nombre de tu mascota
          </label>
          <input
            id={id("pet")}
            name="pet"
            autoComplete="off"
            aria-invalid={!!errors.pet}
            aria-describedby={describedBy("pet")}
            className={fieldClass("pet")}
          />
          <ErrorText f="pet" />
        </div>

        <fieldset aria-describedby={describedBy("species")}>
          <legend className="font-semibold text-teal-dark">Es un…</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {["Perro", "Gato"].map((sp, i) => (
              <label
                key={sp}
                className={`flex min-h-[3.25rem] cursor-pointer items-center justify-center rounded-xl border-2 font-semibold text-teal-dark transition-colors duration-200 has-[:checked]:border-teal-dark has-[:checked]:bg-teal-dark has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-teal-dark ${
                  errors.species ? "border-[#b4361b]" : "border-teal-dark/20 hover:border-teal-dark/40"
                }`}
              >
                <input
                  id={i === 0 ? id("species") : undefined}
                  type="radio"
                  name="species"
                  value={sp}
                  className="sr-only"
                />
                {sp}
              </label>
            ))}
          </div>
          <ErrorText f="species" />
        </fieldset>

        <div>
          <label htmlFor={id("owner")} className="font-semibold text-teal-dark">
            Tu nombre
          </label>
          <input
            id={id("owner")}
            name="owner"
            autoComplete="name"
            aria-invalid={!!errors.owner}
            aria-describedby={describedBy("owner")}
            className={fieldClass("owner")}
          />
          <ErrorText f="owner" />
        </div>

        <div>
          <label htmlFor={id("phone")} className="font-semibold text-teal-dark">
            Teléfono o WhatsApp
          </label>
          <input
            id={id("phone")}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            aria-invalid={!!errors.phone}
            aria-describedby={describedBy("phone")}
            className={`${fieldClass("phone")} tabular`}
          />
          <ErrorText f="phone" />
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor={id("reason")} className="font-semibold text-teal-dark">
          ¿Qué le pasa? <span className="font-normal text-muted">(opcional)</span>
        </label>
        <textarea
          id={id("reason")}
          name="reason"
          rows={3}
          placeholder="Cuéntanos en pocas palabras qué has notado."
          className={`${fieldClass("reason")} resize-y`}
        />
      </div>

      <button
        type="submit"
        className="mt-7 inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-full bg-teal-dark px-6 text-[1.05rem] font-semibold text-white shadow-card transition-[background-color,transform] duration-200 hover:bg-teal-deep active:translate-y-px"
      >
        <IconBrandWhatsapp aria-hidden size={22} stroke={1.75} />
        Enviar por WhatsApp
      </button>
      <p className="mt-3 text-center text-[0.92rem] text-muted">
        Abriremos WhatsApp con tu solicitud escrita. La clínica te confirma el día y la hora.
      </p>
    </form>
  );
}
