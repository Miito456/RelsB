# Rels B — Daniel Heredia Vidal | Experiencia Web Interactiva

Sitio web editorial e interactivo dedicado a la trayectoria, biografía, discografía completa, colaboradores y conciertos históricos de **Daniel Heredia Vidal (Rels B / Skinny Flakk)**, desde Palma de Mallorca (1993) hasta su gira mundial y lanzamientos de 2026 (*love love FLAKK* y *fill de la mar*).

## Stack Tecnológico
- **React 19 + TypeScript + Vite 6**
- **Tailwind CSS v4** con sistema de tokens en CSS (`src/styles/tokens.css`)
- **Framer Motion** para transiciones compartidas (`layoutId`), parallax al scroll y animaciones reactivas
- **GSAP ScrollTrigger + Lenis** para navegación fluida con inercia
- **Web Audio API + HTML5 Canvas** para sintetizar atmósferas armónicas por era discográfica con visualizador de frecuencias en tiempo real
- **Lucide React** para iconografía

## Funcionalidades Principales
- **Selector bilingüe (ES / EN)** y barra de progreso reactiva al desplazamiento
- **Hero cinematográfico** con parallax y cinta tipográfica continua (*marquee*)
- **Orígenes en Mallorca y ADN Sonoro** con selector de citas verificadas y vista previa armónica por género
- **Línea de tiempo narrativa (2014–2026)** con sincronización visual al hacer scroll
- **Archivo discográfico completo (14 lanzamientos)** con disco de vinilo giratorio, visualizador en vivo y enlaces a Spotify y YouTube
- **Círculo creativo e Himnos esenciales** filtrable por producción y colaboraciones vocales
- **Noches históricas en directo** filtrables por región (*España*, *México*, *Latinoamérica*, *Internacional*)

## Instalación y Uso Local

```bash
npm install
npm run dev
```

Para generar la compilación de producción:

```bash
npm run build
npm run preview
```
