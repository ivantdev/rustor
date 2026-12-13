# Propuesta al profesor y entrega

## Fuente académica

Se revisó completo `18_ProyectoFinal.pdf`, tres páginas, en el espacio de la asignatura. El archivo original está fuera de este repositorio. La visualización educativa aparece entre los ejemplos recomendados, junto con Python Tutor como referente.

El documento recomienda ANTLR y Visitor/Listener y enumera un archivo `.g4` entre los entregables. Rustor incorpora ANTLR al procesamiento del núcleo en el navegador. El PDF también pide visto bueno del profesor antes de empezar el desarrollo. Este repositorio documenta el proyecto y su material de entrega, pero no acredita envío o aprobación de la propuesta.

## Proyecto

**Rustor: visualización de propiedad, préstamos y memoria en Rust.**

Asignatura Lenguajes de programación, Universidad Nacional de Colombia. Profesor Felipe Restrepo.

- Nelson Ivan Castellanos Betancourt — necastellanosb@unal.edu.co
- Juan Camilo Rosero Santisteban — juroseros@unal.edu.co
- David Sebastian Hurtado Sanchez — dhurtados@unal.edu.co

Construimos Rustor para estudiar cómo cambian los valores y las referencias al ejecutar código Rust. Un editor y las vistas de Memoria y Lifetimes permiten recorrer los estados guardados del programa. El núcleo utiliza ANTLR, un Visitor y un intérprete AST propio. El backend valida la fuente con syn/rustc y utiliza MIR/Miri con un observador adaptado de Aquascope para casos ampliados. Los contratos de traza conectan el procesamiento con la representación en el navegador.

El alcance cubre un subconjunto de Rust y los escenarios verificados. No promete compatibilidad completa con el lenguaje, regiones NLL exactas ni exploración exhaustiva de concurrencia. Python Tutor es una inspiración visual; el código reutilizado de las gramáticas y el runtime tiene sus créditos y licencias documentados.

## Material de entrega

| Exigencia | Ubicación |
| --- | --- |
| ZIP con nombre de proyecto y usuarios | `Rustor_necastellanosb_juroseros_dhurtados.zip`, preparado fuera del repositorio |
| Gramática `.g4` | `packages/language-web/grammar/RustLexer.g4` y `RustParser.g4`, con bases y procedencia |
| Código fuente | `apps/`, `crates/`, `packages/` y `tools/mir-runtime/` |
| Ejemplos de entrada y salida | `examples/` y ejemplos del editor |
| Manual breve | [README.txt](../../README.txt), compilación, arranque y uso |
| Presentación breve | [Presentación del equipo en PDF](<../../Presentación RUSTOR.pdf>) |
| Capturas | [Memoria](../imagenes/memoria.png) y [Lifetimes](../imagenes/lifetimes.png) |

El [README.md](../../README.md) presenta el proyecto con imágenes y enlaces. El manual de texto plano explica cómo compilar y arrancar el contenedor único, preparar stdin y recorrer los pasos.

## Exposición y demostración

La presentación recibida del equipo se incluye en la raíz como `Presentación RUSTOR.pdf`. La exposición y la demostración deben respetar los máximos del PDF de lineamientos: cinco minutos de exposición y tres de demostración.

Para la demostración, utilizar los ejemplos del editor o de `examples/`. Si se usan capturas o trazas exportadas, identificarlas como ejecución guardada.

Ensayar el reparto entre los integrantes y dejar Docker construido antes de sustentar. La duración prevista requiere un ensayo del equipo. Las pruebas técnicas no sustituyen una evaluación de aprendizaje con estudiantes.
