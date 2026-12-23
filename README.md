# PetCare 360 Veterinaria · sitio web

Sitio público de **PetCare 360 Veterinaria** (San Salvador, El Salvador). Su objetivo es que un tutor de perro o gato encuentre la especialidad que necesita, sepa quién va a atender a su mascota y pida una cita por WhatsApp o con el formulario.

- **En línea:** https://petcare360.ritsasolutions.com
- **Repositorio:** github.com/byronpenna/petcare360site (rama `main`)
- **Estado (2026-12-21):** página de Inicio publicada y panel `/admin` con fichas de mascotas (backend en AWS).
- **AWS:** todo va en la cuenta del perfil **`AWS_PROFILE=aula`** (861418247819, us-east-1). Claude Code lo toma de `.claude/settings.json`; los scripts de `infra/` lo pasan con `--profile aula`.

## Stack

| Pieza | Versión / detalle |
|---|---|
| Framework | Next.js 16 (App Router), exportación estática (`output: "export"`) |
| UI | React 19, Tailwind CSS 4, íconos `@tabler/icons-react` |
| Lenguaje | TypeScript |
| Lint | oxlint |
| Fuentes | Nunito Sans (títulos) e Inter (texto), vía `next/font/google` |
| Hosting | AWS Amplify; cada push a `main` despliega (`amplify.yml`, Node 22, publica `out/`) |

> Next.js 16 trae cambios respecto a versiones anteriores: antes de escribir código revisa `node_modules/next/dist/docs/` (ver `AGENTS.md`).

## Comandos

```bash
npm install
npm run dev        # servidor de desarrollo (http://localhost:3000; usa -p 3360 si quieres ese puerto)
npm run build      # genera el sitio estático en out/
npm run lint       # oxlint
npm run typecheck  # tsc --noEmit
```

## Qué tiene la página de Inicio

Todo vive en `app/page.tsx`, en este orden:

1. **Encabezado fijo** (`components/site-header.tsx`): logo, navegación por anclas (Especialidades, Equipo, Pide tu cita, Redes, Cómo llegar), botón de WhatsApp y menú móvil que se cierra con Escape.
2. **Directorio de especialidades** (`components/directory.tsx`): "¿Qué necesita tu mascota?". Seis áreas (Oncología, Neurología, Cardiología, Neumología, Odontología, Cirugías), cada una con su veterinario al frente, una explicación en palabras del tutor y accesos directos a WhatsApp o al formulario.
3. **Equipo**: los cinco veterinarios con foto; Oncología y Neurología destacadas como áreas principales.
4. **Pide tu cita**: cuatro pasos (el cuarto, el portal de pacientes, marcado "Próximamente") y el formulario (`components/appointment-form.tsx`).
5. **Síguenos en redes** (`components/social-feed.tsx`): botones a Facebook, Instagram y TikTok, plugin de la página de Facebook y los últimos 6 reels de Instagram incrustados. Usa el estilo arena/café reservado para contenido educativo.
6. **Cómo llegar**: dirección, Código Plus, botones de Google Maps y Waze, teléfono, horario con estado "Abierto/Cerrado ahora" en hora de El Salvador (`components/clinic-hours.tsx`) y mapa incrustado.
7. **Pie / Contacto**: logo, dirección, horario, teléfono, WhatsApp, "Pedir cita" y Facebook.

La especialidad elegida en el directorio se comparte con el formulario mediante `components/specialty-context.tsx`.

### Cómo funciona la cita

No hay sistema de reservas todavía. El formulario valida los datos (nombre, teléfono de al menos 8 dígitos, nombre de la mascota, perro/gato, motivo opcional), arma un mensaje y abre WhatsApp hacia la clínica con todo ya redactado. La clínica confirma día y hora.

## Panel de administración (`/admin`) y cuentas de dueños

### Roles (grupos de Cognito)

| Rol | Quién | Qué puede hacer | Dónde entra |
|---|---|---|---|
| `superadmin` | Personal de la clínica | Crear, editar, buscar y eliminar todas las fichas; invitar dueños | `/admin` |
| `cliente` | Dueños de mascotas | Ver **solo** las fichas asociadas a su cuenta, sin editar | `/mi-mascota` |

La API valida el rol en cada petición: un cliente recibe 403 en cualquier ruta del panel. Las cuentas `superadmin` se crean con `npm run admin:create-user` (en `infra/`); las de `cliente` solo nacen de una invitación.

