# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router) + Tailwind CSS, chosen by the user on 2026-12-08 to match the team's other public site (`aula/apps/public_web`: Next.js 16, React 19, Tailwind 4, TypeScript, oxlint). Hosting: AWS Amplify (static export, `amplify.yml`), auto-deploying the `main` branch of github.com/byronpenna/petcare360site; served at https://petcare360.ritsasolutions.com (2026-12-09).

## Users

Primary: **pet owners (tutores de mascotas)** of dogs and cats who are looking for specialized veterinary care for their animal — often with a health concern already on their mind (a symptom, a referral, a pending surgery). They arrive worried or careful, frequently on a phone, and need to understand quickly whether PetCare 360 treats their pet's problem and how to get an appointment.

Secondary (later): existing patients' owners who want to follow up on their pet's care. That need will be served by a separate patient portal (see Capabilities).

Referring veterinarians are not a target audience for this site.

## Product Purpose

The public website of **PetCare 360 Veterinaria**, a veterinary clinic offering specialized care. It exists to turn a worried pet owner into a booked appointment or an opened conversation with the clinic, while earning trust through real people, real facilities and clear explanations of each specialty.

Success means: owners find the specialty they need, trust the clinic enough to act, and contact it through WhatsApp or the appointment form.

## Positioning

Specialist veterinary care under one roof — the brand references list **Oncología, Neurología, Cardiología, Neumología, Odontología y Cirugías** — presented with the warmth of a neighborhood clinic. The "360" promise is complete care for the pet. Specialty list and medical content must be validated by the clinic before publishing.

## Operating Context

- Owners usually discover the clinic through social media (Facebook cover and short educational videos are the current brand presence) and continue on their phone.
- The clinic is contracted with RITSA Solutions for a monthly digital-presence package (social posts, videos, periodic photo sessions, website with online appointment booking, institutional email). Ongoing photo sessions mean new real photography will keep arriving.
- Educational content (pet-care tips) is produced regularly for social media and can feed a "Consejos" section on the site.

## Capabilities and Constraints

