---
name: "Rustor — Spatial Memory & Lifetime Workbench"
description: "Sistema de diseño técnico en modo oscuro grafito con Material 3 Expressive para la interfaz exterior y una escena espacial continua para memoria, ownership, préstamos y lifetimes en Rust."
---

## Overview

Rustor es una herramienta educativa de precisión para visualizar la ejecución, memoria, ownership, préstamos y lifetimes de Rust como un editor espacial profesional. Combina controles expresivos de **Material 3 Expressive** en la interfaz periférica (barras, botones, pestañas, menús e inspector) con una escena técnica continua en el canvas central donde los ámbitos, bindings, descriptores de `Vec<T>`, asignaciones en el heap y relaciones de préstamo se dibujan con geometría nítida y estable.

La personalidad visual es técnica, serena y rigurosa: prioriza la legibilidad de direcciones simbólicas, código Rust y jerarquías espaciales sin ruido decorativo. Se elimina por completo cualquier tono naranja, óxido, rojizo o terracota; en su lugar, el azul frío (`#91B9FF`) lidera las acciones principales y la selección, acompañado por acentos semánticos en turquesa (`#5EEAD4`) para préstamos compartidos y asignaciones vivas, y lavanda (`#C4B5FD`) para préstamos mutables, lifetimes y transiciones de propiedad.

## Colors

La paleta parte de un fondo grafito profundo (`#101216`) y superficies de paneles (`#181B21`) separadas por divisiones sutiles (`#2B3039`), con texto principal `#E7EAF0` y secundario `#A9B2C0`. Ningún estado depende únicamente del color: cada rol semántico se acompaña de etiquetas textuales, trazos diferenciados (sólido, discontinuo, doble) e iconos.

```yaml
colors:
  primary: "#91B9FF"
  on-primary: "#0A1E3D"
  primary-container: "#1B355C"
  on-primary-container: "#D6E3FF"
  secondary: "#A9B2C0"
  on-secondary: "#181B21"
  secondary-container: "#232832"
  on-secondary-container: "#D3DAE6"
  turquoise: "#5EEAD4"
  on-turquoise: "#0B2925"
  turquoise-container: "#133834"
  on-turquoise-container: "#A7F3D0"
  lavender: "#C4B5FD"
  on-lavender: "#231942"
  lavender-container: "#2D234A"
  on-lavender-container: "#E0D7FF"
  error: "#F4A6B8"
  on-error: "#3E101D"
  error-container: "#4A1C29"
  on-error-container: "#FFD9E2"
  background: "#101216"
  on-background: "#E7EAF0"
  surface: "#101216"
  surface-container-lowest: "#0C0E12"
  surface-container-low: "#14171D"
  surface-container: "#181B21"
  surface-container-high: "#20242C"
  surface-container-highest: "#272C36"
  on-surface: "#E7EAF0"
  on-surface-variant: "#A9B2C0"
  outline: "#5D6675"
  outline-variant: "#2B3039"
```

## Typography

Se utiliza una tríada tipográfica técnica: **Schibsted Grotesk** para títulos, marca y encabezados de paneles; **Reddit Sans** para controles, etiquetas de navegación e inspector; y **Spline Sans Mono** para código Rust, direcciones simbólicas, índices, longitudes, capacidades y anotaciones de lifetimes (`'a`). Todos los valores numéricos y métricas de memoria emplean `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Schibsted Grotesk"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Schibsted Grotesk"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Schibsted Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Schibsted Grotesk"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  title-sm:
    fontFamily: "Schibsted Grotesk"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  body-md:
    fontFamily: "Reddit Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Reddit Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 17px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Reddit Sans"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Reddit Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
  code-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0px
  code-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

La ventana de referencia es de `1440 × 900` (adaptable a portátil desde `1280px`), con un shell de aplicación a pantalla completa sin scroll externo: barra superior compacta (`48px`), editor Rust redimensionable a la izquierda, canvas espacial dominante en el centro, inspector navegable redimensionable y plegable a la derecha, panel inferior desplegable de consola/diagnósticos y barra inferior persistente de reproducción de pasos (`48px`). La escala de espaciado sigue múltiplos estrictos de `4px`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

La jerarquía visual se construye mediante capas tonales planas (`surface-container-lowest` para el fondo del canvas espacial, `surface` para la base, `surface-container` para paneles laterales y `surface-container-high` para tarjetas seleccionadas o controles flotantes) combinadas con bordes sutiles de `1px` en `outline-variant` (`#2B3039`). Se evitan sombras pesadas y desenfoques excesivos para mantener la nitidez técnica de las líneas de conexión y la retícula de puntos.

## Shapes

Los controles exteriores de Material 3 Expressive utilizan formas tipo píldora (`full`) para botones principales, chips de estado y selector de vista segmentado, y esquinas amplias (`lg` / `xl`) para barras flotantes y menús. En contraste, los objetos técnicos dentro del canvas de memoria (bindings, descriptores de vector, celdas de heap y regiones de ámbito) emplean geometría nítida y contenida (`sm` y `DEFAULT`) para reforzar la precisión estructural.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Las transiciones son rápidas y mecánicas: `100ms` para cambios de estado de selección o hover, `180ms` para conmutación de pasos de ejecución en el inspector y `240ms` para apertura o plegado de paneles. Se respeta `prefers-reduced-motion` desactivando desplazamientos animados de cámara y resaltados progresivos cuando el usuario activa la reducción de movimiento.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  step-transition:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Toda la interfaz se redacta en **español** técnico claro, directo y educativo, en modo oración (`sentence case`). Los términos de Rust (`Vec<i32>`, `push`, `pop`, `move`, `clone`, `'a`, `main`) se conservan en su sintaxis original en tipografía monoespaciada. Se evita la jerga promocional y se priorizan verbos de acción concretos en controles (`Analizar`, `Encuadrar selección`, `Localizar en canvas`, `Ver declaración`). En la vista de Lifetimes se aclara explícitamente que la representación es un modelo didáctico de validez y no regiones internas exactas del compilador.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Breadcrumb** → `@components/breadcrumb.html` — `breadcrumb-standard`, `breadcrumb-with-icon`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
