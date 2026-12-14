# Start with Node.js on Alpine Linux.
FROM node:22-alpine
# Use production settings.
ENV NODE_ENV=production
# Keep application files together.
WORKDIR /app
# Cache dependencies separately from source changes.
COPY package.json package-lock.json ./
# Install the locked production dependencies.
RUN npm ci --omit=dev
# Copy the runtime source.
COPY src ./src
# Run with an unprivileged account.
USER node
# Document the HTTP port.
EXPOSE 3000
# Check the app and its database connection.
HEALTHCHECK CMD wget -q -O /dev/null http://127.0.0.1:3000/health || exit 1
# Start the web server.
CMD ["node","src/server.js"]
