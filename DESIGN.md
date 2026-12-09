---
name: PetCare 360 Veterinaria
description: A specialist veterinary clinic's directory board, in the brand's teal, orange and warm white.
colors:
  teal-dark: "#07525c"
  teal-deep: "#053f47"
  orange: "#ff7f1f"
  aqua: "#37cdd7"
  teal: "#009daa"
  bg: "#fff7f2"
  surface: "#ffffff"
  ink: "#263b3f"
  muted: "#607377"
  board-soft: "#bfe6e9"
  sand: "#f5e8da"
  brown: "#4a2b1d"
  portrait-ground: "#e9eeee"
  error-border: "#b4361b"
  error-text: "#a2301a"
typography:
  display:
    fontFamily: "Nunito Sans, Arial, sans-serif"
    fontSize: "clamp(2.4rem, 5vw, 3.6rem)"
    fontWeight: 900
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Nunito Sans, Arial, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 900
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  directory-name:
    fontFamily: "Nunito Sans, Arial, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 900
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Nunito Sans, Arial, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 800
    lineHeight: 1.2
  body:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
  small:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  pill: "9999px"
  card: "20px"
  portrait: "16px"
  field: "12px"
spacing:
  gutter-mobile: "20px"
  gutter: "32px"
  stack: "20px"
  column-gap: "56px"
  section: "80px"
  section-lg: "96px"
  container: "1200px"
components:
  button-primary:
    backgroundColor: "{colors.teal-dark}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.teal-deep}"
    textColor: "{colors.surface}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.teal-dark}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  directory-row:
    backgroundColor: "rgb(255 255 255 / 0.06)"
    textColor: "{colors.surface}"
    typography: "{typography.directory-name}"
    rounded: "{rounded.pill}"
    padding: "10px 20px 10px 12px"
    height: "72px"
  directory-row-active:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  plaque:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "24px"
  form-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "32px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "12px 16px"
  input-error:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
  choice-selected:
    backgroundColor: "{colors.teal-dark}"
    textColor: "{colors.surface}"
    rounded: "{rounded.field}"
    height: "52px"
  status-chip:
    backgroundColor: "{colors.teal-dark}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  video-play:
    backgroundColor: "{colors.brown}"
    textColor: "{colors.sand}"
    rounded: "{rounded.pill}"
    padding: "8px 16px 8px 12px"
    height: "44px"
---

# Design System: PetCare 360 Veterinaria

## Overview

**Creative North Star: "The Clinic Directory Board"**

The site works like the wayfinding signage in a clinic lobby. A deep teal board fills the first viewport. On it, every specialty is a pill-shaped plaque with a round marker and the name of the vet who leads it. Choosing one lights it orange and opens that vet's card, with a portrait and the two ways to get in touch. Below the board, colour comes in whole regions rather than scattered accents: a warm white ground for the team, an aqua field for the ordered appointment steps, and a sand-and-brown field for the educational tips.

The tone is warm, clear and medically confident. Specialty names are set large in a heavy rounded sans so people find their area at a glance. Reading text is plain Inter at a comfortable size. Corners are generous everywhere, from pill buttons and plaques to 20px cards, and shadows are soft and tinted. The brand guide's palette is binding (PETCARE360_DESIGN_RULES.md). The user decided it governs over colours measured in the logo, and the logo itself is never recoloured.

**Key Characteristics:**
- A full-width deep teal board with a single wave edge into the warm white page.
- Pill plaques in a strict column of round markers; the active plaque becomes an orange field with ink text.
- Colour owns whole sections (teal board, aqua field, sand field), never small scattered accents.
- Heavy rounded display type (Nunito Sans 800–900) over plain Inter body text.
- Soft, teal-tinted shadows and generous radii; no hard edges or bevels.
- Short, quiet motion (200–240 ms, expo-out) along the board's axis, with no bounce.

## Colors

A brand palette of deep teal and warm white, with orange kept for the one thing that is active and aqua and sand as whole-section fields.

### Primary
- **Directory Teal** (teal-dark): the board behind the first viewport, the primary button, headings on light grounds, field labels and the numbered step discs. It is also the theme colour and the default focus colour.
- **Night Teal** (teal-deep): only the hover state of teal-dark buttons.

