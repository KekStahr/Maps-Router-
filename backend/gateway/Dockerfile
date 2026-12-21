# Gateway für Render. Build-Kontext ist die Repo-Wurzel (dockerContext: .), damit die Workspace-Pakete dabei sind.
# Stufe 1: Abhängigkeiten installieren und zu EINER Datei bündeln (esbuild nimmt @maps/* gleich mit).
FROM node:22-alpine AS build
RUN corepack enable
WORKDIR /repo
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml tsconfig.base.json ./
COPY packages/domain/package.json packages/domain/
COPY packages/routing-client/package.json packages/routing-client/
COPY packages/tour-optimizer/package.json packages/tour-optimizer/
COPY backend/gateway/package.json backend/gateway/
# Nur das Gateway und seine Pakete installieren (kein Expo, keine Apps).
RUN pnpm install --frozen-lockfile --filter @maps/gateway...
COPY packages/domain packages/domain
COPY packages/routing-client packages/routing-client
COPY packages/tour-optimizer packages/tour-optimizer
COPY backend/gateway backend/gateway
RUN pnpm --filter @maps/gateway build

# Stufe 2: schlankes Laufzeit-Image, nur die gebündelte Datei.
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /repo/backend/gateway/dist/main.js ./main.js
USER node
# Render setzt PORT selbst (Standard 10000).
EXPOSE 10000
CMD ["node", "main.js"]
