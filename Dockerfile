# syntax=docker/dockerfile:1
# Independent targets: api, job, runner-export and web (the default).
ARG RUST_IMAGE=docker.io/library/rust:1.98.1-slim-bookworm@sha256:ff521445a372125ed4f76e1453a1f8098f2d05332d1601d30db1c1f62757e730
ARG API_RUNTIME_IMAGE=docker.io/library/debian:bookworm-slim@sha256:e67eeead736ff7bbe258ef088bff683635c561b1fcfefad0806c1df4ab49ce0e
ARG NODE_IMAGE=docker.io/library/node:22.22.0-bookworm-slim@sha256:dd9d21971ec4395903fa6143c2b9267d048ae01ca6d3ea96f16cb30df6187d94
ARG CADDY_IMAGE=docker.io/library/caddy:2-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0

FROM ${RUST_IMAGE} AS rust-deps
WORKDIR /app
COPY Cargo.toml Cargo.lock rust-toolchain.toml ./
COPY crates/api/Cargo.toml crates/api/Cargo.toml
COPY crates/compiler/Cargo.toml crates/compiler/Cargo.toml
COPY crates/contracts/Cargo.toml crates/contracts/Cargo.toml
COPY crates/engine/Cargo.toml crates/engine/Cargo.toml
COPY crates/job/Cargo.toml crates/job/Cargo.toml
COPY crates/language/Cargo.toml crates/language/Cargo.toml
COPY crates/runner/Cargo.toml crates/runner/Cargo.toml
COPY crates/runner/protocol/Cargo.toml crates/runner/protocol/Cargo.toml
# Fetch needs valid workspace targets, but does not compile these placeholders.
RUN --mount=type=cache,id=rustor-cargo-registry,target=/usr/local/cargo/registry,sharing=locked \
    --mount=type=cache,id=rustor-cargo-git,target=/usr/local/cargo/git,sharing=locked \
    set -eu; \
    for manifest in crates/*/Cargo.toml crates/runner/protocol/Cargo.toml; do \
      mkdir -p "$(dirname "$manifest")/src"; \
      touch "$(dirname "$manifest")/src/lib.rs"; \
    done; \
    cargo fetch --locked

FROM rust-deps AS rust-build
COPY crates/ crates/
RUN --mount=type=cache,id=rustor-cargo-registry,target=/usr/local/cargo/registry,sharing=locked \
    --mount=type=cache,id=rustor-cargo-git,target=/usr/local/cargo/git,sharing=locked \
    --mount=type=cache,id=rustor-cargo-target,target=/app/target,sharing=locked \
    cargo build --release --locked \
      --bin rustor-api --bin rustor-job --bin rustor-runner \
    && mkdir /out \
    && cp target/release/rustor-api target/release/rustor-job target/release/rustor-runner /out/

FROM ${API_RUNTIME_IMAGE} AS api
COPY --from=rust-build --chmod=0555 /out/rustor-api /usr/local/bin/rustor-api
ENV RUSTOR_API_ADDR=0.0.0.0:8080
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/rustor-api"]

FROM ${RUST_IMAGE} AS mir-toolchain
RUN rustup toolchain install nightly-2026-05-01 --profile minimal \
      --component rustc-dev,rust-src,miri,llvm-tools-preview \
    && cargo +nightly-2026-05-01 miri setup \
    && cp -a /root/.cache/miri /opt/rustor-miri-sysroot \
    && ln -s "$(rustup run nightly-2026-05-01 rustc --print sysroot)" /opt/rustor-mir-toolchain

FROM mir-toolchain AS mir-build
WORKDIR /mir
COPY tools/mir-runtime/ ./
RUN --mount=type=cache,id=rustor-mir-registry,target=/usr/local/cargo/registry,sharing=locked \
    --mount=type=cache,id=rustor-mir-target,target=/mir/target,sharing=locked \
    cargo +nightly-2026-05-01 build --release --locked \
    && cp target/release/rustor-mir /usr/local/bin/rustor-mir

FROM mir-toolchain AS job
# Bypass the rustup proxy: the worker has no writable HOME and runs as UID 10001.
RUN ln -s /opt/rustor-mir-toolchain /opt/rustor-toolchain \
    && mkdir -p /work
COPY --from=rust-build --chmod=0555 /out/rustor-job /usr/local/bin/rustor-job
COPY --from=mir-build --chmod=0555 /usr/local/bin/rustor-mir /usr/local/bin/rustor-mir
COPY tools/mir-runtime/LICENSE-AQUASCOPE /usr/share/licenses/rustor-mir/LICENSE-AQUASCOPE
COPY tools/mir-runtime/vendor/miri/LICENSE-MIT tools/mir-runtime/vendor/miri/LICENSE-APACHE /usr/share/licenses/rustor-mir/
ENV RUSTOR_RUSTC=/opt/rustor-toolchain/bin/rustc TMPDIR=/work HOME=/nonexistent \
    RUSTOR_MIR=/usr/local/bin/rustor-mir RUSTOR_MIRI_SYSROOT=/opt/rustor-miri-sysroot \
    LD_LIBRARY_PATH=/opt/rustor-mir-toolchain/lib
WORKDIR /work
USER 10001:10001
ENTRYPOINT ["/usr/local/bin/rustor-job"]

FROM scratch AS runner-export
COPY --from=rust-build /out/rustor-runner /rustor-runner

FROM ${NODE_IMAGE} AS web-deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN --mount=type=cache,id=rustor-npm,target=/root/.npm,sharing=locked \
    npm install --global "$(node -p 'require("./package.json").packageManager')"
COPY apps/web/package.json apps/web/package.json
COPY packages/contracts-web/package.json packages/contracts-web/package.json
COPY packages/language-web/package.json packages/language-web/package.json
RUN --mount=type=cache,id=rustor-pnpm,target=/pnpm/store,sharing=locked \
    pnpm install --frozen-lockfile --store-dir=/pnpm/store

FROM web-deps AS web-build
COPY apps/web/ apps/web/
COPY packages/contracts-web/ packages/contracts-web/
COPY packages/language-web/ packages/language-web/
RUN pnpm build

FROM ${CADDY_IMAGE} AS web
COPY --from=web-build --chown=10001:10001 /app/apps/web/dist /srv
COPY infra/containers/Caddyfile /etc/caddy/Caddyfile
ENV XDG_CONFIG_HOME=/tmp/caddy/config XDG_DATA_HOME=/tmp/caddy/data
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
