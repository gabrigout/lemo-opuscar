# Metodologia — Corrida pela Bola de Ouro masculina (quadro de domingo do Futgoat)

Ranking próprio do Goat. Não é reprodução da votação oficial da France Football.
Substitui os pesos antigos (50/45/30/20/5, total 150). A partir daqui a escala é 0 a 100.

**Regra fundamental:** critérios, fórmulas e pesos não mudam para favorecer ninguém. Todos são avaliados pelas mesmas regras.

## 1. Escopo e elegibilidade

- Só Bola de Ouro masculina.
- Antes de cada edição: conferir o regulamento oficial (France Football / Ballon d'Or), as datas exatas do período elegível e as competições internacionais incluídas. Não presumir que o período é igual ao da edição anterior.
- Contam partidas oficiais de clubes e seleções principais dentro do período. Não contam amistosos, pré-temporada, base ou jogos fora do período.
- Não limitar aos nomes famosos: procurar também candidatos emergentes.
- **Goleiro não entra no ranking principal** (regra de 14/12/2026). Tem ranking próprio, com a mesma conta, só entre goleiros. No vídeo de domingo aparece o top 3 de goleiros.
- Lista de candidatos: `futgoat/bola-de-ouro/candidatos.tsv`. Goleiros entram pelo top 3 de cada liga das 5 grandes e da Champions em jogos sem sofrer gol, gols evitados ou % de defesas (só clubes das 5 grandes ligas).
- Mínimo de 900 minutos no período para ter posição no ranking (vale para todos). Quem tem menos aparece no fim da lista, sem posição.

## 2. Pesos

- C1 Desempenho individual e jogos decisivos: 35%
- C2 Títulos do time: 25%
- C3 Regularidade: 20%
- C4 Números: 15%
- C5 Fair Play: 5%

RB = (0,35·C1 + 0,25·C2 + 0,20·C3 + 0,15·C4 + 0,05·C5) × fator de posição

**Fator de posição (regra de 14/12/2026):** a Bola de Ouro premia quem joga do meio para a frente. Atacantes, pontas, meias e volantes: 1,00. Laterais e alas: 0,96. Zagueiros: 0,94. Defensor continua valendo, mas para entrar no top 10 um zagueiro precisa de uma temporada perto da do 1º colocado. Goleiro não usa fator, porque tem ranking próprio.

Os pesos só podem mudar após auditoria com vários perfis de jogador, demonstração de distorção sistemática, registro da mudança e recálculo de todos.

## 3. C1 — Desempenho individual e jogos decisivos (35%)

**Nota por partida (0–100):** execução da função tática 30%, qualidade técnica e decisão 25%, influência na equipe 25%, ações positivas e negativas 20%. Avaliar pela posição e função; não privilegiar atacantes.

**Classificação da partida:** normal, importante (clássicos, confrontos diretos, jogos que mexem em título/classificação, jogos relevantes da fase de liga da Champions) ou decisiva (finais, semifinais, mata-mata, decisões de título, últimas rodadas que definem algo).

**Multiplicadores:** importante 1,00; decisiva 1,00–1,75
- 1,00–1,15 consequência relevante
- 1,16–1,35 grande consequência de classificação/eliminação
- 1,36–1,55 final ou decisão importante de título
- 1,56–1,75 consequência extraordinária (decisão de Copa do Mundo, título nacional direto)

O multiplicador vem do contexto, nunca da atuação. Registrar a justificativa.

**Fórmula:**
- A = média ponderada das partidas normais; D = média ponderada das importantes e decisivas.
- Peso por minutos (teto de 120 por jogo). n = amostra equivalente (minutos × multiplicadores).
- D ajustado = (n·D + 3·A) / (n + 3)
- C1 = 0,40·A + 0,60·D ajustado
- Sem jogos importantes/decisivos: D ajustado = A (provisório).

**Contexto:** derrota não implica nota baixa; vitória não salva atuação ruim; erro grave pesa; atuação dominante sem gol pode ser extraordinária; não contar o mesmo erro duas vezes; sem bônus isolado por gol ou assistência.

**Fontes de nota:** SofaScore, FotMob, Flashscore, WhoScored, BeSoccer. Normalizar escalas, usar a média como referência, investigar discrepâncias. Uma fonte só = provisório.

## 4. C2 — Títulos do time (25%)

- Todas as competições oficiais de clubes e seleções principais, **menos as supercopas** (decisão de 06/12/2026, ver Registro de alterações).
- Valor da competição Vᵢ (0–100), definido antes: prestígio 30%, qualidade dos participantes 30%, estrutura e competitividade 25%, relevância no calendário 15%. Faixas: 90–100 elite mundial; 75–89 grande nacional/continental; 55–74 grande relevância; 30–54 outras profissionais importantes; 10–29 menor expressão. Não mudar depois de saber quem ganhou.
- Resultado Rᵢ: campeão 1,00; vice 0,25; demais 0.
- Dificuldade Dᵢ: 0,95 / 1,00 / 1,05 / 1,10.
- Participação: Q = 0,60·(fração de minutos) + 0,40·(fração de partidas); Pᵢ = Q^1,2.
- Sᵢ = Vᵢ·Rᵢ·Dᵢ·Pᵢ; S = soma. Competições com V < 40 têm teto conjunto de 30 créditos.
- C2 = 100·(1 − e^(−S/80)), limitado a 0–100.
- Título não confirmado fica pendente. Não recontar gols ou atuações aqui.
- **Liga de pontos corridos em andamento (regra de 06/12/2026):** a campanha conta de forma provisória e é atualizada toda semana pela tabela.
  - chance = líder: 0,5 + 0,5 × min(1, vantagem ÷ 9) · demais: 0,5 × max(0, 1 − atraso ÷ 9). 9 pontos = 3 jogos; quem está a 9 ou mais do líder não pontua.
  - R provisório = chance × (rodadas jogadas ÷ total de rodadas).
  - Participação Q pelos minutos e jogos do jogador na liga, sobre os jogos do time.
  - Ao fim da liga, o provisório é trocado pelo resultado real (campeão 1,00, vice 0,25).
  - Champions, copas e outras competições de mata-mata só pontuam quando decididas.
- **Valores fixados em 06/12/2026, antes de qualquer decisão de 2026/27:** Champions e Copa do Mundo 100, Eurocopa 95, Copa América 90, Premier League 88, LaLiga 86, Bundesliga 82, Serie A 82, Ligue 1 77, Liga Europa 70, Liga das Nações A 65, FA Cup 60, Copa do Rei / DFB-Pokal / Coppa Italia 58, Conference League 55, Copa da França 52, Copa da Liga Inglesa 42.

## 5. C3 — Regularidade (20%)

- Nota semanal = média das partidas da semana (nota básica, sem multiplicador), peso por minutos com teto de 90. Semana sem jogo não é semana ruim.
- E (estabilidade) = max(0, 100 − 2,5·desvio-padrão ponderado das notas semanais).
- F (frequência de alto rendimento): por semana, ≤60 → 0; 60–75 → linear 0–100; ≥75 → 100. F = média ponderada.
- Q (resistência a quedas), maior sequência de semanas com nota < 65: 0 ou 1 → 100; 2 → 85; 3 → 70; 4 → 55; 5+ → 40.
- C3 = 0,35·E + 0,45·F + 0,20·Q
- Amostra: < 6 semanas = provisória baixa; 6–9 = intermediária; 10+ = consistente.
- Não penalizar lesão, suspensão ou semana sem jogo.

## 6. C4 — Números (15%)

- Volume × por 90: < 900 min → 70% por 90 / 30% total; 900–1.799 → 60/40; ≥ 1.800 → 50/50.
- Eficiência percentual: avaliar taxa e volume de tentativas separados.
- < 900 min: nota ajustada = 50 + R·(bruta − 50), R = min(1, minutos/900).
- Ausência de estatística não é zero.

**Matrizes por função**
- Centroavante: gols e finalizações 30, eficiência 20, criação e participação 15, movimentação 15, pressão/defesa 10, retenção 10.
- Ponta: gols 20, progressão e dribles 20, criação 20, cruzamentos/chances 15, eficiência 10, pressão/defesa 10, retenção 5.
- Meia ofensivo: criação 20, progressão 20, participação ofensiva 15, eficiência 15, distribuição/retenção 15, pressão/defesa 15.
- Meio-campista central: progressão 25, criação 20, distribuição/retenção 20, defesa 15, participação ofensiva 10, eficiência 10.
- Volante: recuperação/proteção 30, progressão/construção 25, distribuição/retenção 20, duelos/interceptações 15, participação ofensiva 10.
- Lateral/ala: defesa 20, progressão 20, criação/cruzamentos 20, duelos/recuperação 15, produção ofensiva 15, erros/posicionamento 10.
- Zagueiro: duelos defensivos 25, aéreos 20, construção 20, interceptações/bloqueios 15, controle de erros 10, participação ofensiva 10.
- Goleiro: defesas 40, distribuição 20, controle da área 15, goleiro-líbero 10, prevenção de erros 10, situações especiais 5.

Função real exercida; pode combinar matrizes.

**Normalização:** percentis 0–100 contra a mesma função, competições comparáveis e período equivalente. Ajuste de nível competitivo só com dado verificável, teto de ±5. Inverter métricas negativas. Não duplicar indicadores correlacionados (gols, conversão, xG).

**Fontes:** estatísticas oficiais, Opta (canais públicos), SofaScore, FotMob, Flashscore, WhoScored, BeSoccer, FBref, Understat.

## 7. C5 — Fair Play (5%)

C5 = max(0, min(100, 100 + bônus − penalizações))

- Falta tática / amarelo comum: 0
- Reclamação desrespeitosa: −2 a −5
- Falta desnecessariamente violenta: −3 a −6
- Reincidência antidesportiva: −4 a −8
- Simulação comprovada: −8 a −15
- Expulsão por impedir chance clara: −3 a −6
- Jogada violenta: −12 a −22
- Agressão, cusparada, violência deliberada: −25 a −40
- Discriminação, ameaça grave, conduta abusiva: −25 a −45

Reincidência: 2ª +25%, 3ª em diante +50%. Bônus por atitude exemplar compensa até 5 pontos de infrações menores, nunca violência ou discriminação. Só com prova (registro oficial, decisão disciplinar, imagem verificável, reportagem corroborada). Um episódio, uma penalização.

## 8. Fontes e confiabilidade

- Dados atualizados a cada edição; nada de dado velho como atual.
- Oficiais para resultados, classificações, títulos, datas, suspensões.
- Opta é uma origem só: plataformas que a reproduzem não são fontes independentes.
- Métrica ausente: procurar outra fonte, registrar a ausência, não inventar, não zerar, redistribuir peso só dentro da dimensão, registrar perda de confiança.
- Todo dado importante com fonte, data de consulta e justificativa.

## 9. Atualização semanal

1. Data atual e janela dos últimos 7 dias. 2. Último histórico registrado. 3. Partidas oficiais dos candidatos. 4. Novas fases, jogos importantes, decisões. 5. Notas e estatísticas. 6. Avaliar atuações. 7. Atualizar C1. 8. C2. 9. C3. 10. C4. 11. C5. 12. Recalcular. 13. Nota geral. 14. Comparar com a anterior. 15. Explicar mudanças.

A janela de 7 dias é para achar novidades; a pontuação é acumulada no período inteiro.

## 10. Auditoria

Antes de qualquer mudança estrutural, testar com atacante, ponta, meio, zagueiro, goleiro, campeão, craque sem título e jogador de muito número e pouca regularidade (testes hipotéticos). Mudança só com distorção sistemática, documentada e reaplicada a todos.

## 11. Confiança e desempate

- Confiança alta / média / baixa por candidato. Nota provisória aparece marcada.
- Critério incompleto: mostrar a contribuição conhecida e o intervalo possível, sem inventar.
- Desempate: C1, depois C2, C3, C4, C5. Duas casas decimais.

## 12. Relatório semanal

A. Resumo da semana · B. Ranking (posição, jogador, clube/seleção, C1–C5, nota geral, confiança) · C. Análise dos principais · D. Movimentações · E. Partidas da semana · F. Títulos e campanhas · G. Auditoria de fontes · H. Próximos fatores · I. Registro histórico + bloco de dados exportável.

O histórico de cada edição fica em `futgoat/bola-de-ouro/historico/AAAA-MM-DD.json`.

## 13. Regras absolutas

Nunca inventar estatística, nota de partida, título ou participação. Nunca usar popularidade. Nunca favorecer clube. Posição só pelo fator de posição da seção 2, igual para todos da mesma função. Nunca punir derrota automaticamente. Nunca confundir falta de dado com desempenho ruim. Nunca contar duas vezes. Nunca mudar peso por candidato. Sempre justificar, citar fonte, separar fato, estimativa e opinião, preservar histórico e sinalizar incerteza.

**Princípio final:** vence a temporada mais completa e extraordinária, não o mais famoso, o maior artilheiro ou o campeão mais recente.

## Registro de alterações

- **06/12/2026 — Supercopas fora.** Decisão do dono do quadro: a relevância é pequena demais. Supercopa da Europa, Community Shield, Supercopa da Alemanha, Supercopa da França, Supercopa da Espanha e Supercopa da Itália não valem título no C2, e o jogo conta como partida normal no C1 (sem multiplicador de final). Motivo verificado na edição 1: por serem os únicos títulos decididos até dezembro, as supercopas davam de 13 a 31 pontos de C2 (até 8 pontos na nota geral) e decidiam o topo do ranking. Recalculado para todos os 42 candidatos. Pesos inalterados.
- **06/12/2026 — Campanha das ligas conta.** Decisão do dono do quadro: as ligas mudam toda semana e a diferença de pontos tem que pesar. Criado o crédito provisório de liga em andamento (seção 4) e fixados os valores das competições. Recalculado para todos os 42 candidatos. Pesos inalterados.
- **14/12/2026 — Goleiro fora do ranking principal, ranking próprio de goleiros e fator de posição para defensores.** Decisão do dono do quadro: na Bola de Ouro de verdade, goleiro quase nunca ganha (só Yashin, em 1963), e o prêmio pesa muito mais para quem joga do meio para a frente. Distorção verificada na edição 2: o Mandas era 4º porque os números dele são comparados só com goleiros (85,64) e a Lazio lidera a Serie A. Mudanças: goleiros saem do ranking principal e ganham ranking próprio (top 3 no vídeo de domingo); a lista de goleiros passou de 7 para 33 por um critério fixo (seção 1); laterais e alas ×0,96 e zagueiros ×0,94 na nota geral; mínimo de 900 minutos para ter posição. Recalculado para todos com os dados de 13/12: o top 10 vira Yamal, Raphinha, Rodri, Zaccagni, Pedri, Ødegaard, Olise, Vitinha, Rice e Mbappé (Arda Güler 11º); defensor mais bem colocado: Mittelstädt, 24º. Top 3 de goleiros: Mandas, De Lange e Raya. Pesos inalterados. Vale a partir da edição 3 (20/12); o vídeo da semana 2 fica como foi publicado.
- **Vídeo da semana 3 (20/12):** o Goat conta no começo que o goleiro saiu do ranking principal e ganhou uma categoria própria, e o vídeo fecha a contagem com um cartão do top 3 de goleiros.
