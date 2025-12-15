#!/bin/sh

envsubst '$CLIENT_PORT $SERVER_HOST $SERVER_PORT' \
    < /etc/nginx/conf.d/default.conf.template \
    > /etc/nginx/conf.d/default.conf

nginx -g 'daemon off;'