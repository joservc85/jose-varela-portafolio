
#!/usr/bin/env bash
set -Eeuo pipefail

BASE_URL="${BASE_URL:-http://localhost:3001}"
REPORT_DIR="${REPORT_DIR:-reports/lighthouse}"

CHROME_PATH="${CHROME_PATH:-$HOME/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome}"

if ! command -v lighthouse >/dev/null 2>&1; then
    echo "FALLIDO: Lighthouse no está instalado."
    exit 1
fi

if ! command -v node >/dev/null 2>&1; then
    echo "FALLIDO: Node.js no está disponible."
    exit 1
fi

if [[ ! -x "$CHROME_PATH" ]]; then
    echo "FALLIDO: Chromium no encontrado: $CHROME_PATH"
    exit 1
fi

# Lighthouse necesita recibir esta variable en su entorno.
export CHROME_PATH

if ! curl -fsS "$BASE_URL/" >/dev/null; then
    echo "FALLIDO: Express no responde en $BASE_URL"
    exit 1
fi

mkdir -p "$REPORT_DIR/desktop" "$REPORT_DIR/mobile"

declare -a ROUTES=(
    "inicio-es|/?lang=es"
    "inicio-en|/?lang=en"
    "habilidades-es|/habilidades?lang=es"
    "habilidades-en|/habilidades?lang=en"
    "proyectos-es|/proyectos?lang=es"
    "proyectos-en|/proyectos?lang=en"
    "contacto-es|/contacto?lang=es"
    "contacto-en|/contacto?lang=en"
)

echo "===== LIGHTHOUSE ====="
lighthouse --version

echo "===== CHROMIUM ====="
"$CHROME_PATH" --version

echo "===== DESTINO ====="
echo "$BASE_URL"

for MODE in desktop mobile; do

    echo
    echo "===== AUDITORIA $MODE ====="

    for ENTRY in "${ROUTES[@]}"; do

        NAME="${ENTRY%%|*}"
        ROUTE="${ENTRY#*|}"
        URL="${BASE_URL}${ROUTE}"
        OUTPUT="${REPORT_DIR}/${MODE}/${NAME}"

        echo
        echo "===== $MODE | $NAME ====="

        COMMON_ARGS=(
            "$URL"
            "--chrome-path=$CHROME_PATH"
            "--chrome-flags=--headless --disable-gpu"
            "--only-categories=performance,accessibility,best-practices,seo"
            "--quiet"
        )

        if [[ "$MODE" == "desktop" ]]; then
            MODE_ARGS=("--preset=desktop")
        else
            MODE_ARGS=()
        fi

        lighthouse "${COMMON_ARGS[@]}" "${MODE_ARGS[@]}" \
            --output=html \
            --output-path="${OUTPUT}.html"

        lighthouse "${COMMON_ARGS[@]}" "${MODE_ARGS[@]}" \
            --output=json \
            --output-path="${OUTPUT}.json"

        echo "APROBADO: informes generados para $NAME"
    done
done

echo
echo "===== AUDITORIA FINALIZADA ====="
echo "Informes: $REPORT_DIR"
