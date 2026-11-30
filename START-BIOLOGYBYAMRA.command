#!/bin/bash
# biologybyamra — интернэтгүй (offline) горимоор MacBook дээр ажиллуулах.
# Сурагчдын утас, энэ компьютер НЭГ WiFi (эсвэл утасны hotspot) дээр байхад л хангалттай — интернэт хэрэггүй.
cd "$(dirname "$0")"
NODE_VER="v22.22.0"
NODE="node"
need_rt=1
if command -v node >/dev/null 2>&1; then
  major=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null)
  [ "${major:-0}" -ge 18 ] && need_rt=0
fi
if [ $need_rt = 1 ]; then
  [ "$(uname -m)" = "arm64" ] && A=arm64 || A=x64
  RT="$PWD/.runtime/node-$NODE_VER-darwin-$A"
  NODE="$RT/bin/node"
  if [ ! -x "$NODE" ]; then
    echo "Анх удаа ажиллуулж байна: Node.js татаж байна (~45 MB, ИНТЕРНЭТ хэрэгтэй, зөвхөн нэг удаа)…"
    mkdir -p "$PWD/.runtime"
    if ! curl -fL --progress-bar "https://nodejs.org/dist/$NODE_VER/node-$NODE_VER-darwin-$A.tar.gz" | tar xz -C "$PWD/.runtime"; then
      echo ""; echo "❌ Node.js татаж чадсангүй. Интернэтэд холбогдоод энэ файлыг дахин нээнэ үү."; read -p "Enter дарж хаана уу"; exit 1
    fi
  fi
fi
export NO_TUNNEL=1
export PORT=${PORT:-3000}
( sleep 2; open "http://localhost:$PORT/teacher" ) &
echo "Хаахдаа энэ цонхыг хаах эсвэл Ctrl+C дарна уу."
"$NODE" server.js