### Secondary
- **Signal Orange** (orange): the active directory plaque, text selection, the text caret, small specialty icons beside text, footer contact icons, and the focus ring on the dark board. Text on orange is always ink (4.67:1), never white.

### Tertiary
- **Wayfinding Aqua** (aqua): the full-bleed appointment section field, and the outlined marker rings on inactive plaques. Text on it is ink (6.1:1) or teal-dark set large or bold (4.59:1).
- **Brand Teal** (teal): kept in the palette for the scrollbar thumb and the 20% field focus halo. In the build it carries no text and no section.

### Neutral
- **Warm White** (bg): the page ground, the header, and the plaque surface on the board.
- **White** (surface): the appointment form card and input fills.
- **Clinical Ink** (ink): body text everywhere, and text on orange.
- **Quiet Slate** (muted): secondary text on light grounds (4.71:1 on bg).
- **Board Mist** (board-soft): secondary text on the teal board (6.6:1), a tint of the board's own hue.
- **Board line** (`rgb(255 255 255 / 0.16)`, plus the 14% white border on inactive rows): hairlines on the board.
- **Hairline** (teal-dark at 10–12%): header border, team divider, footer rules.
- **Portrait Ground** (portrait-ground): the cool tint behind every vet portrait while it loads.
- **Editorial Sand / Editorial Brown** (sand / brown): the tips section only, as a sand field with brown text (10.5:1). The play pill reverses it to sand on brown.
- **Error Brick / Error Rust** (error-border / error-text): invalid field borders, and the error message text with its alert icon (7.06:1 on white).

### Named Rules
**The Whole-Field Rule.** Colour is applied to entire regions (the board, the aqua appointment field, the sand tips field), never sprinkled as accents across a neutral page. A new section takes a field or stays on warm white.

**The One Lit Plaque Rule.** Orange fills exactly one thing at a time: the active choice. Elsewhere it appears only as icons sitting beside text, the selection colour, the caret, or focus on the board. It is never a button fill with white text.

**The Untouched Logo Rule.** The logo is shown as supplied, on light grounds only, blended with `mix-blend-multiply` so its white box disappears. It is never recoloured, filtered, reversed onto the board or animated.

## Typography

**Display Font:** Nunito Sans 700–900 (with Arial, sans-serif)
**Body Font:** Inter (with Arial, sans-serif)

**Character:** A rounded, heavy, friendly display face for names and questions, over a neutral and highly legible workhorse for everything people need to read or fill in. The build uses weight 900 for display and headlines, beyond the guide's suggested 700–800. This is the shipped decision.

### Hierarchy
- **Display** (900, 2.4rem → 3.25rem → 3.6rem, 1.02, -0.025em, max 14ch): the board's opening question. One per page.
- **Headline** (900, 2.2rem → 2.75rem, 1.05, -0.02em): section titles. The team title runs 2rem → 2.5rem at 1.08, and the footer title is 1.75rem.
- **Directory Name** (900, 1.55rem → 1.9rem → 2.25rem, 1.1, -0.015em): specialty names on the plaques. These large, confident names are the board's main voice.
- **Title** (800, 1.25rem–1.6rem, about 1.2): vet names, step titles, the plaque heading and the tip heading.
- **Body** (Inter 400, 1.0625rem, 1.6; about 1.05rem with relaxed leading in sections): paragraphs held to 40–48ch.
- **Label** (Inter 600, 1rem): button text, form labels in teal-dark, and the active plaque's vet name.
- **Small** (Inter 400–500, 0.9–0.95rem): helper lines, vet areas, the inactive plaques' vet names, error text and the copyright.

### Named Rules
**The Headings-Are-Nunito Rule.** All h1–h3 elements are set in the display face with `text-wrap: balance`. Inter never sets a heading, and Nunito never sets running text or form controls.

**The Tabular Digits Rule.** Phone fields and step numbers use tabular numerals (`font-variant-numeric: tabular-nums`).

## Layout

Content sits in a centred 1200px container with 20px side gutters on phones and 32px from `sm` up. Sections use a 12-column grid at `lg`: the board splits 7 columns (rows) to 5 (sticky plaque, `top: 7rem`), the team 4 to 8, the appointment 5 to 7, and the tips 6 to 6. Column gaps are about 56px (40–64px). Vertical rhythm is 80px section padding on phones and 96–112px at `lg`, and 20px between form fields. The header is sticky, 72px tall, warm white at 95% opacity with a small backdrop blur. Anchor targets clear it with a 5.5rem scroll margin.

