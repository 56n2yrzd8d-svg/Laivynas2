#!/bin/bash
# scripts/download-images.sh
# Parsisiunčia visas laivų nuotraukas į /public/boats/
mkdir -p public/boats/finval
mkdir -p public/boats/linder
mkdir -p public/boats/terhi
echo "📥 Parsisiunčiama Finval nuotraukos..."
FINVAL_IMGS=(
  "https://finvalboats.com/wp-content/uploads/2025/01/685-sport-angler.webp|finval/685-sport-angler.webp"
  "https://finvalboats.com/wp-content/uploads/2025/01/555-sport-angler.webp|finval/555-sport-angler.webp"
  "https://finvalboats.com/wp-content/uploads/2025/01/685-fishpro.webp|finval/685-fishpro.webp"
  "https://finvalboats.com/wp-content/uploads/2025/01/595-fishpro.webp|finval/595-fishpro.webp"
  "https://finvalboats.com/wp-content/uploads/2026/04/01-e1776973276712.webp|finval/555-fishpro.webp"
  "https://finvalboats.com/wp-content/uploads/2025/01/505-fishpro.webp|finval/505-fishpro.webp"
  "https://finvalboats.com/wp-content/uploads/2025/01/605-casting-pro.webp|finval/605-casting-pro.webp"
  "https://finvalboats.com/wp-content/uploads/2025/01/575-casting-pro.webp|finval/575-casting-pro.webp"
  "https://finvalboats.com/wp-content/uploads/2025/01/515-evo-dc.webp|finval/515-evo-dc.webp"
  "https://finvalboats.com/wp-content/uploads/2025/03/475_dc_2024-main.jpg|finval/475-evo-dc-2024.jpg"
  "https://finvalboats.com/wp-content/uploads/2025/01/sport-angler.webp|finval/sport-angler-series.webp"
  "https://finvalboats.com/wp-content/uploads/2025/01/fishpro.webp|finval/fishpro-series.webp"
  "https://finvalboats.com/wp-content/uploads/2025/01/casting-pro.webp|finval/casting-pro-series.webp"
  "https://finvalboats.com/wp-content/uploads/2025/01/evo.webp|finval/evo-series.webp"
)
for ITEM in "${FINVAL_IMGS[@]}"; do
  URL="${ITEM%%|*}"
  FILE="${ITEM##*|}"
  echo "  ⬇ $FILE"
  curl -sL -A "Mozilla/5.0" -o "public/boats/$FILE" "$URL" || echo "  ⚠ Nepavyko: $FILE"
done
echo ""
echo "📥 Parsisiunčiama Terhi nuotraukos..."
TERHI_IMGS=(
  "https://cdn.media.brandt.fi/8g8YMFx9ar_9Q-d078jon0/Terhi-480-BR-3D-model_1600_900.jpg|terhi/480-br.jpg"
  "https://cdn.media.brandt.fi/Co9Wyv9UaZ88vQcnAa0IJv/Terhi-480-Cabin-3D-model_1600_900.jpg|terhi/480-cabin.jpg"
  "https://cdn.media.brandt.fi/7RSBr54_aoKBI6rPd1eVPi/Terhi-480-Sport-3D-model_1600_900.jpg|terhi/480-sport.jpg"
  "https://cdn.media.brandt.fi/FQ3xM15ua--8zKte_5s4Yh/Terhi-480-TC-3D-model_1600_900.jpg|terhi/480-tc.jpg"
  "https://cdn.media.brandt.fi/7rnJIMB1KxeBBuvp01P5pR/2026_Terhi_480-CC_3D-002_1600_900.jpg|terhi/480-cc.jpg"
  "https://cdn.media.brandt.fi/58b9DtSOaYhA-lKmO8D3iK/2026_Terhi_450-TC_3D-001_1600_900.jpg|terhi/450-tc.jpg"
  "https://cdn.media.brandt.fi/AJWLMcmbKh98uLFilarMyU/Terhi-450-Sloep-3D-model_1600_900.jpg|terhi/450-sloep.jpg"
  "https://cdn.media.brandt.fi/5hFOimbmK1AAw7pb5LSYzV/Terhi-450-CC-3D-model_1600_900.jpg|terhi/450-cc.jpg"
  "https://cdn.media.brandt.fi/BpgrtiZ54319ODLGNVQ_Y8/Terhi-450-3D-model_1600_900.jpg|terhi/450.jpg"
  "https://cdn.media.brandt.fi/7twSiQcO4W591XoT_1uKgD/Terhi-450-C-3D-model_1600_900.jpg|terhi/450-c.jpg"
  "https://cdn.media.brandt.fi/CbsZLwAHKBx8hhHSKy7zrU/Terhi-Nordic-3D-model_1600_900.jpg|terhi/nordic.jpg"
  "https://cdn.media.brandt.fi/8lvMQ9i5qtlB1EkCRvmDxS/Terhi-Nordic-C-3D-model_1600_900.jpg|terhi/nordic-c.jpg"
  "https://cdn.media.brandt.fi/Ds0jKL--K74BTVQLhhe8Di/Terhi-390-White-3D-model_1600_900.jpg|terhi/390.jpg"
  "https://cdn.media.brandt.fi/ENXErJ6o4D08bsrp6oNblS/Terhi-400-3D-model_1600_900.jpg|terhi/400.jpg"
  "https://cdn.media.brandt.fi/FMFONA094f1B1akzJQyD0w/Terhi-400-Verde-3D-model_1600_900.jpg|terhi/400-verde.jpg"
  "https://cdn.media.brandt.fi/29ELtFTzKq69G3cnFYrG6O/25YM-Terhi-450-SC-action-002_1600_900.jpg|terhi/450-sc.jpg"
  "https://terhi.fi/wp-content/uploads/sites/3/2024/12/Terhi-480-BR-SEO-nettikuva_1200x675px.jpg|terhi/480-br-action.jpg"
  "https://cdn.media.brandt.fi/3QzJh4qcKsE8S1y2ZRTUdw/2026_Terhi_400-CC_autumn_action-001_1600_900.jpg|terhi/400-cc.jpg"
)
for ITEM in "${TERHI_IMGS[@]}"; do
  URL="${ITEM%%|*}"
  FILE="${ITEM##*|}"
  echo "  ⬇ $FILE"
  curl -sL -A "Mozilla/5.0" -o "public/boats/$FILE" "$URL" || echo "  ⚠ Nepavyko: $FILE"
done
echo ""
echo "✅ Parsisiuntimas baigtas!"
echo "📁 Nuotraukos: public/boats/"
ls -la public/boats/finval/ | head -5
ls -la public/boats/terhi/ | head -5
