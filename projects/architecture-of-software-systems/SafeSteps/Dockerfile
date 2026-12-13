FROM node:24-alpine
WORKDIR /app
COPY --chown=node:node public ./public
COPY --chown=node:node server.mjs gateway.mjs ./
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
