# ==============================================================================
# Dockerfile Multi-Stage para Frontend React 19 + Vite 8 + Nginx
# ==============================================================================

# Etapa 1: Build de producción con Node.js 22
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Etapa 2: Servidor web Nginx de alto rendimiento
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