On phones and tablets the board stacks: rows fill the full width, and the active row's plaque opens inline directly beneath it. The team becomes two lead portraits (4:5), then three supporting portraits (1:1) after a hairline. Of the two vertical tip videos (9:16), the second drops 40px from `sm` up for a staggered rhythm.

## Elevation & Depth

Depth is soft and ambient, always tinted toward the surface beneath it, and never a hard offset. Most surfaces are flat colour fields. Shadows mark only things that float above a field: the plaque on the board, the form card on aqua, the videos on sand, and primary buttons.

### Shadow Vocabulary
- **Card lift** (`box-shadow: 0 10px 30px -12px rgb(7 82 92 / 0.28), 0 2px 6px rgb(7 82 92 / 0.08)`): the form card, the success card, and the header and submit buttons.
- **Board plaque** (`box-shadow: 0 24px 60px -20px rgb(0 0 0 / 0.45)`): only the plaque floating on the dark teal board.
- **Sand lift** (`box-shadow: 0 18px 40px -18px rgb(74 43 29 / 0.45)`): video cards on the sand field, tinted brown.

### Named Rules
**The Tinted Shadow Rule.** A shadow takes the hue of the field it sits on: teal on light and aqua grounds, brown on sand. The deep near-black shadow is reserved for the dark board.

## Shapes

The form language is rounded throughout. Pills (9999px) carry every button, directory row, nav hover state, step disc, status chip and the play button. Cards, the plaque, the form and the video frames use 20px. Portraits inside cards and supporting team photos use 16px. Inputs, the select and the species choices use 12px. Borders are 2px when they mean something (fields, secondary buttons, marker rings, the dashed "not yet" step disc) and 1px for hairlines. The board ends in one fluid wave (`M0 80V48C240 8 520 0 760 22s470 46 680 6v52H0Z`, 40px tall, 56px from `sm`), filled with the page ground. It is the brand cover's curve, used once.

## Components

### Buttons
Confident, fully rounded and quiet on hover.
- **Shape:** pill, with a minimum height of 48px (44px in the header, 52px for submit).
- **Primary:** teal-dark fill, white Inter 600, 20–24px horizontal padding, and an optional 20px Tabler icon at stroke 1.75 before the label. It is used for the WhatsApp action and form submit.
- **Hover / Active:** the fill darkens to teal-deep, and the button presses down 1px. Transition `background-color, transform` 200ms.
- **Secondary:** transparent with a 2px teal-dark border and teal-dark text. On hover it gets a teal-dark 8% wash. It is used for "Pedir cita" and "Hacer otra solicitud".
- **Icon-only:** a 48px circle with a 2px teal-dark border at 25% that turns full teal-dark on hover. It is used for Facebook.

### Directory Plaque Row (signature)
- **Rest:** a pill at least 72px tall, white at 6% opacity with a 14% white border on the teal board. It holds a 48px round marker ring (2px aqua at 55%, aqua icon), the specialty name in Directory Name type, the vet name in board-soft small type pushed to the right, and a 50% white arrow.
- **Hover:** the border rises to 30%, the fill to 10%, the marker ring goes to full aqua, and the arrow moves 2px right.
- **Active (`aria-expanded`):** an orange field with an orange border and ink text. The marker becomes a solid teal-dark disc with a white icon, and the vet name turns ink 600. Colour transitions run for 200ms.

### Vet Plaque (signature)
A warm-white card on the board, with 20px radius, 20–24px padding and the Board plaque shadow. It holds a 16px-radius portrait on portrait-ground, the vet's name as a teal-dark Title, an orange specialty icon beside the areas line, one "Te ayudamos con" sentence, and the primary and secondary buttons. On desktop it stays sticky beside the rows. Inside it, focus reverts to teal-dark.

### Cards / Containers
- **Corner Style:** 20px.
- **Background:** white for the form, warm white for the plaque.
- **Shadow Strategy:** Card lift, or Board plaque when on the board.
- **Internal Padding:** 24px on phones and 32px from `sm` up.