- **Contact channels (confirmed):** WhatsApp and an appointment-request form on the site. Both are primary actions.
- **Appointment booking:** the contracted package includes online appointment booking; higher tiers add automatic confirmations/reminders (including via WhatsApp). Which tier applies, and whether the form is a request or a real slot-booking system, is **undecided**.
- **Patient portal (future):** patients will follow up on their pet's care in a portal built later. The site should leave a clear, honest entry point for it once it exists; it must not pretend the portal is live before it is.
- **Site sections (from brand rules):** Inicio, Especialidades, Sobre nosotros, Consejos para mascotas, Contacto.
- Language: Spanish.
- Hosting and domain: AWS Amplify at petcare360.ritsasolutions.com (a RITSA Solutions subdomain; the clinic's own domain is undecided). Analytics: undecided.

## Brand Commitments

- Binding brand guide: [`PETCARE360_DESIGN_RULES.md`](PETCARE360_DESIGN_RULES.md) (v1.0, 2026-12-08). It is a starting guide, not an official brand manual; its colors are approximations.
- Name: **PetCare 360 Veterinaria**. Use the approved master logo only; never redraw or recolor it.
- Turquoise/orange identity from the Facebook cover is the main identity; the beige/brown editorial look from the videos is reserved for tips, campaigns and educational content.
- Voice: warm + clear + professional. Speak to the owner with empathy and confidence, no exaggeration or drama, no absolute clinical claims.
- **Palette decision (user, 2026-12-08):** the brand guide's colors govern the site (`#FF7F1F`, `#009DAA`, `#07525C`, `#37CDD7` and its neutrals), even though the logo file measures `#F25D33` / `#7BCED6`. The logo itself is never recolored.
- Inicio must present **specialty and specialist together**: each area with the veterinarian who leads it.
- The site must not feel childish (cartoon, paw prints everywhere, pet-shop tone), cold/clinical (human hospital, medical corporate), like a generic template, or salesy (urgency, exaggeration).
- If a requested design contradicts the brand guide, flag the exception and ask for a brand decision rather than changing identity silently.

## Evidence on Hand

In `public/` (reviewed 2026-12-08):

- `public/logo.jpg` — 500×500 JPG on a white background (no transparency, no SVG yet). Symbol: a dog and a cat in a figure-eight/"infinity" ribbon, vermilion over light aqua with a brown overlap; vertical divider; wordmark "PET**CARE** / 360 / VETERINARIA" in a light geometric sans. Measured logo colors: vermilion `#F25D33`, light aqua `#7BCED6`, overlap brown `#985741`. A transparent PNG or SVG master is still needed for a sharp header and dark backgrounds.
- `public/Portada para Facebook _20261204_130957_0000.png` — 2658×984 Facebook cover: specialty pills (Oncología, Neurología, Cardiología, Neumología, Odontología, Cirugías) with icons, three pets peeking over a teal wave. Text is baked into the image and the pets look like stock/AI imagery: brand reference only, not a site image.
- `public/equipo veterinario.jpg`, `public/equipo veterinario 2.jpg` — 1080×1350 social posts ("Hoy celebramos a nuestro equipo veterinario") with real team photos. Text is baked in; individual portraits are only ~400–450 px wide inside the composite. Their typographic voice: navy (`#0B203F`) bold serif headline, geometric sans, a handwritten-script accent and deep teal (`#529896`) icon badges.
- `public/IMG_0210.MP4`, `public/IMG_0211.MP4` — 1080×1920, 5 s each: "5 tips para cuidar los huesos de tu perro" in sand/brown editorial style. Copy uses voseo ("Evitá").

**Team (from the posts, to be confirmed for the site):**

| Area | Veterinarian | Post label |
|---|---|---|
| Oncología | M.V.Z. Rebeca Ramos | Áreas principales |
| Neurología | M.V.Z. Alex Estévez | Áreas principales |
| Cirugía | M.V.Z. Cecilia Echeverría | Especialidades de apoyo |
| Cardiología y Neumología | M.V.Z. Iván Burgos | Especialidades de apoyo |
| Odontología | M.V.Z. Adela Bruno | Especialidades de apoyo |

Oncology and neurology are framed as the clinic's **main areas**; the rest as supporting specialties.

**Location and contact (from the clinic's Google Maps listing, 2026-12-08, link supplied by the user):** 1a Calle Poniente 4654-A, San Salvador, El Salvador (Plus Code PQ34+PV; 13.7042661, -89.2428607). Phone 6461 7582 (+503). Hours: Monday–Friday 9:00 a.m.–5:00 p.m., Saturday 8:00 a.m.–12:00 m., Sunday closed. Stored in `lib/clinic.ts`. The clinic is in El Salvador, which explains the voseo in its social copy.

**WhatsApp and social (confirmed by the user, 2026-12-08):** WhatsApp +503 6461 7582 (same as the phone); Facebook https://www.facebook.com/petcare360sv; Instagram https://www.instagram.com/petcare360sv/. TikTok https://www.tiktok.com/@petcare360sv exists but has no content yet, so it appears only as a profile button. The site's "Consejos" section was replaced by "Síguenos en redes": profile buttons, the Facebook page plugin and a scrolling row of the 6 latest Instagram reels (codes listed in `lib/clinic.ts`, embedded via instagram.com/reel/<code>/embed).

**Confirmed by the user but not yet in the project:** the team's training/credentials, original individual team photos, and photos of the clinic and patients.

Absent — must not be fabricated: testimonials, reviews, certifications, 24/7 or emergency availability, prices, insurance coverage, outcome statistics, specialist availability, diagnoses or promised results.

## Product Principles

1. **Getting help comes first.** Every page leads to WhatsApp or the appointment form without making a worried owner hunt for it.
2. **Trust is shown, not claimed.** Real team, real photos, real facilities and verified facts carry credibility; no invented proof.
3. **Explain specialties in owner language.** Say what each specialty helps with in plain words before any clinical terminology.
4. **Calm over noise.** No auto-carousels, intrusive pop-ups or dramatic messaging around animal health.
5. **Built to grow.** The site must accommodate the future patient portal, recurring educational content and an evolving booking system without a rebuild.

## Accessibility & Inclusion

WCAG 2.2 AA as required by the brand guide: text contrast ≥ 4.5:1 (no white text on `#009DAA` or `#FF7F1F` at body sizes), visible focus, keyboard navigation, 44×44 px touch targets, always-visible form labels with descriptive errors, meaningful `alt` text, no information conveyed by color alone, and `prefers-reduced-motion` respected. Mobile-first.
