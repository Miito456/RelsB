<div align="center">

<img src="./public/favicon-smiley.png" alt="FLAKKO" width="64" height="64" />

# RELS B — Daniel Heredia Vidal

**Archivo editorial interactivo, gira oficial, tienda Flakk Team y cronología discográfica (2014–2026)**

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-relsb.live-050505?style=for-the-badge)](https://relsb.live)
[![React 19](https://img.shields.io/badge/React-19-050505?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-050505?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite 6](https://img.shields.io/badge/Vite-6-050505?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-050505?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-050505?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)

[Ver en vivo](https://relsb.live) · [Explorar secciones](#-arquitectura-de-secciones) · [Stack técnico](#-stack-y-motion-design) · [Desarrollo local](#-desarrollo-local)

</div>

---

<p align="center">
  <img src="./docs/screenshots/hero-desktop.jpg" alt="Hero — Daniel Heredia Vidal / RELS B con video en directo Full HD 1080p" width="100%" />
</p>

## Acerca del proyecto

Una experiencia web editorial de diseño minimalista **monocromático (`#050505` / `#ffffff`)** donde la fotografía oficial, las portadas de los álbumes, los recortes de mercancía y los loops de concierto permanecen **a todo color**.

El sitio combina las funciones clave de una web oficial de gira activa (**Tour 2027** con boleteras autorizadas y **Tienda Oficial Flakk Team** con compra externa) junto con un recorrido documental por la historia, los hitos en estadios y los **14 lanzamientos** de **Daniel Heredia Vidal (Rels B / Skinny Flakk)**, disponible en **Español / Inglés (`ES / EN`)**.

### Dirección de arte y tipografía
- **Paleta estricta B&N**: superficies `#050505` (obsidiana) y `#ffffff` (papel editorial) alternadas mediante cortes orgánicos tipo burbuja (`clip-path` + filtro SVG *gooey*).
- **Tipografías**: [`Syne`](https://fonts.google.com/specimen/Syne) (display bold), [`Instrument Serif`](https://fonts.google.com/specimen/Instrument+Serif) (editorial itálica) y [`Hanken Grotesk`](https://fonts.google.com/specimen/Hanken+Grotesk) (cuerpo y cifras tabulares).
- **Contraste multimedia**: UI neutra para que la discografía, los videos en vivo y las prendas oficiales sean el único foco cromático.

---

## Recorrido visual

<table>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/tour.jpg" alt="Sección Flakk Tour 2027 con filtros por región y boleteras oficiales" />
      <p align="center"><strong>Flakk Tour 2027</strong> — 30 fechas filtrables por región con enlaces directos a boleteras oficiales.</p>
    </td>
    <td width="50%">
      <img src="./docs/screenshots/shop.jpg" alt="Tienda Oficial Flakk Team con recortes transparentes de vinilos y ropa" />
      <p align="center"><strong>Tienda Oficial Flakk Team</strong> — Vinilos y camisetas oficiales con redirección directa a compra.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/achievements.jpg" alt="Grandes Hazañas con contadores animados al scroll sobre video en directo" />
      <p align="center"><strong>Grandes Hazañas</strong> — Contadores sincronizados al scroll sobre doble video de concierto a color.</p>
    </td>
    <td width="50%">
      <img src="./docs/screenshots/discography.jpg" alt="Cronología discográfica 3D interactiva — LA ISLA LP (2020)" />
      <p align="center"><strong>Discografía 3D (2014–2026)</strong> — 14 obras con cross-dissolve, giro 180° al hacer clic y tracklist con audio.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/collaborations.jpg" alt="Colaboraciones con collage flotante de 21 videos en parallax" />
      <p align="center"><strong>Colaboraciones e Himnos</strong> — Collage flotante de 21 videos en parallax y spotlight expandible al reproducir.</p>
    </td>
    <td width="50%">
      <img src="./docs/screenshots/footer.jpg" alt="Footer editorial con fotografía gracias x venir os amo y wordmark RELS B" />
      <p align="center"><strong>Cierre editorial</strong> — Fotografía en directo <em>"gracias x venir / os amo &lt;3"</em> y wordmark monumental.</p>
    </td>
  </tr>
</table>

<details>
  <summary><strong>Vista móvil (responsive 390×844)</strong></summary>
  <br />
  <p align="center">
    <img src="./docs/screenshots/hero-mobile.jpg" alt="Vista móvil del Hero de RELS B" width="280" />
  </p>
</details>

---

## Arquitectura de secciones

| # | Sección | Tema | Qué incluye |
| :-: | :--- | :---: | :--- |
| 01 | **Inicio** | `#050505` | Video en vivo Full HD `1920×1080` (`+faststart`), encabezado oculto hasta hacer scroll y disolución cinematográfica. |
| 02 | **Tour 2027** | `#ffffff` | 30 fechas reales de [`flakkteam.com/tour`](https://flakkteam.com/tour/), filtros (`Todos`, `México`, `España`, `Latinoamérica`), estado `Sold Out` / `Próximamente` / `Festival` y links a boleteras oficiales. |
| 03 | **Tienda Flakk Team** | `#050505` | 7 artículos oficiales (`Vinilos` y `Ropa`) en `.webp` con transparencia sobre luz radial, enlaces a **Global / ES** y **México** (cuando aplica). |
| 04 | **Biografía** | `#ffffff` | Retrato editorial a escala completa que se contrae y ancla al avanzar el scroll, abriendo paso al relato de Daniel Heredia. |
| 05 | **Hazañas** | `#050505` | Doble video de gira en *sticky backdrop* y 6 hitos con contadores animados (`0 → 65.000`, `6 noches`, `+60.000`, `#1 Global`, `>80%`, `Son Moix`). |
| 06 | **Discografía** | `#050505` | 14 lanzamientos en orden cronológico (2014–2026) con fundido cruzado, portada 3D giratoria con tracklist verificado, reproducción automática por álbum (incluyendo *Change or Die* desde YouTube), visualizador en `<canvas>` y enlace directo a vinilo oficial. |
| 07 | **Colaboraciones & Himnos** | `#050505` | Índice filtrable (`Todos`, `Producción`, `Voces`) sobre collage de 21 clips en parallax + 6 himnos con panel spotlight expandible (carátula grande, vinilo giratorio, alcance, créditos y barra de progreso). |
| 08 | **Forbes** | `#ffffff` | Portada real de *Forbes España* junto a la cita editorial de cierre. |
| 09 | **Footer** | `#050505` | Fotografía de cierre *"gracias x venir / os amo &lt;3"*, enlaces a redes oficiales y tipografía interactiva `RELS B`. |

---

## Stack y motion design

| Capa | Tecnología | Uso en el proyecto |
| :--- | :--- | :--- |
| **Framework** | React 19 + TypeScript 5.7 | Componentes tipados, `StrictMode` seguro y `MotionConfig` global. |
| **Bundler / Estilos** | Vite 6 + Tailwind CSS v4 | Code splitting por vendor (`react`, `motion`, `icons`) y tokens CSS en `src/styles/tokens.css`. |
| **Coreografía** | Framer Motion 12 + GSAP 3.12 + Lenis 1.2 | Scroll con inercia, `ScrollTrigger`, transiciones orgánicas `SectionBubbleReveal`, tipografía enmascarada y micro-interacciones (`layoutId`, `.row-invert-sweep`, `.arrow-shoot`). |
| **Multimedia** | `ScrollAwareLoopVideo` + `IntersectionObserver` | Reproducción silenciosa automática (`autoPlay muted loop playsInline`), pausa fuera de viewport y decodificación reducida en móvil. |
| **Audio** | Audio API (`HTMLAudioElement` + visualizador) | Previews oficiales de Apple Music + 7 previews de *Change or Die* (`public/audio/`) y control flotante (`FloatingDock`). |
| **Deploy / CDN** | Cloudflare Workers Static Assets | `wrangler.jsonc` + `public/_headers` (`immutable` 1 año para videos, audios e imágenes; revalidación inmediata para `index.html`). |

---

## Estructura del proyecto

```text
RelsB/
├── docs/screenshots/          # Capturas optimizadas del README
├── public/
│   ├── _headers               # Reglas de caché CDN y cabeceras de seguridad
│   ├── audio/                 # Previews de Change or Die (2014)
│   ├── images/
│   │   ├── albums/            # Portadas de los 14 discos y sencillos
│   │   ├── shop/              # Recortes transparentes oficiales (.webp)
│   │   └── user/              # Fotografía editorial, Forbes y cierre
│   ├── videos/                # Loops Full HD (hero, hazañas y collage de colaboraciones)
│   └── favicon-smiley.png     # Favicon transparente FLAKKO
├── src/
│   ├── components/            # Secciones, Navbar, FloatingDock y primitivas de motion
│   ├── data/                  # Discografía, tracklists, tour 2027, tienda y copy ES/EN
│   ├── styles/tokens.css      # Design tokens monocromáticos B&N
│   ├── utils/audioPlayer.ts   # Control de audio y niveles para el visualizador
│   └── App.tsx                # Composición de actos, Lenis y sincronización del header
├── wrangler.jsonc             # Configuración de despliegue en Cloudflare Workers
└── vite.config.ts             # Chunks manuales y configuración de Vite 6
```

---

## Desarrollo local

```bash
# 1. Clonar el repositorio
git clone https://github.com/Miito456/RelsB.git
cd RelsB

# 2. Instalar dependencias
npm install

# 3. Levantar servidor local (http://localhost:5173)
npm run dev

# 4. Compilar para producción y previsualizar
npm run build
npm run preview
```

### Despliegue en Cloudflare
El repositorio incluye [wrangler.jsonc](./wrangler.jsonc) y [public/_headers](./public/_headers) listos para despliegue automático desde `main`:
- **Build command**: `npm run build`
- **Deploy command**: `npx wrangler deploy`
- **Directorio estático**: `./dist`

---

## Aviso y créditos

Proyecto web de tributo editorial y portafolio interactivo **sin fines de lucro** dedicado a la música y trayectoria de **Daniel Heredia Vidal (Rels B / Skinny Flakk)**.

- Los enlaces de boletos y mercancía redirigen exclusivamente a boleteras autorizadas, tiendas oficiales y [`flakkteam.com`](https://flakkteam.com/).
- Todos los derechos sobre nombres, fotografías, portadas, fragmentos de audio y videos pertenecen a sus respectivos autores y sellos.
