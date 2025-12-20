# build
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci || npm i
COPY . .
RUN npm run build

# runtime (we only need the compiled assets)
FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
# no nginx config here; your main nginx service will serve these via a volume OR you can run this container directly.