### Inputs / Fields
- **Style:** white fill, a 2px teal-dark border at 20% (40% on hover), 12px radius, 12px × 16px padding, 1rem ink text, muted placeholder, and labels always visible above in teal-dark 600.
- **Focus:** the border turns full teal-dark with a 4px teal halo at 20%, replacing the global outline.
- **Error:** an error-border outline, `aria-invalid`, and a message below in error-text 0.92rem 500 with an 18px alert icon. On submit, focus moves to the first invalid field.
- **Select:** native, with the appearance removed and a 22px teal-dark chevron at the right.
- **Choice tiles (Perro / Gato):** two 52px tiles at 12px radius with a 2px border. When checked they become a teal-dark fill with white text. Keyboard focus draws the standard 3px outline on the tile.

### Ordered Steps
Numbered 44px discs (teal-dark fill, white Nunito 900 tabular numerals) joined by a 2px teal-dark line at 30%. A step that is not yet available uses a dashed 2px teal-dark ring instead of a fill and carries the status chip. Numbers appear only here, where the order carries meaning.

### Status Chip
A small solid pill for features that are not live yet ("Próximamente"): a teal-dark fill, white Inter 600 at 0.8rem, and 2px × 10px padding (8.6:1). It sits inline after the title it qualifies and never replaces the explanation in the text.

### Navigation
The header shows the logo on the left (48px tall, 56px at `lg`, multiplied onto warm white), Inter 500 0.95rem links in ink, and the primary WhatsApp pill on the right. Links hover to a teal-dark 8% pill wash with teal-dark text. On mobile, a 44px round menu button opens a full-width list of 48px rows in Inter 600 teal-dark, divided by 10% hairlines. Escape closes it.

### Video Tip
A 9:16 poster in a 20px frame with the Sand lift shadow. The posters carry text baked into the image, so nothing is laid over them. The whole poster is a transparent click layer that starts playback. The accessible trigger is a "Ver video" pill below the frame (12px gap): brown fill, sand text, a filled play glyph, 44px minimum height, and a label that names the video. It lifts 2px on hover, except under reduced motion, and fades out while the video plays. Native controls appear only during playback.

### Focus and Selection
Every focusable element gets a 3px solid outline offset 3px, in teal-dark by default. On the board (`.on-board`) the outline is orange (3.5:1 against teal-dark), and inside the plaque it reverts to teal-dark. Video controls take the outline in brown. Selected text is orange with ink text, and the caret is orange.

### Motion
When someone picks a row, the plaque slides in from the board's axis with `plaque-in`: from opacity 0, `translateX(-14px)` and 3px blur to rest, over 240ms on the expo-out easing `cubic-bezier(0.16, 1, 0.3, 1)`. It never plays on first load. State changes use colour and transform transitions of 200ms. Under `prefers-reduced-motion: reduce`, the plaque swaps instantly, smooth scrolling is turned off, and the 2px nudges (the directory arrow and the video pill's hover lift) are switched off.

## Do's and Don'ts

### Do:
- **Do** put white text only on teal-dark or teal-deep, and ink text on orange and aqua.
- **Do** give each new section a whole colour field (board teal-dark, aqua, sand) or leave it on warm white. Never colour fragments of a neutral section.
- **Do** keep every button, row and chip a pill, every card at 20px, and every field at 12px.
- **Do** switch the focus ring to orange on the teal board and keep it teal-dark everywhere else.
- **Do** tint shadows toward the field beneath them (teal on light grounds, brown on sand).
- **Do** limit motion to 200–240ms along one axis with expo-out easing, no bounce, and an instant swap under reduced motion.
- **Do** keep sand and brown inside educational content (tips, articles), as the brand guide reserves them.
- **Do** place play and other controls below a poster that carries baked-in text, never over it.

### Don't:
- **Don't** put white text on orange (#ff7f1f) or brand teal (#009daa). Both fall below 4.5:1.
- **Don't** recolour, reverse, filter or animate the logo, or place it on the teal board.
- **Don't** light more than one plaque orange at a time, or use orange as a general button colour.
- **Don't** number lists whose order carries no meaning. Numbered discs belong only to ordered steps.
- **Don't** repeat the wave edge. It appears once, at the foot of the board.
- **Don't** use hard offset shadows, bevels or glossy effects.
- **Don't** set running text, labels or form controls in Nunito Sans, or headings in Inter.
