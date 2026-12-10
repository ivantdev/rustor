# Reviewed Rust toolchain image, pinned by digest and matching A's compiler.
ARG RUST_TOOLCHAIN_IMAGE
FROM ${RUST_TOOLCHAIN_IMAGE}
RUN rustc --version && mkdir -p /work && chmod 0755 /work
COPY --chmod=0555 infra/artifacts/rustor-job /usr/local/bin/rustor-job
ENV TMPDIR=/work HOME=/nonexistent
WORKDIR /work
USER 10001:10001
ENTRYPOINT ["/usr/local/bin/rustor-job"]
