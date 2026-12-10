#!/usr/bin/env bash
set -euo pipefail

VERSION="1.0.0"
PACKAGE="trompita-${VERSION}-linux-amd64"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DIST="${ROOT}/dist"
STAGE="${DIST}/${PACKAGE}"

echo "Preparando paquete offline..."

# Comprobar archivos necesarios
for FILE in \
    docker-compose.prod.yml \
    .env.example \
    install.sh \
    bd/init/01-schema.sql \
    bd/init/02-seed.sql \
    bd/init/03-functions.sql
do
    if [[ ! -f "${ROOT}/${FILE}" ]]; then
        echo "ERROR: Falta ${FILE}"
        exit 1
    fi
done

# Comprobar imágenes
for IMAGE in \
    trompita-backend:${VERSION} \
    trompita-frontend:${VERSION} \
    postgres:18.7-alpine3.24
do
    docker image inspect "$IMAGE" >/dev/null 2>&1 || {
        echo "ERROR: No existe la imagen $IMAGE"
        exit 1
    }
done

rm -rf "$STAGE"
mkdir -p "$STAGE"

# Archivos de configuración
cp "${ROOT}/docker-compose.prod.yml" "$STAGE/"
cp "${ROOT}/.env.example" "$STAGE/"
cp "${ROOT}/install.sh" "$STAGE/"

# Scripts SQL
cp -r "${ROOT}/bd" "$STAGE/"

# Exportar todas las imágenes
echo "Exportando imágenes Docker..."

docker save \
    trompita-backend:${VERSION} \
    trompita-frontend:${VERSION} \
    postgres:18.7-alpine3.24 \
    -o "${STAGE}/trompita-images.tar"

# Generar paquete único
echo "Comprimiendo paquete..."

mkdir -p "$DIST"

tar -czf "${DIST}/${PACKAGE}.tar.gz" \
    -C "$DIST" "$PACKAGE"

echo ""
echo "Paquete generado correctamente:"
echo "${DIST}/${PACKAGE}.tar.gz"

ls -lh "${DIST}/${PACKAGE}.tar.gz"

