# syntax=docker/dockerfile:1
# One runtime image: API, static web and supervised analysis workers.
ARG RUST_IMAGE=docker.io/library/rust:1.98.1-slim-bookworm@sha256:ff521445a372125ed4f76e1453a1f8098f2d05332d1601d30db1c1f62757e730
ARG API_RUNTIME_IMAGE=docker.io/library/debian:bookworm-slim@sha256:e67eeead736ff7bbe258ef088bff683635c561b1fcfefad0806c1df4ab49ce0e
ARG NODE_IMAGE=docker.io/library/node:22.22.0-bookworm-slim@sha256:dd9d21971ec4395903fa6143c2b9267d048ae01ca6d3ea96f16cb30df6187d94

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
      --bin rustor-api --bin rustor-job \
    && mkdir /out \
    && cp target/release/rustor-api target/release/rustor-job /out/

FROM ${RUST_IMAGE} AS mir-toolchain
# Official Rust distribution origin; avoids partial CDN transfers on some networks.
ARG RUSTUP_DIST_SERVER=https://static-rust-lang-org.s3.amazonaws.com
RUN --mount=type=cache,id=rustor-rustup-downloads,target=/usr/local/rustup/downloads,sharing=locked \
    RUSTUP_CONCURRENT_DOWNLOADS=6 rustup toolchain install nightly-2026-05-01 --profile minimal \
      --component rustc-dev,rust-src,miri \
    && cargo +nightly-2026-05-01 miri setup \
    && cp -a /root/.cache/miri /opt/rustor-miri-sysroot \
    && ln -s "$(rustup run nightly-2026-05-01 rustc --print sysroot)" /opt/rustor-mir-toolchain

FROM mir-toolchain AS mir-build
WORKDIR /mir
COPY tools/mir-runtime/ ./
RUN --mount=type=cache,id=rustor-mir-registry,target=/usr/local/cargo/registry,sharing=locked \
    --mount=type=cache,id=rustor-mir-target,target=/mir/target,sharing=locked \
    LIBRARY_PATH=/opt/rustor-mir-toolchain/lib cargo +nightly-2026-05-01 build --release --locked \
    && cp target/release/rustor-mir /usr/local/bin/rustor-mir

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

# Copy only the runtime toolchain; no Cargo caches, source tree or Node at runtime.
FROM mir-toolchain AS runtime-toolchain
RUN mkdir /runtime-toolchain \
    && cp -a /opt/rustor-mir-toolchain/. /runtime-toolchain/ \
    && rm -rf /runtime-toolchain/share/doc /runtime-toolchain/lib/rustlib/src \
    && rm -f /runtime-toolchain/bin/cargo /runtime-toolchain/bin/rustdoc

FROM ${API_RUNTIME_IMAGE} AS app
COPY --from=runtime-toolchain /runtime-toolchain/ /opt/rustor-toolchain/
COPY --from=mir-toolchain /opt/rustor-miri-sysroot/ /opt/rustor-miri-sysroot/
COPY --from=rust-build --chmod=0555 /out/rustor-api /out/rustor-job /usr/local/bin/
COPY --from=mir-build --chmod=0555 /usr/local/bin/rustor-mir /usr/local/bin/rustor-mir
COPY --from=web-build /app/apps/web/dist /srv
COPY tools/mir-runtime/LICENSE-AQUASCOPE /usr/share/licenses/rustor-mir/LICENSE-AQUASCOPE
COPY tools/mir-runtime/vendor/miri/LICENSE-MIT tools/mir-runtime/vendor/miri/LICENSE-APACHE /usr/share/licenses/rustor-mir/
RUN mkdir -p /work && chown 10001:10001 /work && chmod 700 /work
ENV RUSTOR_API_ADDR=0.0.0.0:8080 RUSTOR_WEB_ROOT=/srv \
    RUSTOR_JOB_BINARY=/usr/local/bin/rustor-job RUSTOR_WORK_ROOT=/work/jobs \
    RUSTOR_RUNNER_SOCKET=/work/run/runner.sock HOME=/nonexistent TMPDIR=/work \
    RUSTOR_RUSTC=/opt/rustor-toolchain/bin/rustc \
    RUSTOR_MIR=/usr/local/bin/rustor-mir RUSTOR_MIRI_SYSROOT=/opt/rustor-miri-sysroot \
    LD_LIBRARY_PATH=/opt/rustor-toolchain/lib
WORKDIR /work
USER 10001:10001
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=4s --start-period=30s --retries=3 CMD ["/usr/local/bin/rustor-api", "healthcheck"]
ENTRYPOINT ["/usr/local/bin/rustor-api"]
