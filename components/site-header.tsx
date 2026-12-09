"use client";

import { useEffect, useState } from "react";
import { IconBrandWhatsapp, IconMenu2, IconX } from "@tabler/icons-react";
import { social, whatsappLink } from "@/lib/clinic";

const nav = [
  { href: "#especialidades", label: "Especialidades" },
  { href: "#equipo", label: "Equipo" },
  { href: "#cita", label: "Pide tu cita" },
  ...(social.facebook || social.tiktok || social.instagram ? [{ href: "#redes", label: "Redes" }] : []),
  { href: "#como-llegar", label: "Cómo llegar" },
];

const greeting = "Hola, PetCare 360. Quiero información para atender a mi mascota.";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-teal-dark/10 bg-bg/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[4.5rem] max-w-[1200px] items-center gap-6 px-5 sm:px-8">
        <a href="#" className="shrink-0 rounded-md" aria-label="PetCare 360 Veterinaria, inicio">
          {/* JPG con fondo blanco: multiply lo funde con el fondo cálido sin alterar los colores del logo. */}
          <img
            src="/brand/logo-petcare360.png"
            alt="PetCare 360 Veterinaria"
            width={443}
            height={244}
            className="h-12 w-auto mix-blend-multiply lg:h-14"
          />
        </a>

        <nav aria-label="Principal" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1 text-[0.95rem] font-medium">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="rounded-full px-3.5 py-2 text-ink transition-colors duration-200 hover:bg-teal-dark/8 hover:text-teal-dark"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href={whatsappLink(greeting)}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-teal-dark px-4 text-[0.95rem] font-semibold text-white shadow-card transition-[background-color,transform] duration-200 hover:bg-teal-deep active:translate-y-px lg:ml-0 lg:px-5"
        >
          <IconBrandWhatsapp aria-hidden size={20} stroke={1.75} />
          <span>
            Escríbenos<span className="hidden sm:inline"> por WhatsApp</span>
          </span>
        </a>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-full text-teal-dark hover:bg-teal-dark/8 lg:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <IconX aria-hidden size={24} stroke={1.75} /> : <IconMenu2 aria-hidden size={24} stroke={1.75} />}
          <span className="sr-only">{open ? "Cerrar menú" : "Abrir menú"}</span>
        </button>
      </div>

      <nav
        id="menu-movil"
        aria-label="Principal"
        hidden={!open}
        className="border-t border-teal-dark/10 bg-bg px-5 pb-5 lg:hidden"
      >
        <ul className="flex flex-col pt-2 text-lg font-semibold">
          {nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center border-b border-teal-dark/10 text-teal-dark"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
