"use client";

import { useState } from "react";
import { IconBrandWhatsapp, IconCheck, IconCopy, IconMail, IconUserPlus, IconX } from "@tabler/icons-react";
import { ApiError, inviteLink, petsApi, type Pet } from "@/lib/admin-api";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("es-SV", { day: "2-digit", month: "2-digit", year: "numeric" });

/** Teléfono para wa.me: 8 dígitos se asumen de El Salvador (+503). */
export function waNumber(phone: string) {
  const d = phone.replace(/\D/g, "");
  return d.length === 8 ? `503${d}` : d;
}

/** Estado del dueño en la fila de la ficha. */
export function OwnerStatus({ pet }: { pet: Pet }) {
  if (pet.propietarioSub) {
    return (
      <span className="rounded-full bg-teal-dark px-2.5 py-0.5 text-[0.82rem] font-semibold text-white">
        Dueño registrado{pet.propietarioCuenta ? ` · ${pet.propietarioCuenta}` : ""}
      </span>
    );
  }
  if (pet.invitacion && pet.invitacion.venceEn > new Date().toISOString()) {
    return (
      <span className="rounded-full border border-teal-dark/30 px-2.5 py-0.5 text-[0.82rem] font-semibold text-teal-dark">
        Invitado · vence {formatDate(pet.invitacion.venceEn)}
      </span>
    );
  }
  return null;
}

/** Botón "Invitar al dueño": genera el enlace. Cada invitación nueva anula la anterior. */
export function InviteButton({ pet, onCreated }: { pet: Pet; onCreated: (link: string, pet: Pet) => void }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (pet.propietarioSub) return null;

  async function create() {
    setBusy(true);
    setError(null);
    try {
      const { token, pet: updated } = await petsApi.invite(pet.id);
      onCreated(inviteLink(token), updated);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo crear la invitación. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end">
      <button
        type="button"
        onClick={create}
        disabled={busy || !pet.propietarioCorreo}
        title={pet.propietarioCorreo ? undefined : "Agrega el correo del propietario para poder invitarlo"}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-semibold text-teal-dark hover:bg-teal-dark/8 disabled:opacity-50"
      >
        <IconUserPlus aria-hidden size={18} stroke={1.75} />
        {busy ? "Creando…" : pet.invitacion ? "Invitar de nuevo" : "Invitar al dueño"}
        <span className="sr-only"> de {pet.nombre}</span>
      </button>
      {error && (
        <p role="alert" className="text-[0.9rem] font-medium text-[#a2301a]">
          {error}
        </p>
      )}
    </div>
  );
}

/** Enlace recién creado, para copiarlo o enviarlo por WhatsApp o correo. */
export function InvitePanel({ pet, link, onClose }: { pet: Pet; link: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const message = `Hola, te escribimos de PetCare 360 Veterinaria. Crea tu cuenta para ver la ficha de ${pet.nombre}: ${link} (el enlace vence en 7 días).`;
  const actionClass =
    "inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-teal-dark/25 bg-white px-4 font-semibold text-teal-dark hover:border-teal-dark";

  return (
    <div role="group" aria-label={`Invitación para el dueño de ${pet.nombre}`} className="basis-full rounded-2xl bg-aqua/15 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <p className="text-[0.98rem]">
          Enlace de registro para <strong>{pet.propietarioCorreo}</strong>. Sirve una sola vez y vence en 7 días; al
          registrarse, {pet.nombre} queda asociado a su cuenta.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-teal-dark hover:bg-teal-dark/8"
        >
          <IconX aria-hidden size={20} stroke={1.75} />
          <span className="sr-only">Cerrar invitación</span>
        </button>
      </div>
      <label className="sr-only" htmlFor={`link-${pet.id}`}>
        Enlace de registro
      </label>
      <input
        id={`link-${pet.id}`}
        readOnly
        value={link}
        onFocus={(e) => e.currentTarget.select()}
        className="mt-3 block w-full rounded-xl border-2 border-teal-dark/20 bg-white px-4 py-2.5 text-[0.92rem] text-ink"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={copy} className={actionClass}>
          {copied ? <IconCheck aria-hidden size={18} stroke={2} /> : <IconCopy aria-hidden size={18} stroke={1.75} />}
          {copied ? "Copiado" : "Copiar enlace"}
        </button>
        {pet.propietarioTelefono && (
          <a
            href={`https://wa.me/${waNumber(pet.propietarioTelefono)}?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={actionClass}
          >
            <IconBrandWhatsapp aria-hidden size={18} stroke={1.75} />
            Enviar por WhatsApp
          </a>
        )}
        <a
          href={`mailto:${pet.propietarioCorreo}?subject=${encodeURIComponent(`Ficha de ${pet.nombre} en PetCare 360`)}&body=${encodeURIComponent(message)}`}
          className={actionClass}
        >
          <IconMail aria-hidden size={18} stroke={1.75} />
          Enviar por correo
        </a>
      </div>
      <p role="status" className="sr-only">
        {copied ? "Enlace copiado" : ""}
      </p>
    </div>
  );
}
