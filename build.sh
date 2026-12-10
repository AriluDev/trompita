#!/usr/bin/env bash
set -euo pipefail

VERSION="1.0.0"

ARCH=$(docker info --format '{{.Architecture}}')

if [[ "$ARCH" != "x86_64" && "$ARCH" != "amd64" ]]; then
    echo "ERROR: Arquitectura no compatible: $ARCH"
    echo "Se necesita x86_64 / amd64."
    exit 1
fi

echo "Construyendo Trompita para linux/amd64..."

docker build \
    --platform linux/amd64 \
    -f docker/backend/Dockerfile \
    -t trompita-backend:${VERSION} \
    .

docker build \
    --platform linux/amd64 \
    -f docker/frontend/Dockerfile \
    -t trompita-frontend:${VERSION} \
    .

echo "Descargando PostgreSQL..."

docker pull --platform linux/amd64 postgres:18.7-alpine3.24

echo "Comprobando arquitectura de las imágenes..."

for IMAGE in \
    trompita-backend:${VERSION} \
    trompita-frontend:${VERSION} \
    postgres:18.7-alpine3.24
do
    docker image inspect "$IMAGE" \
        --format '{{.Os}}/{{.Architecture}}'
done

echo "Construcción completada correctamente."

