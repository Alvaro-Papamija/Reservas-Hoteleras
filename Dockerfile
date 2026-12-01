# ==============================================================================
# Dockerfile Multi-Stage para Frontend React 19 + Vite 8 + Nginx
# Compatible con Docker Compose local, VPS Linux y Render Web Service
# ==============================================================================

# Etapa 1: Build de producción con Node.js 22
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Etapa 2: Servidor web Nginx con plantilla dinámica de puerto y backend
FROM nginx:1.27-alpine
ENV PORT=80
ENV BACKEND_URL=http://backend:8080

COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
