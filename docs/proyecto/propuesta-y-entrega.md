# Propuesta al profesor y entrega

## Fuente académica

Se revisó completo `18_ProyectoFinal.pdf`, tres páginas, en el espacio de la asignatura. El archivo original está fuera de este repositorio. La propuesta de visualización educativa aparece entre los ejemplos recomendados.

El documento presenta ANTLR/Visitor/Listener como recomendaciones, pero enumera un archivo `.g4` entre los entregables. Por ello se adopta ANTLR como parte real del procesamiento. También pide visto bueno del profesor antes de empezar el desarrollo. La documentación prepara esa propuesta; no acredita que se haya enviado ni aprobado.

## Propuesta lista para completar

**Título provisional:** Rustor: visualización didáctica de propiedad, préstamos y memoria en Rust.

**Integrantes:** pendiente sustituir roles A/B/C por nombres y usuarios académicos reales.

**Descripción general:** Se propone desarrollar una aplicación web educativa que procese programas de un subconjunto explícito de Rust mediante una gramática de ANTLR v4 y el patrón Visitor. El navegador proporcionará un editor con análisis local y una representación navegable de ámbitos, variables, recursos y referencias. Un backend validará el código con el compilador de Rust y generará, mediante un motor didáctico propio, una secuencia de estados para explicar propiedad, movimientos, copias, clonación, préstamos y liberación de recursos. Los estados completos se conservarán en el navegador para avanzar y retroceder sin volver a ejecutar el programa. Se incluirán diagnósticos reales, ejemplos modificables, identificación explícita de construcciones no soportadas y validación mediante casos de referencia.

El aporte es el procesamiento y la representación educativa propios. El alcance no promete implementar Rust completo ni extraer una captura de memoria de cualquier binario.

## Lista de entrega

| Exigencia | Material previsto | Responsable de consolidar |
| --- | --- | --- |
| Archivo comprimido con nombre del proyecto y usuarios separados por `_` | `Rustor_usuarioA_usuarioB_usuarioC.zip`, sustituyendo marcadores | C |
| Gramática `.g4` | Lexer/parser, bases, licencia y receta de generación | A |
| Código fuente de la aplicación | Web, API, motor, contratos y runner | Todos |
| Ejemplos de entrada y salida | Archivos `.rs`, trazas JSON y diagnósticos esperados | A+B |
| `README.txt` | Instalación, versiones, configuración, compilación, uso, límites y reproducción local | Todos; consolida A |
| Presentación breve | Motivación, antecedentes, objetivo, solución, tecnología, validación, conclusiones y referencias | Todos; consolida C |

El README.md actual es índice de diseño. El README.txt de entrega debe escribirse cuando existan comandos verificados; no inventar instrucciones ejecutables antes.

## Guion de presentación: máximo cinco minutos

| Tiempo | Contenido | Rol |
| --- | --- | --- |
| 0:00–0:45 | Problema, motivación y objetivo | C |
| 0:45–1:30 | Antecedentes: Python Tutor, Aquascope y RustViz; aporte propio | A |
| 1:30–2:30 | Propuesta, ANTLR, AST, compiler y motor | A+B |
| 2:30–3:30 | Snapshots, memoria simbólica y navegador | B+C |
| 3:30–4:30 | Pruebas, resultados y límites | B |
| 4:30–5:00 | Conclusiones, trabajos futuros y referencias | C |

## Demo: máximo tres minutos

1. Abrir un ejemplo breve de move y recorrer sus estados.
2. Volver atrás y mostrar que se conserva el mismo recurso e historial.
3. Mostrar una variante inválida con diagnóstico de rustc.
4. Mostrar préstamo válido y distinguir último uso de liberación.

El ensayo comprueba duración y funcionamiento desde un equipo limpio. Llevar trazas JSON y una grabación breve como respaldo, identificadas como evidencia guardada si se usan; no presentarlas como una compilación en vivo.
