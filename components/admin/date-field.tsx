"use client";

import { useEffect, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { es } from "react-day-picker/locale";
import "react-day-picker/style.css";
import { IconCalendar } from "@tabler/icons-react";
import { fieldClass } from "./login";

const pad = (n: number) => String(n).padStart(2, "0");

/** AAAA-MM-DD → dd/mm/aaaa */
export function isoToDisplay(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}

/** dd/mm/aaaa → AAAA-MM-DD, o "" si no es una fecha real. */
export function displayToIso(text: string) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!m) return "";
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return "";
  return `${y}-${pad(mo)}-${pad(d)}`;
}

/**
 * Formatea mientras se escribe. Solo números: 10052023 → 10/05/2023.
 * Con barras, completa con cero el día o mes de un dígito: 1/5/2023 → 01/05/2023.
 */
export function mask(raw: string) {
  if (!raw.includes("/")) {
    const d = raw.replace(/\D/g, "").slice(0, 8);
    return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("/");
  }
  const parts = raw.split("/").slice(0, 3);
  return parts
    .map((p, i) => {
      const d = p.replace(/\D/g, "");
      if (i === 2) return d.slice(0, 4);
      const closed = i < parts.length - 1;
      return (closed && d.length === 1 ? `0${d}` : d).slice(0, 2);
    })
    .join("/");
}

const toDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const toIso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/**
 * Fecha en formato dd/mm/aaaa: se puede escribir (las barras se ponen solas) o
 * elegir en el calendario. Envía el valor en AAAA-MM-DD con el `name` dado.
 */
export function DateField({
  id,
  name,
  defaultValue = "",
  min,
  max,
  invalid,
  describedBy,
}: {
  id: string;
  name: string;
  defaultValue?: string;
  min: string;
  max: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  const [text, setText] = useState(isoToDisplay(defaultValue));
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const iso = displayToIso(text);
  // Lo escrito que aún no es fecha completa se envía tal cual para que la validación lo marque.
  const submitted = iso || (text ? "invalida" : "");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const selected = iso ? toDate(iso) : undefined;

  return (
    <div ref={wrapper} className="relative">
      <input type="hidden" name={name} value={submitted} />
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="dd/mm/aaaa"
          maxLength={10}
          value={text}
          onChange={(e) => setText(mask(e.target.value))}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className={`${fieldClass} tabular pr-14 ${invalid ? "!border-[#b4361b]" : ""}`}
        />
        <button
          ref={button}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="dialog"
          className="absolute right-1.5 top-1/2 mt-1 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-teal-dark hover:bg-teal-dark/8"
        >
          <IconCalendar aria-hidden size={22} stroke={1.75} />
          <span className="sr-only">{open ? "Cerrar calendario" : "Abrir calendario"}</span>
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-label="Elegir fecha de nacimiento"
          className="admin-calendar absolute left-0 z-30 mt-2 rounded-2xl border border-teal-dark/12 bg-white p-3 shadow-card"
        >
          <DayPicker
            mode="single"
            locale={es}
            captionLayout="dropdown"
            startMonth={toDate(min)}
            endMonth={toDate(max)}
            defaultMonth={selected ?? toDate(max)}
            disabled={[{ before: toDate(min) }, { after: toDate(max) }]}
            selected={selected}
            onSelect={(date) => {
              if (!date) return;
              setText(isoToDisplay(toIso(date)));
              setOpen(false);
              button.current?.focus();
            }}
            autoFocus
          />
        </div>
      )}
    </div>
  );
}
