# PetCare 360 — Reglas base de diseño web

> **Documento de referencia para diseño y desarrollo (Codex, Claude y equipo de diseño).**
> Versión 1.0 · 08/12/2026 · Estado: guía visual inicial, no manual de marca oficial.

## 1. Identidad y objetivo

**Marca:** PetCare 360 Veterinaria.

El sitio web debe comunicar **confianza médica, cercanía, cariño por los animales y atención especializada**. Su aspecto debe ser moderno, limpio, luminoso y fácil de usar, sin sentirse infantil ni excesivamente corporativo.

### Referencias analizadas

- **Portada de Facebook:** referencia **principal** de la marca: logotipo PetCare 360 Veterinaria, naranja, turquesa, fondos claros, fotografías de perros y gatos, formas curvas, huellas y tarjetas redondeadas.
- **IMG_0210.MP4** y **IMG_0211.MP4:** referencias **secundarias** de contenido educativo: tonos beige/café, composición editorial, títulos destacados, fotografías cálidas y consejos breves para mascotas.
- **Criterio de unificación:** para navegación, componentes y páginas usar la identidad de la portada; reservar la estética beige/café como variación para artículos, consejos, campañas y recursos educativos. **No sustituir el turquesa/naranja como identidad principal.**

> **Importante:** los colores indicados son aproximaciones obtenidas de las piezas compartidas; no se dispone aquí de archivos maestros de marca ni especificaciones oficiales de color.

## 2. Paleta de colores

| Token | HEX | Rol |
| --- | --- | --- |
| `brand.orange` | `#FF7F1F` | Acentos, detalles, iconos y énfasis visual |
| `brand.teal` | `#009DAA` | Identidad principal, ilustraciones, superficies destacadas |
| `brand.tealDark` | `#07525C` | Títulos, botones principales, enlaces y texto de énfasis |
| `brand.aqua` | `#37CDD7` | Fondos suaves, elementos decorativos y detalles |
| `neutral.warmWhite` | `#FFF7F2` | Fondo base de páginas y secciones |
| `neutral.white` | `#FFFFFF` | Tarjetas, formularios y superficies |
| `neutral.text` | `#263B3F` | Texto de lectura |
| `neutral.muted` | `#607377` | Texto secundario |
| `editorial.sand` | `#F5E8DA` | Fondos opcionales de blog/consejos |
| `editorial.brown` | `#4A2B1D` | Títulos opcionales en piezas educativas |

**Uso recomendado:** predominio de blanco cálido/blanco; turquesa como color principal de marca; naranja como acento moderado (no colorear de naranja todos los componentes). Los tonos café no deben dominar el sitio principal.

### Accesibilidad del color

- Para **texto normal** buscar contraste **WCAG AA ≥ 4.5:1**; para texto grande y elementos gráficos esenciales, **≥ 3:1**.
- **Blanco sobre turquesa `#009DAA` y blanco sobre naranja `#FF7F1F` no alcanzan 4.5:1** para texto normal. No utilizarlos en botones pequeños con letra blanca.
- Usar `#07525C` con texto blanco para botones primarios. Para botones naranjas, usar texto oscuro contrastado y verificar la combinación antes de publicarla.
- No transmitir información solo mediante el color (errores, disponibilidad, estados, etc.).

### Variables CSS iniciales

```css
:root {
  --color-orange: #ff7f1f;
  --color-teal: #009daa;
  --color-teal-dark: #07525c;
  --color-aqua: #37cdd7;
  --color-bg: #fff7f2;
  --color-surface: #ffffff;
  --color-text: #263b3f;
  --color-text-muted: #607377;
  --color-editorial-bg: #f5e8da;
  --color-editorial-text: #4a2b1d;

  --font-heading: "Nunito Sans", "Arial", sans-serif;
  --font-body: "Inter", "Arial", sans-serif;
  --radius-card: 20px;
  --radius-button: 999px;
  --shadow-card: 0 8px 28px rgba(7, 82, 92, 0.09);
  --content-max: 1200px;
}
```

