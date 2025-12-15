# Build
# the client depends on some interfaces and classes defined in the server folder

FROM node:20-alpine AS builder

WORKDIR /apps/client

COPY apps/client/package*.json /apps/client/
RUN npm install

COPY apps/client/ /apps/client/

COPY apps/server/ /apps/server/

RUN npm run build


# Serve

FROM nginx:alpine

WORKDIR /app

COPY --from=builder /apps/client/dist /usr/share/nginx/html
COPY apps/client/nginx.conf.template /etc/nginx/conf.d/default.conf.template
COPY apps/client/entrypoint.sh /entrypoint.sh

ENV CLIENT_PORT=2567

EXPOSE ${CLIENT_PORT}

ENTRYPOINT [ "/entrypoint.sh" ]
