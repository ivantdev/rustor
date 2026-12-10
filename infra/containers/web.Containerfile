# Supply reviewed images pinned by digest; no implicit latest tags.
ARG NODE_IMAGE
ARG CADDY_IMAGE
FROM ${NODE_IMAGE} AS build
WORKDIR /app
RUN npm install --global pnpm@11.25.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/package.json
COPY packages/contracts-web/package.json packages/contracts-web/package.json
COPY packages/language-web/package.json packages/language-web/package.json
RUN pnpm install --frozen-lockfile
COPY apps/web apps/web
COPY packages/contracts-web packages/contracts-web
COPY packages/language-web packages/language-web
RUN pnpm build

FROM ${CADDY_IMAGE}
COPY --from=build --chown=10001:10001 /app/apps/web/dist /srv
COPY infra/containers/Caddyfile /etc/caddy/Caddyfile
ENV XDG_CONFIG_HOME=/tmp/caddy/config XDG_DATA_HOME=/tmp/caddy/data
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