### Ficha de mascota

- *Propietario:* DUI (se valida el dígito verificador), correo, teléfono y dirección.
- *Mascota:* nombre, especie (canino, felino o ave), raza, fecha de nacimiento (dd/mm/aaaa, escrita o con calendario; se muestra la edad calculada), si está castrado/esterilizada, quién lo refirió (opcional) y foto (opcional).
- Cada ficha guarda quién la modificó por última vez y cuándo. Las reglas de validación viven en `lib/pet-schema.ts` y las usan tanto el panel como la API.
- **Fotos:** el navegador las reduce a 1600 px (JPEG) y las sube directo a un bucket S3 privado con un permiso firmado; se ven con URLs firmadas de 1 hora. Al quitar o cambiar la foto, o borrar la ficha, se borra el archivo.

### Citas y medicinas

Al tocar el nombre de una mascota en el panel se abre su ficha completa, con dos secciones:

- **Citas:** fecha (dd/mm/aaaa, escrita o con calendario), hora, motivo (opcional) e indicaciones para el dueño (opcional, p. ej. «No debe comer antes del examen»). Se muestran primero las próximas; las pasadas quedan en «Citas anteriores». La lista del panel muestra la próxima cita de cada mascota. Las horas son de El Salvador.
- **Medicinas:** nombre, indicaciones (dosis, frecuencia, duración; opcional) y foto de referencia (opcional, se sube igual que la foto de la mascota).

El dueño ve en «Mi mascota» sus próximas citas con las indicaciones y sus medicinas con la foto, en solo lectura. Citas y medicinas se guardan dentro de la ficha (`citas`, `medicinas`), cada una con su id.

### Invitar al dueño

1. En el panel, cada ficha sin dueño registrado tiene **Invitar al dueño**. Genera un enlace `/registro/?t=…` de un solo uso que vence en 7 días (una invitación nueva anula la anterior) y ofrece copiarlo o enviarlo por WhatsApp o correo.
2. El dueño abre el enlace, ve el correo que registró la clínica y elige su contraseña. Se crea su cuenta con rol `cliente` y la mascota queda asociada a ella.
3. Si ese correo ya tenía cuenta (otra mascota), solo confirma y la ficha se agrega a su cuenta.
4. El panel muestra el estado: *Invitado · vence dd/mm/aaaa* o *Dueño registrado*.

### Asociar a una cuenta existente

Si el dueño ya tiene cuenta (por ejemplo, registró antes otra mascota), en la ficha está **Asociar a cuenta**: abre un buscador de cuentas `cliente` por correo, con la que coincide con el correo de la ficha primero y cuántas mascotas tiene cada una. Al asociar, la invitación pendiente se anula. Una ficha asociada muestra *Dueño registrado · correo de la cuenta* y tiene **Desvincular** (la cuenta sigue existiendo, solo deja de ver esa ficha).

La invitación queda ligada al correo de la ficha: si se cambia el correo antes de que el dueño se registre, el enlace deja de servir y hay que invitar de nuevo. El enlace usa el dominio desde el que se generó (en local apunta a `localhost`).

**Código:** `app/admin`, `app/registro`, `app/mi-mascota`, `components/admin/*`, `lib/admin-api.ts` (cliente de la API), `lib/pet-schema.ts` y `lib/admin-config.ts` (identificadores generados por el deploy).

### Backend (`infra/`)

Proyecto AWS CDK aparte (stack **`PetCare360-Admin`**, us-east-1):

| Recurso | Nombre | Detalle |
|---|---|---|
| Cognito User Pool | `petcare360-admin` (`us-east-1_hLlhR2hkc`) | Ingreso por correo, sin auto-registro, contraseña ≥ 10 caracteres |
| App client | `petcare360-admin-web` | Público (sin secreto), flujo SRP |
| API HTTP | `petcare360-admin` | `https://wigfvs4470.execute-api.us-east-1.amazonaws.com`, autorizador JWT de Cognito, CORS solo para el dominio y localhost:3000/3001/3360 |
| Lambda | `petcare360-pets-api` | Node 22 ARM, valida y guarda las fichas (`infra/lambda/pets.ts`) |
| S3 | `petcare360-fotos-861418247819` | Fotos de mascotas, privado, cifrado, CORS solo para los orígenes del panel |
| DynamoDB | `petcare360-invitaciones` | Invitaciones pendientes; la clave es el hash del token y vencen solas (TTL) |
| DynamoDB | `petcare360-pets` | On-demand, recuperación a un punto en el tiempo y protección contra borrado |

