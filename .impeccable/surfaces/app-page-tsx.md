---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# Inicio (home)

## Scope and mode
Route `/` of the PetCare 360 public site. Mode: **Persuade**. Code-led (no image generation this session).

## Audience, job, action
Worried pet owners (dogs and cats), mostly on phones, who need to see that the clinic treats their pet's problem, who will see them, and how to reach them. Primary actions: WhatsApp (prefilled by specialty) and the appointment-request form (specialty preselected). Proof: the real team (5 vets, named in PRODUCT.md) and the six specialty areas. No invented claims.

## Constraints
Brand guide palette and rounded pill/card language; WCAG 2.2 AA; must not feel childish, cold/clinical, template-like or salesy. Contact data and individual team photos still pending from the client: placeholders must be labelled.

## Direction contract
THESIS: The home page is the clinic's directory: each specialty is a plaque that names the veterinarian behind it and opens straight into the appointment. It refuses the category default of a happy-dog hero over a row of six equal service cards.

OWN-WORLD: Wayfinding signage in the brand palette. Deep teal `#07525C` directory board as a full-width field; warm white `#FFF7F2` ground; orange `#FF7F1F` reserved for the active plaque and its marker; teal `#009DAA`/aqua `#37CDD7` as the wayfinding band. Pill-shaped plaques, a strict margin column of round specialty markers (no 01–06 numbers: the craft floor refuses numbering that carries no information; numbers appear only on the ordered appointment stations), large confident specialty names, cut-out portraits on soft tinted grounds. Colour owns whole regions, never scattered accents. Paw prints at most once.

STORY: The owner sees in one look that PetCare 360 has specialists for their pet's problem, finds the area, meets the person who leads it, and writes on WhatsApp or requests a visit already pointed at that area; below, the path is shown as ordered stations: escribes → te respondemos → cita → seguimiento (portal: "próximamente").

FIRST VIEWPORT: Slim header (logo left, nav, WhatsApp pill right). The teal board fills the rest: the question "¿Qué necesita tu mascota?" at display scale top-left; the six rows (marker icon, specialty, vet name) on the left two-thirds; the selected plaque on the right with portrait, one plain-language line on what it treats, and the two actions. On phones the rows stack and the plaque opens inline under the tapped row; Oncología is open by default.

FORM: Directory of consultorios — position 3 on my ordered list; seed:49b646b4136fd827. Raises kept: colour as whole fields (riso), stations in order (darkroom), strict margin column of markers (origami), facts beside each row (kiln), specialty names at large scale (Scher).

Signature interaction: choosing a row "opens the door": the plaque slides in with the portrait and the actions re-target to that specialty (WhatsApp text and form preselection). Motion grammar: 180–240 ms slides along the board's axis, no bounce; reduced motion swaps instantly.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved
Real address/hours/phone/WhatsApp number; individual team photos; vets' credentials; whether the form books real slots or sends a request.
