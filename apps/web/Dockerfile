# Build stage: install, build the site and keep only its production packages.
FROM node:26.15.1-bookworm-slim AS build
RUN npm install --global pnpm@12.31.0
WORKDIR /repo
COPY . .
RUN pnpm install --frozen-lockfile \
 && pnpm exec turbo run build --filter=@ayurfind/web... --output-logs=errors-only \
 && pnpm --filter @ayurfind/web deploy --prod /out

# Run stage: no build tools, no source, not root.
FROM node:26.15.1-bookworm-slim
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
COPY --from=build --chown=node:node /out ./
USER node
EXPOSE 3000
CMD ["node_modules/.bin/next", "start", "--hostname", "0.0.0.0", "--port", "3000"]
