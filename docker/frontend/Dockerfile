#FROM node:26-slim

#WORKDIR /app

#COPY package*.json ./

#RUN npm ci

#COPY . .

#EXPOSE 5173

#CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]


# Compilación
FROM node:26-slim AS build

WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./

RUN npm run build


# Imagen de producción
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80 433

CMD ["nginx", "-g", "daemon off;"]

