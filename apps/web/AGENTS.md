# Reglas del frontend

- Usar `@/` para módulos de `src/`. Solo se permiten rutas relativas a archivos hermanos (`./Archivo`, incluido CSS Module); no usar `../` ni `./carpeta/Archivo`. Se aplica también a imports dinámicos y reexports.
- Ordenar imports con Oxfmt: built-ins de Node, dependencias externas, módulos internos `@/`, hermanos y estilos. Separar grupos con una línea; ordenar miembros con Oxlint. No reordenar imports con efectos secundarios de CSS de forma que cambie la cascada.
- Usar Oxlint y Oxfmt mediante `pnpm lint`, `pnpm format` y `pnpm format:check`. No añadir configuraciones ni scripts de Prettier.
- Mantener hooks por funcionalidad en `features/<feature>/hooks/`; los hooks compartidos entre funcionalidades van en `hooks/`. Extraer coordinación reutilizable o compleja, sin crear hooks que solo envuelvan una función ni duplicar estado derivado.
- El diseño vigente es [Stitch](https://stitch.google.com/projects/7711864154880023892). Consultar su HTML por MCP y la documentación visual antes de modificar composición. Conservar Stack/Heap separados, flechas dirigidas, campos de memoria, código con colores/rangos y pestañas del inspector/salidas.
- Explicar los conceptos en español sin reemplazar nombres Rust como `ptr`, `len` o `cap`. No inventar capacidad, direcciones físicas, ABI, tamaños ni trazas. Un campo no registrado debe identificarse como tal.
- Verificar teclado, foco, móvil y comparación visual; preservar la navegación inmutable y las restricciones de S06.
