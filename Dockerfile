# -------- Build stage --------
FROM node:20-alpine AS build
WORKDIR /app

# Bağımlılıkları cache'lemek için önce package* kopyala
COPY package*.json ./
RUN npm ci

# Kod ve public
COPY . .

# Vite değişkeni (compose sırasında geçeceğiz)
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}

# Production build
RUN npm run build

# -------- Runtime stage --------
FROM nginx:alpine
# Build çıktısını NGINX web root'una kopyala
COPY --from=build /app/dist /usr/share/nginx/html

# SPA kuralı
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx/app.conf /etc/nginx/conf.d/app.conf

EXPOSE 80

