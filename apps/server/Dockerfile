# Build

FROM node:20-alpine AS builder

WORKDIR /app

RUN apk add --no-cache git

COPY apps/server/package*.json ./
RUN npm install

COPY apps/server/ ./

RUN npm run build


# Production

FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

RUN npm install --production

ENV NODE_ENV=production
ENV PORT=2567

EXPOSE ${PORT}
CMD ["node", "dist/main.js"]
