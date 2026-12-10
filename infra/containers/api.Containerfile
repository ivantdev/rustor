# Packaging contract: B supplies a Linux binary matching this runtime's libc.
ARG API_RUNTIME_IMAGE
FROM ${API_RUNTIME_IMAGE}
COPY --chmod=0555 infra/artifacts/rustor-api /usr/local/bin/rustor-api
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/rustor-api"]
