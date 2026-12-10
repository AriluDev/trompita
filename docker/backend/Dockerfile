#FROM node:26-slim

#WORKDIR /app 

#COPY package*.json ./

#RUN npm ci 

#COPY tsconfig.json ./
#COPY src ./src

#EXPOSE 3000

#CMD ["npm", "run", "dev"]


# Compilación
FROM node:26-slim AS build

WORKDIR /app

COPY backend/package.json backend/package-lock.json ./
RUN npm ci

COPY backend/tsconfig.json ./
COPY backend/src ./src

RUN npm run build


# Imagen de producción
FROM node:26-slim AS production

WORKDIR /app

ENV NODE_ENV=production

COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist

EXPOSE 3000

CMD ["npm", "start"]

