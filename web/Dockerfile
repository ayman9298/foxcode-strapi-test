# Next.js 16 website.
# Pages are prerendered from the CMS, so the production build runs when the container starts
# (the CMS is reachable then), not while the image is built.
FROM node:22-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN chown -R node:node /app
USER node
EXPOSE 3000
CMD ["sh", "-c", "npx next build && cp -r .next/static .next/standalone/.next/static && cp -r public .next/standalone/public && node .next/standalone/server.js"]
