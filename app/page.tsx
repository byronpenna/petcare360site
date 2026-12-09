import {
  IconArrowUpRight,
  IconRoute,
  IconBrandFacebook,
  IconBrandWhatsapp,
  IconClock,
  IconMapPin,
  IconPhone,
} from "@tabler/icons-react";
import { AppointmentForm } from "@/components/appointment-form";
import { Directory } from "@/components/directory";
import { SiteHeader } from "@/components/site-header";
import { SpecialtyProvider } from "@/components/specialty-context";
import { SocialFeed } from "@/components/social-feed";
import { ClinicHours } from "@/components/clinic-hours";
import { contact, social, directionsUrl, location, mapEmbedUrl, vets, wazeUrl, whatsappLink } from "@/lib/clinic";

export default function Home() {
  return (
    <SpecialtyProvider>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-teal-dark focus:px-5 focus:py-3 focus:text-white"
      >
        Saltar al contenido
      </a>
      <SiteHeader />
      <main id="contenido">
        <Directory />
        <Team />
        <Appointment />
        <SocialFeed />
        <Visit />
      </main>
      <Footer />
    </SpecialtyProvider>
  );
}

function Team() {
  const [lead1, lead2, ...support] = vets;
  return (
    <section id="equipo" aria-labelledby="equipo-titulo" className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 lg:py-28">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-4">
          <h2 id="equipo-titulo" className="text-[2rem] font-black leading-[1.08] tracking-[-0.02em] text-teal-dark sm:text-[2.5rem]">
            Diferentes especialidades, una misma vocación: cuidar.
          </h2>
          <p className="mt-5 max-w-[40ch] leading-relaxed text-muted">
            Cada área tiene a una persona al frente. Así sabes desde el primer mensaje quién va a revisar a tu
            mascota.
          </p>
        </div>

        <div className="lg:col-span-8">
          <ul role="list" className="grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-x-8">
            {[lead1, lead2].map((v) => (
              <li key={v.id}>
                <img
                  src={v.photo}
                  alt={`${v.title} ${v.name}`}
                  width={480}
                  height={478}
                  loading="lazy"
                  className="aspect-[4/5] w-full rounded-[var(--radius-card)] bg-[#e9eeee] object-cover object-top"
                />
                <p className="mt-4 font-display text-[1.25rem] font-extrabold leading-tight text-teal-dark sm:text-[1.4rem]">
                  {v.title} {v.name}
                </p>
                <p className="mt-1 text-[0.98rem] text-muted">{v.areas}</p>
              </li>
            ))}
          </ul>
          <ul role="list" className="mt-10 grid grid-cols-3 gap-x-4 gap-y-8 border-t border-teal-dark/12 pt-10 sm:gap-x-8">
            {support.map((v) => (
              <li key={v.id}>
                <img
                  src={v.photo}
                  alt={`${v.title} ${v.name}`}
                  width={320}
                  height={345}
                  loading="lazy"
                  className="aspect-square w-full rounded-2xl bg-[#e9eeee] object-cover object-top"
                />
                <p className="mt-3 font-display text-[1.02rem] font-extrabold leading-tight text-teal-dark sm:text-[1.15rem]">
                  {v.title} {v.name}
                </p>
                <p className="mt-1 text-[0.9rem] leading-snug text-muted">{v.areas}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const steps = [
  { title: "Elige la especialidad", text: "En el directorio o en el formulario. Si no sabes cuál, cuéntanos qué has notado." },
  { title: "Envía tu solicitud", text: "Por WhatsApp o con el formulario: llega a la clínica con los datos de tu mascota." },
  { title: "Te confirmamos día y hora", text: "La clínica te responde para agendar con el especialista." },
  { title: "Seguimiento de tu mascota", text: "Pronto podrás consultar sus citas y su evolución en el portal de pacientes." },
];

function Appointment() {
  return (
    <section id="cita" aria-labelledby="cita-titulo" className="bg-aqua">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:py-24">
        <div className="lg:col-span-5">
          <h2 id="cita-titulo" className="text-[2.2rem] font-black leading-[1.05] tracking-[-0.02em] text-teal-dark sm:text-[2.75rem]">
            Pide tu cita
          </h2>
          <p className="mt-4 max-w-[42ch] text-[1.05rem] leading-relaxed text-ink">
            Cuatro pasos, de tu primer mensaje al seguimiento de tu mascota.
          </p>

          <ol className="mt-10">
            {steps.map((step, i) => {
              const last = i === steps.length - 1;
              return (
                <li key={step.title} className="relative flex gap-5 pb-8 last:pb-0">
                  {!last && <span aria-hidden className="absolute left-[1.31rem] top-12 bottom-1 w-0.5 bg-teal-dark/30" />}
                  <span
                    aria-hidden
                    className={`tabular flex size-11 shrink-0 items-center justify-center rounded-full font-display text-[1.15rem] font-black ${
                      last ? "border-2 border-dashed border-teal-dark text-teal-dark" : "bg-teal-dark text-white"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <div className="pt-1.5">
                    <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[1.25rem] font-extrabold leading-tight text-teal-dark">
                      {step.title}
                      {last && (
                        <span className="rounded-full bg-teal-dark px-2.5 py-0.5 font-sans text-[0.8rem] font-semibold text-white">
                          Próximamente
                        </span>
                      )}
                    </h3>
                    <p className="mt-1.5 max-w-[40ch] leading-relaxed text-ink">{step.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="lg:col-span-7">
          <AppointmentForm />
        </div>
      </div>
    </section>
  );
}

function Visit() {
  return (
    <section id="como-llegar" aria-labelledby="como-llegar-titulo" className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 lg:py-28">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <h2 id="como-llegar-titulo" className="text-[2.2rem] font-black leading-[1.05] tracking-[-0.02em] text-teal-dark sm:text-[2.75rem]">
            Cómo llegar
          </h2>

          <address className="mt-6 not-italic">
            <span className="block font-display text-[1.5rem] font-extrabold leading-tight text-ink sm:text-[1.7rem]">
              {contact.address}
            </span>
            <span className="mt-1 block text-[1.05rem] text-ink">{contact.city}</span>
            <span className="mt-2 block text-[0.95rem] text-muted">
              Código Plus: <span className="tabular">{contact.plusCode}</span>
            </span>
          </address>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-teal-dark px-6 font-semibold text-white transition-colors duration-200 hover:bg-teal-deep"
            >
              <IconRoute aria-hidden size={20} stroke={1.75} />
              Ver ruta en Google Maps
            </a>
            <a
              href={wazeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-teal-dark px-6 font-semibold text-teal-dark transition-colors duration-200 hover:bg-teal-dark/8"
            >
              Abrir en Waze
            </a>
          </div>
          {contact.phone && (
            <a
              href={`tel:${contact.phone}`}
              className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-teal-dark underline decoration-teal-dark/30 hover:decoration-teal-dark"
            >
              <IconPhone aria-hidden size={20} stroke={1.75} className="text-orange" />
              <span>
                Llamar al <span className="tabular">{contact.phoneDisplay}</span>
              </span>
            </a>
          )}

          <h3 className="mt-10 text-[1.25rem] font-extrabold text-teal-dark">Horario de atención</h3>
          <div className="mt-3">
            <ClinicHours />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-teal-dark/12 bg-[#e9eeee] shadow-card">
            <iframe
              title="Mapa con la ubicación de PetCare 360 en San Salvador"
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block aspect-[4/3] w-full border-0 lg:aspect-auto lg:h-[36rem]"
            />
          </div>
          <a
            href={location.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block py-2 font-semibold text-teal-dark underline decoration-teal-dark/30 hover:decoration-teal-dark"
          >
            Ver la ficha de PetCare 360 en Google Maps
            <IconArrowUpRight aria-hidden size={18} stroke={1.75} className="ml-1 inline-block align-[-0.15em]" />
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const details = [
    contact.address && { Icon: IconMapPin, text: [contact.address, contact.city].filter(Boolean).join(", ") },
    contact.hours && { Icon: IconClock, text: contact.hours },
    contact.phoneDisplay && { Icon: IconPhone, text: `Tel. ${contact.phoneDisplay}` },
  ].filter(Boolean) as { Icon: typeof IconMapPin; text: string }[];

  return (
    <footer id="contacto" aria-labelledby="contacto-titulo" className="border-t border-teal-dark/12">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <img
            src="/brand/logo-petcare360.png"
            alt="PetCare 360 Veterinaria"
            width={443}
            height={244}
            loading="lazy"
            className="h-20 w-auto mix-blend-multiply"
          />
          <p className="mt-5 max-w-[38ch] leading-relaxed text-muted">
            Atención especializada para el bienestar de tu mascota.
          </p>
        </div>

        <div className="lg:col-span-7">
          <h2 id="contacto-titulo" className="text-[1.75rem] font-black leading-tight text-teal-dark">
            Contacto
          </h2>
          {details.length > 0 && (
            <ul role="list" className="mt-5 space-y-3">
              {details.map(({ Icon, text }) => (
                <li key={text} className="flex items-start gap-3">
                  <Icon aria-hidden size={22} stroke={1.75} className="mt-0.5 shrink-0 text-orange" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={whatsappLink("Hola, PetCare 360. Quiero información para atender a mi mascota.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-teal-dark px-6 font-semibold text-white hover:bg-teal-deep"
            >
              <IconBrandWhatsapp aria-hidden size={20} stroke={1.75} />
              Escríbenos por WhatsApp
            </a>
            <a
              href="#cita"
              className="inline-flex min-h-12 items-center rounded-full border-2 border-teal-dark px-6 font-semibold text-teal-dark hover:bg-teal-dark/8"
            >
              Pedir cita
            </a>
            {social.facebook && (
              <a
                href={social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex size-12 items-center justify-center rounded-full border-2 border-teal-dark/25 text-teal-dark hover:border-teal-dark"
              >
                <IconBrandFacebook aria-hidden size={22} stroke={1.75} />
                <span className="sr-only">PetCare 360 en Facebook</span>
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-teal-dark/12">
        <p className="mx-auto max-w-[1200px] px-5 py-6 text-[0.9rem] text-muted sm:px-8">
          © 2026 PetCare 360 Veterinaria
        </p>
      </div>
    </footer>
  );
}