Estas fuentes son **propuestas para web**, no identificación confirmada de las tipografías usadas en las piezas originales.

## 3. Logotipo

La referencia visual muestra **PetCare 360 Veterinaria** con símbolo de mascota estilizada, presencia de naranja y turquesa, y composición de texto junto al icono.

**Reglas:**

1. Utilizar el **logotipo original aprobado** siempre que esté disponible, idealmente en formato `SVG` o `PNG` transparente de alta resolución.
2. Mantener **proporciones, colores, tipografía e iconografía originales**; no redibujar el símbolo a partir de suposiciones ni sustituirlo por uno genérico.
3. Darle espacio suficiente alrededor; como regla provisional, dejar un margen libre equivalente al **20 % de la altura del propio logotipo**.
4. Colocarlo prioritariamente en cabecera y pie de página, sobre fondos claros. En fondos oscuros, utilizar solo una variante oficial diseñada para ese uso.
5. No deformarlo, rotarlo, pixelarlo, modificar sus colores ni aplicar sombras intensas, degradados o animaciones invasivas.
6. En dispositivos pequeños, mostrar el logotipo completo si cabe. Una versión compacta o solo icono requiere un archivo o aprobación específica.

**Pendiente de marca:** obtener el logotipo maestro. La portada es referencia visual, **no un archivo de logo independiente** ni prueba de que exista una variante monocromática.

## 4. Tipografía y jerarquía

- **Títulos y encabezados:** `Nunito Sans`, pesos 700–800; formas amigables y redondeadas, próximas a la sensación de la portada.
- **Párrafos, formularios y navegación:** `Inter`, pesos 400–600; excelente legibilidad.
- **Uso editorial opcional:** en piezas educativas inspiradas en los videos se puede explorar una serif como `Playfair Display` para titulares grandes, **solo como acento**, no para la navegación o interfaces clínicas.

Escala inicial sugerida:

| Elemento | Tamaño web | Tamaño móvil |
| --- | --- | --- |
| H1 | 44–52 px | 32–38 px |
| H2 | 30–38 px | 26–30 px |
| H3 | 22–26 px | 20–22 px |
| Texto regular | 16–18 px | 16 px |
| Texto auxiliar | 14–15 px | 14 px |

- Usar altura de línea de aproximadamente 1.5–1.7 en párrafos.
- Evitar párrafos totalmente en mayúsculas.
- Priorizar mensajes claros y humanos, evitando lenguaje demasiado técnico cuando se habla a tutores de mascotas.

## 5. Estilo de interfaz

- **Formas:** bordes redondeados, especialmente en botones tipo píldora y tarjetas de servicios.
- **Composición:** secciones con mucho espacio en blanco, grillas alineadas y bloques bien separados.
- **Decoración:** curvas fluidas, huellas y acentos naranja/turquesa. Usarlos con moderación; nunca detrás de texto importante.
- **Sombras:** suaves y discretas; evitar relieves y efectos brillantes excesivos.
- **Iconos:** simples, consistentes y preferiblemente de la misma biblioteca o familia visual. Los iconos de corazón, cerebro, pulmón, diente y huella pueden orientar los servicios.
- **Fotografías:** imágenes naturales, nítidas y cálidas de perros y gatos; animales saludables y expresivos, cuidadores y profesionales veterinarios cuando haya recursos autorizados.
- **Movimiento:** transiciones cortas y sutiles (150–250 ms), respetando `prefers-reduced-motion`.

### Componentes mínimos

**Botón primario:** fondo `--color-teal-dark`, texto blanco, radio tipo píldora, área táctil mínima de 44 × 44 px. Usarlo para la acción prioritaria de cada página.

**Botón secundario:** fondo blanco, borde turquesa oscuro y texto turquesa oscuro.

**Tarjeta de especialidad:** superficie blanca, radio de 20 px, icono en naranja o turquesa, título oscuro, descripción breve y enlace visible. La tarjeta puede tener sombra ligera.

