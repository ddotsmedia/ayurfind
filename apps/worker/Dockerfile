# Build stage: install, compile and keep only this app's production packages.
FROM node:26.15.1-bookworm-slim AS build
RUN npm install --global pnpm@12.31.0
WORKDIR /repo
COPY . .
RUN pnpm install --frozen-lockfile \
 && pnpm exec turbo run build --filter=@ayurfind/worker... --output-logs=errors-only \
 && pnpm --filter @ayurfind/worker deploy --prod /out

# Run stage: no build tools, no source, not root.
FROM node:26.15.1-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /out ./
USER node
CMD ["node", "dist/main.js"]
