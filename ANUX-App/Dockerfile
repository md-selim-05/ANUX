FROM node:22-bookworm-slim AS build
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /build/dist ./dist
COPY --from=build /build/server.mjs ./server.mjs
COPY --from=build /build/scripts ./scripts

EXPOSE 4173
CMD ["npm", "start"]