Rutas:
- Solo `superadmin`: `GET/POST /pets`, `GET/PUT/DELETE /pets/{id}`, `POST /pets/foto` (permiso de subida), `POST /pets/{id}/invitacion`, `PUT/DELETE /pets/{id}/propietario` (asociar o desvincular cuenta), `POST /pets/{id}/citas`, `PUT/DELETE /pets/{id}/citas/{itemId}`, lo mismo para `medicinas`, y `GET /clientes` (cuentas de dueños).
- Cualquier sesión: `GET /mis-mascotas` (fichas asociadas al usuario, vía el índice `byOwner`).
- Públicas (el token del enlace es la credencial): `GET/POST /invitaciones/{token}`.

El User Pool, la tabla y el bucket tienen `RETAIN`: si se borra el stack, los usuarios y las fichas se conservan.

```bash
cd infra
npm install
npm run diff                                     # ver cambios antes de desplegar
npm run deploy                                   # despliega y regenera lib/admin-config.ts
npm run admin:create-user -- persona@correo.com  # cuenta superadmin (le llega un correo con contraseña temporal)
```

El deploy del backend es manual desde `infra/` (Amplify solo construye el sitio). Si cambian las salidas del stack, haz commit de `lib/admin-config.ts` para que el sitio publicado las use.

## Datos de la clínica

Todo lo que se muestra sale de **`lib/clinic.ts`**; es el único archivo que hay que tocar para cambiar contenido:

- `vets` y `specialties`: equipo, fotos, áreas y el texto "con qué ayuda" de cada especialidad.
- `contact`: WhatsApp/teléfono +503 6461 7582, dirección 1a Calle Poniente 4654-A, San Salvador.
- `schedule`: lun–vie 9:00–17:00, sáb 8:00–12:00, domingo cerrado.
- `social`: facebook.com/petcare360sv, instagram.com/petcare360sv, tiktok.com/@petcare360sv.
- `instagramReels`: códigos de los reels incrustados (para agregar uno, ponlo al inicio de la lista).
- `location`: coordenadas y enlaces de Google Maps / Waze.

Un campo en `null` oculta lo que depende de él. No agregues datos sin confirmarlos con la clínica.

## Recursos en `public/`

| Archivo | Uso |
|---|---|
| `brand/logo-petcare360.png` | Logo usado en el encabezado y el pie |
| `equipo/*.webp` | Retratos del equipo, **provisionales**: recortes de las publicaciones de redes (cada `.json` indica su origen) |
| `logo.jpg`, `equipo veterinario*.jpg`, `Portada para Facebook…png`, `IMG_0210/0211.MP4` | Material de referencia de marca; no se usan en la página |

Nota: con la exportación estática, todo `public/` se publica, incluido el material de referencia.

## Documentación del proyecto

- `PRODUCT.md`: usuarios, propósito, principios, datos confirmados y lo que no se debe inventar.
- `PETCARE360_DESIGN_RULES.md`: guía de marca (su paleta manda sobre la del logo).
- `DESIGN.md`: sistema de diseño tal como está construido (colores, tipografía, componentes).
- `AGENTS.md` / `CLAUDE.md`: instrucciones para agentes de código.

## Pendiente

- Fotos originales del equipo, de las instalaciones y de pacientes (las actuales son recortes provisionales).
- Formación y credenciales de cada veterinario.
- Validar con cada especialista los textos de las especialidades.
- Ampliar la ficha (nombre del propietario, historial, citas) y decidir qué hacer con propietarios sin DUI (extranjeros, menores).
- Correos de Cognito: hoy salen del remitente por defecto de AWS (límite bajo de envíos); pasar a SES con un remitente de la clínica.
- Decidir el sistema de reservas (solicitud vs. agenda real, confirmaciones automáticas).
- Portal de pacientes (por ahora solo anunciado como "Próximamente").
- Logo en SVG o PNG transparente para fondos oscuros.
- Dominio propio de la clínica y analítica.
- Páginas separadas (Especialidades, Sobre nosotros, Contacto) si se necesitan más allá de Inicio.
