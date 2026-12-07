FROM node:24-alpine

WORKDIR /app

RUN mkdir -p practice-12/kr4 && chown -R node:node /app
COPY --chown=node:node practice-12/kr4/package*.json practice-12/kr4/
USER node
RUN npm --prefix practice-12/kr4 ci --omit=dev

COPY --chown=node:node practice-12/kr4/src practice-12/kr4/src
COPY --chown=node:node practice-13/src/store.js practice-13/src/store.js
COPY --chown=node:node practice-14/src practice-14/src

EXPOSE 5505
CMD ["node", "practice-14/src/server.js"]
