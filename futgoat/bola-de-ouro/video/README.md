# Vídeo de domingo · Corrida pela Bola de Ouro (Pop Art)

Código do vídeo da semana 2 refeito com as regras novas (v2, 14/12/2026): sem goleiro no top 10, Mbappé em 10º justificado e top 3 de goleiros. Fica aqui só o código; áudio, retratos e arquivos gerados não vão para o GitHub.

## Montar o projeto de uma semana

1. Copiar esta pasta para `films/futgoat-bdo-semanaNN/` (fora do git).
2. Copiar para dentro dela:
   - `styles/pop-art/demo/engine/` → `engine/`
   - `futgoat/apresentador/estados/` → `estados/`
   - `futgoat/identidade/vinheta/logo.png` → `logo.png`
   - `futgoat/identidade/fonts/` → `fonts/`
3. Retratos: baixar as fotos da Wikimedia Commons (lista abaixo), apagar escudos, tirar o fundo (rembg, modelo `u2net_human_seg`) e rodar `python retratos.py <pasta_com_os_png>`. Os arquivos saem em `retratos/<slug>_p.png` e `retratos/<slug>_k.png`.
4. Dados: `top10.json` (ordem, nome, slug, nota, movimento e motivos com a palavra da fala em que cada um aparece) e `fala.txt` (o roteiro, uma frase por linha, sem etiquetas).
5. Voz do Goat (`voz_goat.mp3`), gerada uma vez e com as pausas enxugadas. Depois rodar `python tr.py voz16.wav words.json` (faster-whisper) e `python timeline.py`.
6. Encerramento da Lauren (`encerramento_lauren.mp3`), que **se perdeu em 14/12**. O dono pediu para gerar de novo no ElevenLabs com a voz da Lauren (procurar o id em `creative_list_voices`). Texto: "Se você curtiu, segue o Futgoat pra não perder nenhum vídeo. Esse foi o Futgoat, o melhor do futebol. Até o próximo!". Os tempos das palavras ficam em `ENCW`, no `timeline.py`: conferir com o Whisper e ajustar.
7. Montagem e entrega:
   - `node core/render/events.mjs <pasta>`
   - `python mix.py`
   - `node core/render/video.mjs <pasta> --fps 30 --workers 4 --size 1080x1920 --out <pasta>/out/video.mp4`
   - `core/render/mux.sh`, depois recodificar a 7 Mbps com faststart.
   - Capa: `node core/render/still.mjs <pasta>/capa 0 --size 1080x1920`.

## A partir da semana 3 (20/12)

As regras novas estão na metodologia (registro de 14/12):

- **Goleiro fora do ranking principal.** O Goat conta isso no começo do vídeo: o goleiro saiu do ranking principal e ganhou uma categoria só dele.
- **Top 3 de goleiros** depois da contagem, antes do fecho: já existe. Em `top10.json`, os 3 goleiros vêm depois dos 10 de linha, com `"gk": 1`, do 3º ao 1º. O `timeline.py` acha os cartões pelas palavras "Agora,", "Segundo:" e "goleiro:" da fala.
- **Mbappé:** em qualquer posição em que ele aparecer, o Goat justifica pelos nossos critérios. Ele vai muito bem em campo, nos números e na regularidade, mas a campanha do Real na liga (25% da nota) puxa ele para baixo. Dar os números da semana. Se ele cair para fora do top 10, falta recriar o cartão extra (11º), que existia na primeira versão da semana 2.
- Os carimbos do gancho ("GOLEIRO / GANHOU RANKING PRÓPRIO", "MBAPPÉ VOLTOU") e as âncoras `caiu`/`mbv` do `timeline.py` são da v2: trocar pelos fatos da semana.

## Fotos (Wikimedia Commons)

- Bryan Berlin, CC BY-SA 4.0:
  - Declan_Rice_England_v_Ghana_23_June_2026-150_(cropped).jpg (escudo e estrela apagados)
  - Nas outras fotos de seleção, o escudo do peito também foi apagado.
  - Kylian_Mbappe_France_v_Senegal_16_June_2026-391_(cropped).jpg
  - Martin_Odegaard_France_v_Norway_26_June_26-014.jpg
  - Vitinha_USMNT_v_Portugal_Mar_31_2026-50_(cropped).jpg
  - Pedri_France_v_Spain_7.24.26-026.jpg
  - Michael_Olise_France_v_Senegal_16_June_2026-307_(cropped).jpg
  - Rodri_Argentina_v_Spain_19_July_2026-187_(cropped).jpg
  - Raphinha_Brazil_V_Morocco_13_June_2026-133_(cropped).jpg
  - Lamine_Yamal_France_v_Spain_7.24.26-142.jpg
  - Harry_Kane_England_v_Ghana_23_June_2026-219_(cropped).jpg
  - Desire_Doue_France_v_Norway_26_June_26-032.jpg
- Антон Зайцев, CC BY-SA 3.0: Mattia_Zaccagni_2021.jpg
- Bryan Berlin, CC BY-SA 4.0: David_Raya_Argentina_v_Spain_19_July_2026-003_(cropped).jpg (escudo e estrela apagados)
- Carlo Bruil Fotografie, CC BY 2.0: Jeffrey_de_Lange.jpg (escudo apagado)
- Timmy96, CC0: Christos_Mandas_09052026_(5).jpg
- LawEnthusiast, CC BY-SA 4.0: Arda_Güler_2025_(cropped).jpg
