#!/bin/sh
# Futgoat · Corrida pela Bola de Ouro — baixa do FotMob as 6 páginas de liga e os jogadores de candidatos.tsv.
# Uso: sh baixa.sh <pasta_saida>      (depois: python3 -I calc.py <pasta_saida> 2026-08-01 <data_fim> <saida.json>)
N=$1; D=$(dirname "$0"); mkdir -p "$N/p"
for L in "42 champions-league" "47 premier-league" "87 laliga" "54 bundesliga" "55 serie" "53 ligue-1"; do set -- $L
  curl -sL -m 30 -o "$N/l$1.html" -w "liga $1 %{http_code}\n" "https://www.fotmob.com/leagues/$1/stats/$2"; sleep 1; done
for id in $(grep -v '^#' "$D/candidatos.tsv" | grep -E '^[0-9]+' | cut -f1); do
  [ -s "$N/p/$id.json" ] && continue
  curl -sL -m 30 -o "$N/p/$id.html" "https://www.fotmob.com/players/$id/x"
  python3 -I -c "
import json,re,sys
h=open(sys.argv[1]).read()
d=json.loads(re.search(r'<script id=\"__NEXT_DATA__\"[^>]*>(.*?)</script>',h,re.S).group(1))['props']['pageProps']['data']
assert d and d.get('positionDescription')
json.dump(d,open(sys.argv[2],'w'))" "$N/p/$id.html" "$N/p/$id.json" && rm "$N/p/$id.html" || echo "FALHOU $id (rodar de novo)"
  sleep 1.2; done
echo "jogadores: $(ls "$N"/p/*.json | wc -l)"
