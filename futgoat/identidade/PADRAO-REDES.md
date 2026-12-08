# Padrão das redes para o Futgoat (TikTok e Instagram Reels) — v1, 26/11/2026

Aviso: os números abaixo vêm de guias e blogs de ferramentas de 2026, não de documentação oficial das plataformas, e eles divergem entre si. Use como ponto de partida e **confira na pré-visualização do app e nas métricas do canal**. Onde não achei evidência, está escrito.

## Formato
- Vídeo vertical 1080×1920 (9:16), 30 fps.
- Foto de perfil: Instagram guarda 320×320 e mostra a ~110 px; TikTok mostra a ~200 px. Subir **400×400 ou mais**, quadrada, com o essencial no centro (corte circular).
- Capa de Reel: subir 1080×1920, mas a grade do perfil do Instagram agora mostra **3:4 (1080×1440)**, cortando ~240 px em cima e embaixo. Manter título, tag e logo na faixa central (~y 390 a 1530).

## Zona segura (1080×1920)
- Embaixo: a interface do TikTok (legenda, @, som) ocupa de 320 a 480 px, conforme o guia. Usar o mais conservador: **nada importante abaixo de y ≈ 1440**.
- Direita: botões ocupam de 120 a 173 px: **margem de 180 px à direita** em textos e etiquetas.
- Em cima: ~110 a 135 px livres.
- Legenda do vídeo (texto na tela) na faixa y 1340 a 1440 (a do canal anterior ia até 1480, no limite).
- Cada guia dá números diferentes: sempre testar com uma pré-visualização.

## Duração e gancho
- As duas plataformas decidem nos primeiros ~1,5 a 3 s. Os guias recomendam **texto grande e movimento já no primeiro quadro**.
- Duração: guias falam em 21 a 34 s (maior taxa de conclusão) e 31 a 60 s (mais tempo total assistido); 30 a 90 s para conteúdo educativo. Meta do Futgoat: **30 a 60 s na maioria dos vídeos**, até ~90 s só quando o tema pedir.
- **Vinheta com logo no início:** não achei evidência de que prejudique, mas ela gasta de 1 a 2 s do período em que o espectador decide ficar. Recomendação: **sem vinheta no começo**; o logo entra como marca pequena e a vinheta curta (≤ 1 s) fica no fim.

## O que não existe nesta lista
- Dado de qual paleta, nome ou logo performa melhor: não achei fonte confiável. Essas escolhas são julgamento de design; o teste real é postar e olhar a retenção.

## Fontes consultadas
Guias de tamanho e zona segura do Instagram e do TikTok de 2026 (Hopper HQ, Influencer Marketing Hub, Linearity, Adaptlypost, Quso, Metricool, Socialk.it), e análises de gancho e duração (Opus Pro, Buffer, Nestscale). Todas são secundárias.

## Posição e olhar do Goat (mascote)
- O Goat sempre olha para dentro do quadro. No canto inferior esquerdo, fica virado para a direita; no canto inferior direito, virado para a esquerda (imagem espelhada). A arte original olha para a direita.

## Abertura (intro) de todo vídeo
- Todo vídeo do Futgoat começa com a vinheta de 1,3 s (logo redondo, FUTGOAT e "O MELHOR DO FUTEBOL" em fundo grafite, com o mesmo som da vinheta do final), que sai por uma placa grafite com fio dourado, e só depois entra a voz, a música e o conteúdo. Referência de implementação: `films/futgoat-lendas-yaya/main.js` (`vinDraw`, `INTRO`) e `mix.py`.
- A música entra junto com a voz (0,4 s antes), nunca durante a vinheta.
- Os vídeos já publicados não são refeitos por isso, só os novos.