**Campos de formulario:** etiquetas siempre visibles, bordes claros, enfoque muy evidente, mensajes de error descriptivos y accesibles.

**Encabezado:** logo a la izquierda, menú legible y un CTA claro a la derecha en escritorio; menú accesible y CTA visible o fácil de encontrar en móvil.

## 6. Estructura sugerida del sitio

1. **Inicio:** presentación humana de PetCare 360, fotografía relevante, propuesta de valor y CTA (por ejemplo, `Solicitar cita` **si ese canal realmente existe**).
2. **Especialidades:** según la portada compartida, destacar **Oncología, Neurología, Cardiología, Neumología, Odontología y Cirugías**.
3. **Sobre nosotros:** equipo, filosofía de atención e instalaciones cuando se disponga de información verificada.
4. **Consejos para mascotas:** contenidos educativos con el tratamiento editorial beige/café inspirado en los videos.
5. **Contacto:** dirección, horarios, teléfono, WhatsApp, mapa y formulario **solo cuando estén confirmados**.

**No inventar** horarios 24/7, certificaciones, disponibilidad de especialistas, precios, cobertura, testimonios, diagnósticos ni promesas de resultados.

## 7. Responsive y usabilidad

- Diseñar primero para móvil; adaptar progresivamente a tablet y escritorio.
- Contenedor principal con ancho máximo de aproximadamente 1200 px y márgenes laterales cómodos.
- Tarjetas en una columna en móvil, dos en tablet y hasta tres en escritorio según espacio.
- Navegación clara, pocas opciones de primer nivel y CTAs inequívocos.
- No colocar textos esenciales dentro de fotografías: el texto importante debe ser HTML accesible.
- Usar `alt` descriptivo en imágenes con significado, labels en formularios y estados de foco visibles para teclado.
- Evitar carruseles automáticos, pop-ups intrusivos y animaciones que dificulten el acceso a información veterinaria.

## 8. Tono de comunicación

**Cálido + claro + profesional.** Hablarle a la persona que cuida a su mascota con empatía y seguridad, sin exageraciones ni dramatización.

**Sí:** «Atención especializada para el bienestar de tu mascota».

**Evitar:** «Garantizamos curar cualquier enfermedad» o afirmaciones clínicas absolutas no verificadas.

## 9. Reglas para Codex / Claude al construir pantallas

1. **Seguir esta guía antes de crear o modificar cualquier componente visual.**
2. Reutilizar los tokens de color y tipografía; **no introducir nuevos colores arbitrarios** para páginas o botones.
3. Mantener una única familia de botones, campos, tarjetas, iconos y estilos de interacción.
4. Favorecer un diseño **limpio y orientado a conseguir una cita o contacto**, en vez de reproducir literalmente la portada como una única imagen.
5. Las especialidades mostradas en la portada son una referencia de catálogo; validar el contenido médico antes de publicar.
6. Reutilizar los recursos visuales originales si se cuenta con permiso; evitar logos de terceros y fotografías genéricas de baja calidad.
7. Comprobar legibilidad, contraste, navegación por teclado y vista móvil antes de considerar terminada una pantalla.
8. Si el diseño solicitado contradice esta guía, **señalar la excepción y pedir una decisión de marca** en vez de cambiar silenciosamente la identidad.

## 10. Lista rápida de validación

- [ ] Logo correcto, con buena resolución y sin deformaciones.
- [ ] Naranja y turquesa usados según jerarquía.
- [ ] Fondos limpios, suficientes espacios y textos legibles.
- [ ] Botones con contraste adecuado y una acción principal clara.
- [ ] Tarjetas de especialidades consistentes.
- [ ] Fotografías de mascotas con estilo cálido y realista.
- [ ] Móvil, tablet y escritorio revisados.
- [ ] Horarios, ubicación, servicios y datos clínicos verificados antes de publicar.

---

**Nota de alcance:** esta guía define un **punto de partida** para el producto web. Los valores finales deberán ajustarse cuando se disponga del manual de marca, logotipo maestro y validación de la clínica.
