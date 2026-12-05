# Modern Web Guidance en Rustor

Skill local para orientar a los agentes sobre HTML, CSS, JavaScript del navegador, accesibilidad, rendimiento y compatibilidad. Su definición está en [SKILL.md](SKILL.md).

## Procedencia

- Repositorio: [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance).
- Revisión importada: [`9eb7c2884b645e85d6da1731fcaa96f5146f01a6`](https://github.com/GoogleChrome/modern-web-guidance/tree/9eb7c2884b645e85d6da1731fcaa96f5146f01a6).
- Archivo de origen: [`skills/modern-web-guidance/SKILL.md`](https://github.com/GoogleChrome/modern-web-guidance/blob/9eb7c2884b645e85d6da1731fcaa96f5146f01a6/skills/modern-web-guidance/SKILL.md).
- Fecha de incorporación: 5 de diciembre de 2026.
- Licencia: [Apache-2.0](LICENSE), copiada de la misma revisión.
- CLI fijada: `modern-web-guidance@1.0.3`; requiere Node.js `>=22.0.0`.
- SHA-256 del SKILL.md original: `5c22f24b1d786f49f335606f7fcaa8dbb1fad73b15cc8f919e050601709ad1f9`.
- SHA-256 de la adaptación local: `39d328c036106325c8f7e57578b6e35b7058f91e9637112550c4082b2e3c02db`.

## Adaptación local

Se conserva la definición de upstream y se cambian sus comandos de `modern-web-guidance@latest` a `modern-web-guidance@1.0.3`. El propio SKILL.md incluye el aviso de modificación. Las actualizaciones son deliberadas: revisar una nueva revisión, actualizar esta procedencia y verificar la versión de CLI antes de sustituir archivos.

Se incluyen la definición, esta nota y la licencia. Las guías se consultan bajo demanda con la CLI; no se copian las 214 guías del snapshot ni se instala un paquete npm en la aplicación. La consulta requiere acceso de red la primera vez y puede usar la caché posteriormente. Node.js se utiliza como herramienta de desarrollo y no añade un runtime al backend Rust.

## Uso

Los agentes con descubrimiento de `.agents/skills` pueden cargarla desde el repositorio. [AGENTS.md](../../../AGENTS.md) indica cuándo utilizarla para clientes que leen las instrucciones del proyecto. La disponibilidad automática depende del agente; en Codex se espera que esté disponible a partir del siguiente turno.

Leer SKILL.md antes de usarla. Ejemplos de consultas acotadas:

```sh
npx -y modern-web-guidance@1.0.3 search "responsive panel layout" --skill-version 2026_11_26-0b45137d
npx -y modern-web-guidance@1.0.3 search "keyboard focus management" --skill-version 2026_11_26-0b45137d
```

Recuperar los IDs que devuelva la búsqueda mediante `retrieve`; no inventar IDs. Respetar los permisos y la configuración de red del entorno. No se han ejecutado estos comandos como parte de la incorporación.

## Revisión de la incorporación

Resultado: **PASS** para la definición local y la licencia inspeccionadas. La definición dirige consultas de buenas prácticas y no incorpora hooks, scripts locales ejecutables ni envío del código del proyecto. Se fijó la versión del comando externo. La revisión no audita el paquete npm, sus dependencias ni las guías recuperadas en consultas futuras; tampoco demuestra todavía su funcionamiento en este proyecto.
