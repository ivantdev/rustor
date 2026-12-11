# Runtime MIR de Rustor

Este workspace separado se compila con `nightly-2026-05-01`. El workspace raíz sigue usando Rust estable. Fuentes, licencias y adaptaciones se describen en [UPSTREAM.md](UPSTREAM.md).

El Dockerfile prepara primero rustc-dev/Miri/sysroot (`mir-toolchain`), después el ejecutable (`mir-build`) y lo incorpora al job. Para usar la integración:

```sh
./infra/containers/dev.sh up rust
RUSTOR_VERIFY_GROUP=core python3 infra/containers/verify-extended.py
```

El job aplica la política de capacidades, prepara `/work/main.rs` y `/work/stdin.json` y llama a este ejecutable con entorno/flags fijos. La ejecución del usuario es interpretada; no se genera un binario nativo. La stdin del protocolo permanece separada del buffer del programa. Al terminar se emite JSON, nunca salida del programa directamente al protocolo.

No ejecutar programas de usuarios mediante el binario directamente en el host: la política de compilación y la frontera de seguridad están en el job/Podman. Miri no es un sandbox. Las sondas que cambian el entrypoint solo admiten fixtures confiables y no son una API pública.

La lectura del observador produce valores y punteros dinámicos; no exporta permisos NLL generales. rustc conserva su borrow checker real. Los límites de evaluación, salida y memoria se mantienen en [operación](../../docs/arquitectura/operacion-backend.md) y la evidencia del recorrido en [S08](../../docs/specs/008-lenguaje-ampliado/evidencia-integracion.md).
