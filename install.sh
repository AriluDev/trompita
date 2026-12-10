
#!/usr/bin/env bash
set -Eeuo pipefail

VERSION="1.0.0"
INSTALL_DIR="/opt/trompita"

SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "===================================="
echo "       INSTALADOR DE TROMPITA"
echo "===================================="

# Comprobar privilegios
if [[ "$EUID" -ne 0 ]]; then
    echo "Ejecuta este instalador con sudo:"
    echo "sudo ./install.sh"
    exit 1
fi

# Comprobar Docker
if ! command -v docker >/dev/null 2>&1; then
    echo "ERROR: Docker no está instalado."
    exit 1
fi

if ! docker compose version >/dev/null 2>&1; then
    echo "ERROR: Docker Compose plugin no está instalado."
    exit 1
fi

# Comprobar arquitectura
ARCH=$(docker info --format '{{.Architecture}}')

if [[ "$ARCH" != "x86_64" && "$ARCH" != "amd64" ]]; then
    echo "ERROR: Arquitectura no compatible: $ARCH"
    exit 1
fi

# Comprobar paquete
if [[ ! -f "${SOURCE_DIR}/trompita-images.tar" ]]; then
    echo "ERROR: No se encuentra trompita-images.tar"
    exit 1
fi

if [[ ! -f "${SOURCE_DIR}/docker-compose.prod.yml" ]]; then
    echo "ERROR: Falta docker-compose.prod.yml"
    exit 1
fi

# Evitar sobrescribir instalaciones existentes
if [[ -e "$INSTALL_DIR" ]]; then
    echo "ERROR: Ya existe ${INSTALL_DIR}."
    echo "No se modificará la instalación existente."
    echo "Utiliza el procedimiento de actualización."
    exit 1
fi

echo "Preparando directorio de instalación..."

mkdir -p "$INSTALL_DIR"

# Copiar archivos
cp "${SOURCE_DIR}/docker-compose.prod.yml" "$INSTALL_DIR/"
cp "${SOURCE_DIR}/.env.example" "$INSTALL_DIR/"
cp -r "${SOURCE_DIR}/bd" "$INSTALL_DIR/"
cp "${SOURCE_DIR}/trompita-images.tar" "$INSTALL_DIR/"

cd "$INSTALL_DIR"

# Cargar imágenes
echo "Cargando imágenes Docker..."

docker load -i trompita-images.tar

# Generar configuración inicial
if [[ ! -f .env ]]; then

    if ! command -v openssl >/dev/null 2>&1; then
        echo "ERROR: Se necesita OpenSSL para generar credenciales."
        exit 1
    fi

    PASSWORD=$(openssl rand -hex 32)

    cat > .env <<EOF
POSTGRES_USER=trompita
POSTGRES_PASSWORD=${PASSWORD}
POSTGRES_DB=trompita
EOF

    chmod 600 .env

    echo "Credenciales generadas."
fi

# Comprobar configuración
docker compose -f docker-compose.prod.yml config -q

# Levantar aplicación
echo "Iniciando Trompita..."

docker compose -f docker-compose.prod.yml up -d

# Esperar PostgreSQL
echo "Esperando a PostgreSQL..."

CONTAINER_ID=$(
    docker compose -f docker-compose.prod.yml ps -q postgres
)

READY=false

for i in $(seq 1 60); do

    STATUS=$(docker inspect \
        --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' \
        "$CONTAINER_ID" 2>/dev/null || true)

    if [[ "$STATUS" == "healthy" ]]; then
        READY=true
        break
    fi

    sleep 2
done

if [[ "$READY" != "true" ]]; then
    echo "ERROR: PostgreSQL no alcanzó el estado saludable."
    docker compose -f docker-compose.prod.yml logs --tail=50
    exit 1
fi

# Limpiar copia temporal de las imágenes
rm -f trompita-images.tar

echo ""
echo "===================================="
echo "  TROMPITA INSTALADO CORRECTAMENTE"
echo "===================================="
echo ""
echo "Directorio: ${INSTALL_DIR}"
echo "Acceso: http://IP-DEL-SERVIDOR"
echo ""
echo "Comandos útiles:"
echo "  Ver estado: cd ${INSTALL_DIR} && docker compose -f docker-compose.prod.yml ps"
echo "  Ver logs:   cd ${INSTALL_DIR} && docker compose -f docker-compose.prod.yml logs -f"
echo "  Detener:    cd ${INSTALL_DIR} && docker compose -f docker-compose.prod.yml stop"
echo "  Iniciar:    cd ${INSTALL_DIR} && docker compose -f docker-compose.prod.yml start"
echo ""

