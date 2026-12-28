# Strapi 5 CMS — production image
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV NODE_ENV=production
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
RUN mkdir -p public/uploads seed/secrets && chown -R node:node /app
USER node
EXPOSE 1337
CMD ["npm", "run", "start"]
