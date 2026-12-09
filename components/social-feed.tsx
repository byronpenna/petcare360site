import Script from "next/script";
import {
  IconArrowUpRight,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandTiktok,
} from "@tabler/icons-react";
import { instagramReels, social } from "@/lib/clinic";

/**
 * Redes sociales: botones a cada perfil, la página de Facebook y los reels de
 * Instagram incrustados con sus plugins oficiales. TikTok va solo como botón
 * mientras no tenga contenido. Se oculta si no hay ningún perfil configurado.
 */
export function SocialFeed() {
  const { facebook, tiktok, instagram } = social;
  if (!facebook && !tiktok && !instagram) return null;

  const handleOf = (url: string) => "@" + url.replace(/\/$/, "").split("/").pop()!.replace(/^@/, "");
  const profiles = [
    facebook && { href: facebook, label: "Facebook", Icon: IconBrandFacebook, handle: handleOf(facebook) },
    instagram && { href: instagram, label: "Instagram", Icon: IconBrandInstagram, handle: handleOf(instagram) },
    tiktok && { href: tiktok, label: "TikTok", Icon: IconBrandTiktok, handle: handleOf(tiktok) },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof IconBrandTiktok; handle: string }[];
  const reels = instagram ? instagramReels : [];

  return (
    <section id="redes" aria-labelledby="redes-titulo" className="bg-sand text-brown">
      <div className={`mx-auto grid max-w-[1200px] gap-12 px-5 pt-20 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:pt-24 ${reels.length ? "" : "pb-20 lg:pb-24"}`}>
        <div className="lg:col-span-5">
          <h2 id="redes-titulo" className="text-[2.2rem] font-black leading-[1.05] tracking-[-0.02em] sm:text-[2.75rem]">
            Síguenos en redes
          </h2>
          <p className="mt-4 max-w-[44ch] text-[1.05rem] leading-relaxed">
            Consejos de cuidado, historias de nuestros pacientes y novedades del equipo, directo desde nuestros
            perfiles oficiales.
          </p>
          <ul role="list" className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-col">
            {profiles.map(({ href, label, Icon, handle }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-14 items-center gap-3 rounded-full bg-brown py-2 pl-2 pr-5 text-sand transition-colors duration-200 hover:bg-[#3a2116] sm:min-w-[16rem] lg:max-w-[22rem]"
                  style={{ ["--focus" as string]: "var(--color-brown)" }}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sand text-brown">
                    <Icon aria-hidden size={22} stroke={1.75} />
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="font-semibold">{label}</span>
                    <span className="text-[0.9rem] text-sand/80">{handle}</span>
                  </span>
                  <IconArrowUpRight aria-hidden size={18} stroke={2} className="ml-auto" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {facebook && (
          <div className="lg:col-span-7">
            <div className="mx-auto w-full max-w-[520px] overflow-hidden rounded-[var(--radius-card)] bg-white p-3 shadow-[0_18px_40px_-18px_rgb(74_43_29/0.35)] lg:mr-0">
              <div id="fb-root" />
              <div
                className="fb-page"
                data-href={facebook}
                data-tabs="timeline"
                data-width="500"
                data-height="560"
                data-small-header="false"
                data-adapt-container-width="true"
                data-hide-cover="false"
                data-show-facepile="false"
              >
                <blockquote cite={facebook} className="fb-xfbml-parse-ignore">
                  <a href={facebook}>PetCare 360 Veterinaria en Facebook</a>
                </blockquote>
              </div>
            </div>
          </div>
        )}
      </div>

      {reels.length > 0 && (
        <div className="mx-auto max-w-[1200px] px-5 pb-20 pt-16 sm:px-8 lg:pb-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h3 className="text-[1.6rem] font-black leading-tight sm:text-[1.9rem]">Reels de Instagram</h3>
            <a
              href={`${instagram!.replace(/\/$/, "")}/reels/`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline decoration-brown/30 hover:decoration-brown"
              style={{ ["--focus" as string]: "var(--color-brown)" }}
            >
              Ver todos en Instagram
              <IconArrowUpRight aria-hidden size={18} stroke={2} />
            </a>
          </div>

          {/* Fila desplazable: en escritorio se ven tres reels, el resto con scroll horizontal. */}
          <ul
            role="list"
            aria-label="Reels recientes de PetCare 360"
            className="-mx-5 mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:mx-0 sm:px-0 [scrollbar-color:var(--color-brown)_transparent]"
          >
            {reels.map((code, i) => {
              const url = `https://www.instagram.com/reel/${code}/`;
              return (
                <li key={code} className="w-[min(340px,82vw)] shrink-0 snap-start">
                  {/* Embed oficial de cada reel; no depende de scripts de terceros en la página. */}
                  <iframe
                    src={`https://www.instagram.com/reel/${code}/embed`}
                    title={`Reel de Instagram de PetCare 360 (${i + 1} de ${reels.length})`}
                    loading="lazy"
                    scrolling="no"
                    className="block h-[600px] w-full overflow-hidden rounded-[var(--radius-card)] border-0 bg-white shadow-[0_18px_40px_-18px_rgb(74_43_29/0.35)]"
                  />
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sr-only focus:not-sr-only focus:mt-2 focus:inline-block"
                  >
                    Abrir este reel en Instagram
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {facebook && (
        <Script
          id="facebook-jssdk"
          src="https://connect.facebook.net/es_LA/sdk.js#xfbml=1&version=v19.0"
          strategy="lazyOnload"
          crossOrigin="anonymous"
        />
      )}
    </section>
  );
}
