"""Futgoat · Corrida pela Bola de Ouro — cálculo da edição (METODOLOGIA-BOLA-DE-OURO.md).

Uso: python3 -I calc.py <pasta_dados> <data_inicio> <data_fim> <saida.json>
<pasta_dados> tem p/<id>.json (dados de jogador do FotMob) e l<liga>.html (páginas de liga do FotMob).

Tudo o que é decisão do Goat (valor das competições, jogos importantes, multiplicadores) está
nas tabelas no topo, para ser auditado e mantido igual entre as edições.
"""
import json, re, sys, glob, math, datetime, collections

DADOS, INI, FIM, SAIDA = sys.argv[1:5]

# ---------- decisões fixas da edição (não mudar depois de ver quem se beneficia) ----------
EXCLUIDAS = ("Friendl",)  # amistosos de clube e de seleção
# Supercopas: decisão do dono do quadro (06/12/2026), relevância pequena demais. Não valem título (C2)
# e o jogo conta como partida normal no C1 (sem multiplicador de final). Vale para todos os jogadores.
SUPERCOPAS = ("UEFA Super Cup", "Community Shield", "Super Cup", "Trophée des Champions", "Supercopa de España", "Supercoppa")
# Valor das competições para o C2 (definido antes de saber quem ganha). Supercopas não entram.
# Fixado em 06/12/2026, antes de qualquer decisão da temporada 2026/27 (prestígio 30, participantes 30,
# competitividade 25, calendário 15). Supercopas não entram.
VALOR_COMPETICAO = {
    "Champions League": 100, "World Cup": 100, "EURO": 95, "Copa América": 90,
    "Premier League": 88, "LaLiga": 86, "Bundesliga": 82, "Serie A": 82, "Ligue 1": 77,
    "Europa League": 70, "UEFA Nations League A": 65, "Conference League": 55,
    "FA Cup": 60, "Copa del Rey": 58, "DFB Pokal": 58, "Coppa Italia": 58, "Coupe de France": 52, "EFL Cup": 42,
}
# Campanha em andamento nas ligas de pontos corridos (regra de 06/12/2026): crédito provisório que cresce a cada rodada.
#   chance = líder: 0,5 + 0,5 × min(1, vantagem/9) · demais: 0,5 × max(0, 1 − atraso/9)   (9 pontos = 3 jogos)
#   R_provisório = chance × (rodadas jogadas / total de rodadas)
# Ao fim da liga, o provisório é trocado pelo resultado real (campeão 1,00, vice 0,25).
LIGAS_PONTOS = {"47": "Premier League", "87": "LaLiga", "54": "Bundesliga", "55": "Serie A", "53": "Ligue 1"}
JANELA_PONTOS = 9
COPAS_MATA_MATA = ("DFB Pokal", "EFL Cup", "Coppa Italia", "Copa del Rey", "Coupe de France", "FA Cup")
QUALIF_MATA_MATA = ("Qualification",)  # preliminares europeias em mata-mata (não seleções)
CLASSICOS = [("Barcelona", "Real Madrid"), ("Real Madrid", "Atlético Madrid"), ("Barcelona", "Espanyol"),
             ("Sevilla", "Real Betis"), ("Arsenal", "Tottenham Hotspur"), ("Manchester City", "Manchester United"),
             ("Liverpool", "Everton"), ("Liverpool", "Manchester United"), ("Inter", "Milan"), ("Roma", "Lazio"),
             ("Juventus", "Inter"), ("Juventus", "Torino"), ("Bayern München", "Borussia Dortmund"),
             ("Borussia Dortmund", "Schalke 04"), ("Paris Saint-Germain", "Marseille"), ("Lens", "Lille"),
             ("Lyon", "Saint-Étienne")]
SELECOES_FORTES = {"Spain", "Argentina", "France", "England", "Brazil", "Portugal", "Netherlands",
                   "Germany", "Belgium", "Croatia", "Italy"}
LIGAS_TOPO = {"47": 6, "87": 6, "54": 6, "55": 6, "53": 6, "42": 8}  # quantos do topo da tabela contam como "forte"

FUNCAO = {"Striker": "centroavante", "Right Winger": "ponta", "Left Winger": "ponta",
          "Attacking Midfielder": "meia_ofensivo", "Central Midfielder": "meio_central",
          "Defensive Midfielder": "volante", "Left Back": "lateral", "Right Back": "lateral",
          "Left Wing-Back": "lateral", "Right Wing-Back": "lateral", "Center Back": "zagueiro", "Keeper": "goleiro"}
# famílias -> itens do FotMob (percentis contra a mesma posição na liga; negativos já vêm invertidos)
FAMILIAS = {
    "gols": ["Goals", "xG excl. penalty", "Shots"],
    "eficiencia": ["xGOT", "Shots on target", "Dribbles success rate", "Pass accuracy"],
    "criacao": ["Assists", "xA", "Chances created", "Big chances created"],
    "progressao": ["Line-breaking passes", "Dribbles", "Accurate long balls"],
    "dribles": ["Dribbles", "Dribbles success rate"],
    "cruzamentos": ["Successful crosses", "Cross accuracy", "Chances created"],
    "retencao": ["Accurate passes", "Pass accuracy", "Dispossessed", "Touches"],
    "presenca": ["Touches in opposition box", "Fouls won", "Penalties awarded"],
    "pressao_def": ["Defensive actions", "Recoveries", "Possession won final 3rd", "Tackles", "Interceptions"],
    "duelos": ["Duels won", "Duels won %", "Tackles", "Interceptions"],
    "aereos": ["Aerials won", "Aerials won %"],
    "intercep": ["Interceptions", "Blocked scoring attempt", "Clearances"],
    "erros": ["Dribbled past", "Dispossessed", "Fouls committed"],
    "part_of": ["Goals", "Assists", "Chances created", "Touches in opposition box"],
    "construcao": ["Accurate passes", "Line-breaking passes", "Accurate long balls", "Long ball accuracy"],
    "gk_defesa": ["Saves", "Save percentage", "Goals prevented"],
    "gk_distrib": ["Accurate passes", "Pass accuracy", "Accurate long balls", "Long ball accuracy"],
    "gk_area": ["High claims"], "gk_libero": ["Acted as sweeper"], "gk_erros": ["Error led to goal"],
    "gk_especial": ["Penalty saves", "Penalty saves %"],
}
MATRIZ = {
    "centroavante": {"gols": 30, "eficiencia": 20, "criacao": 15, "presenca": 15, "pressao_def": 10, "retencao": 10},
    "ponta": {"gols": 20, "dribles": 20, "criacao": 20, "cruzamentos": 15, "eficiencia": 10, "pressao_def": 10, "retencao": 5},
    "meia_ofensivo": {"criacao": 20, "progressao": 20, "part_of": 15, "eficiencia": 15, "retencao": 15, "pressao_def": 15},
    "meio_central": {"progressao": 25, "criacao": 20, "retencao": 20, "pressao_def": 15, "part_of": 10, "eficiencia": 10},
    "volante": {"pressao_def": 30, "construcao": 25, "retencao": 20, "duelos": 15, "part_of": 10},
    "lateral": {"pressao_def": 20, "progressao": 20, "cruzamentos": 20, "duelos": 15, "part_of": 15, "erros": 10},
    "zagueiro": {"duelos": 25, "aereos": 20, "construcao": 20, "intercep": 15, "erros": 10, "part_of": 10},
    "goleiro": {"gk_defesa": 40, "gk_distrib": 20, "gk_area": 15, "gk_libero": 10, "gk_erros": 10, "gk_especial": 5},
}
# Regra de 14/12/2026 (decisão do dono do quadro): a Bola de Ouro premia quem joga do meio para a frente.
# Goleiro sai do ranking principal e ganha um ranking próprio (mesma conta, só entre goleiros).
# Defensor continua valendo, mas com fator de posição na nota geral: entrar no top 10 fica muito difícil, não impossível.
FATOR_POSICAO = {"lateral": 0.96, "zagueiro": 0.94}   # demais funções de linha: 1,00
MINUTOS_MINIMOS = 900   # menos que isso no período: aparece no fim da lista, sem posição no ranking (mesma regra para todos)
TAXA = re.compile(r"%|accuracy|rate|Save percentage", re.I)


def page(path):
    h = open(path).read()
    return json.loads(re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', h, re.S).group(1))["props"]["pageProps"]


# times fortes: topo atual de cada liga grande + topo da fase de liga da Champions
FORTES, TABELAS, TABELA_COMPLETA = set(), {}, {}
for lg, k in LIGAS_TOPO.items():
    t = page(f"{DADOS}/l{lg}.html")["table"][0]["data"]
    tb = t["table"] if "table" in t and t["table"] else t["tables"][0]["table"]
    rows = tb["all"]
    TABELAS[t["leagueName"]] = [(r["idx"], r["name"], r["pts"], r.get("played")) for r in rows[:k]]
    FORTES |= {r["name"] for r in rows[:k]}
    if lg in LIGAS_PONTOS:
        TABELA_COMPLETA[t["leagueName"]] = {"total_rodadas": 2 * (len(rows) - 1),
                                            "linhas": [(r["idx"], r["name"], r["pts"], r.get("played")) for r in rows]}


def classico(a, b):
    return any({a, b} == {x, y} for x, y in CLASSICOS)


def classificar(m):
    lg, opp, me = m["leagueName"], m["opponentTeamName"], m["teamName"]
    if any(lg == k or lg.startswith(k) for k in SUPERCOPAS):
        return "normal", 1.00, "supercopa (conta como jogo normal)"
    if lg in COPAS_MATA_MATA:
        return "decisiva", (1.10 if opp in FORTES else 1.00), "mata-mata de copa nacional"
    if any(q in lg for q in QUALIF_MATA_MATA) and "Nations" not in lg and "Africa" not in lg and "World Cup" not in lg:
        return "decisiva", 1.10, "preliminar europeia (mata-mata)"
    if classico(me, opp):
        return "importante", 1.00, "clássico"
    if opp in FORTES:
        return "importante", 1.00, "adversário do topo"
    if opp in SELECOES_FORTES:
        return "importante", 1.00, "seleção de elite"
    return "normal", 1.00, ""


def wmean(xs):
    s = sum(w for _, w in xs)
    return sum(v * w for v, w in xs) / s if s else None


def c1(jogos):
    A = [(j["nota"], j["w"]) for j in jogos if j["tipo"] == "normal"]
    Dl = [(j["nota"], j["w"] * j["mult"]) for j in jogos if j["tipo"] != "normal"]
    a, d = wmean(A), wmean(Dl)
    if a is None:
        a = d
    n = sum(w for _, w in Dl) / 90
    dadj = a if d is None else (n * d + 3 * a) / (n + 3)
    return 0.40 * a + 0.60 * dadj, {"A": a, "D": d, "n": n, "D_ajustado": dadj, "jogos_normais": len(A), "jogos_imp_dec": len(Dl)}


def c3(jogos):
    sem = collections.defaultdict(list)
    for j in jogos:
        y, w, _ = datetime.date.fromisoformat(j["data"]).isocalendar()
        sem[(y, w)].append((j["nota"], j["w"]))
    semanas = sorted(sem)
    notas = [(wmean(sem[s]), min(90, sum(w for _, w in sem[s]))) for s in semanas]
    m = wmean(notas)
    sd = math.sqrt(sum(w * (v - m) ** 2 for v, w in notas) / sum(w for _, w in notas))
    E = max(0, 100 - 2.5 * sd)
    F = wmean([(0 if v <= 60 else 100 if v >= 75 else (v - 60) / 15 * 100, w) for v, w in notas])
    seq = best = 0
    for v, _ in notas:  # semanas sem jogo não entram (nem quebram, nem contam)
        seq = seq + 1 if v < 65 else 0
        best = max(best, seq)
    Q = {0: 100, 1: 100, 2: 85, 3: 70, 4: 55}.get(best, 40)
    return 0.35 * E + 0.45 * F + 0.20 * Q, {"semanas": len(notas), "media_semanal": m, "desvio": sd, "E": E, "F": F,
                                            "pior_sequencia_abaixo_65": best, "Q": Q}


def c2(d, jogos_todos):
    ganhos = []
    for t in (d.get("trophies") or {}).get("playerTrophies") or []:
        for tt in t["tournaments"]:
            for s in tt["seasonsWon"] + tt["seasonsRunnerUp"]:
                if not ("2026/2027" in s or s.strip() == "2027"):
                    continue
                nome = tt["leagueName"]
                if nome not in VALOR_COMPETICAO:
                    continue  # supercopas e competições sem valor definido não pontuam
                V = VALOR_COMPETICAO[nome]
                R = 1.0 if s in tt["seasonsWon"] else 0.25
                jg = [m for m in jogos_todos if m["leagueName"] == nome and m["teamName"] == t["teamName"]]
                mins = sum(m.get("minutesPlayed") or 0 for m in jg)
                jogou = 1 if mins > 0 else 0
                Q = 0.6 * min(1, mins / 90) + 0.4 * jogou
                P = Q ** 1.2
                ganhos.append({"competicao": nome, "time": t["teamName"], "resultado": "campeão" if R == 1 else "vice",
                               "V": V, "R": R, "D": 1.00, "minutos": mins, "Q": round(Q, 3), "P": round(P, 3),
                               "S": V * R * 1.00 * P})
    # campanha em andamento na liga do jogador
    liga = (d.get("mainLeague") or {}).get("leagueName")
    tab = TABELA_COMPLETA.get(liga)
    time = d["primaryTeam"]["teamName"]
    if tab and not any(g["competicao"] == liga for g in ganhos):
        linhas = tab["linhas"]
        lin = next((l for l in linhas if l[1] == time), None)
        if lin:
            pos, _, pts, jog = lin
            lider_pts, seg_pts = linhas[0][2], linhas[1][2]
            if pos == 1:
                chance = 0.5 + 0.5 * min(1, (pts - seg_pts) / JANELA_PONTOS)
            else:
                chance = 0.5 * max(0, 1 - (lider_pts - pts) / JANELA_PONTOS)
            fase = jog / tab["total_rodadas"]
            jl = [m for m in jogos_todos if m["leagueName"] == liga and m["teamName"] == time]
            mins = sum(m.get("minutesPlayed") or 0 for m in jl)
            apps = sum(1 for m in jl if (m.get("minutesPlayed") or 0) > 0)
            Q = 0.6 * min(1, mins / (jog * 90)) + 0.4 * min(1, apps / jog)
            V = VALOR_COMPETICAO[liga]
            R = chance * fase
            ganhos.append({"competicao": liga, "time": time, "resultado": f"em andamento: {pos}º, {pts} pts, "
                           f"{'vantagem' if pos == 1 else 'atraso'} {abs(pts - (seg_pts if pos == 1 else lider_pts))}",
                           "V": V, "chance": round(chance, 3), "fase": round(fase, 3), "R": round(R, 3), "D": 1.00,
                           "minutos": mins, "jogos": apps, "jogos_time": jog, "Q": round(Q, 3), "P": round(Q ** 1.2, 3),
                           "S": V * R * Q ** 1.2, "provisorio": True})
    menores = min(30, sum(g["S"] for g in ganhos if g["V"] < 40))
    S = menores + sum(g["S"] for g in ganhos if g["V"] >= 40)
    return 100 * (1 - math.exp(-S / 80)), {"S": S, "conquistas": ganhos}


def c4(d, funcao):
    stats = {}
    for g in (d.get("firstSeasonStats") or {}).get("statsSection", {}).get("items", []):
        for it in g.get("items", []):
            if "percentileRank" in it:
                stats.setdefault(it["title"], it)
    ml = {s["title"]: s["value"] for s in (d.get("mainLeague") or {}).get("stats", [])}
    mins = ml.get("Minutes played") or 0
    wp, wt = (0.7, 0.3) if mins < 900 else (0.6, 0.4) if mins < 1800 else (0.5, 0.5)

    def nota_item(t):
        it = stats.get(t)
        if not it:
            return None
        if TAXA.search(t):
            return it["percentileRank"]
        return wp * it.get("percentileRankPer90", it["percentileRank"]) + wt * it["percentileRank"]

    fams, ausentes = {}, []
    for fam, peso in MATRIZ[funcao].items():
        vs = [v for v in (nota_item(t) for t in FAMILIAS[fam]) if v is not None]
        if vs:
            fams[fam] = (sum(vs) / len(vs), peso)
        else:
            ausentes.append(fam)
    if not fams:
        return None, {"minutos_liga": mins, "ausentes": ausentes}
    bruta = sum(v * p for v, p in fams.values()) / sum(p for _, p in fams.values())
    R = min(1, mins / 900)
    return 50 + R * (bruta - 50), {"liga": (d.get("mainLeague") or {}).get("leagueName"), "minutos_liga": mins,
                                   "bruta": bruta, "R": R, "familias": {k: round(v, 1) for k, (v, _) in fams.items()},
                                   "ausentes": ausentes}


saida = []
for f in sorted(glob.glob(f"{DADOS}/p/*.json")):
    d = json.load(open(f))
    pos = d["positionDescription"]["primaryPosition"]["label"]
    funcao = FUNCAO.get(pos, "meia_ofensivo")
    todos = [m for m in d["recentMatches"] if INI <= m["matchDate"]["utcTime"][:10] <= FIM]
    oficiais = [m for m in todos if not any(x in m["leagueName"] for x in EXCLUIDAS)]
    jogos, vermelhos, sem_nota = [], [], 0
    for m in oficiais:
        mins = m.get("minutesPlayed") or 0
        if m.get("redCards"):
            vermelhos.append(f'{m["matchDate"]["utcTime"][:10]} {m["teamName"]} x {m["opponentTeamName"]} ({m["leagueName"]})')
        if mins <= 0:
            continue
        r = (m.get("ratingProps") or {}).get("rating")
        if not r:
            sem_nota += 1
            continue
        tipo, mult, porque = classificar(m)
        jogos.append({"data": m["matchDate"]["utcTime"][:10], "comp": m["leagueName"], "adv": m["opponentTeamName"],
                      "placar": f'{m["homeScore"]}-{m["awayScore"]}', "casa": m["isHomeTeam"], "min": mins,
                      "nota": float(r) * 10, "w": min(mins, 120), "tipo": tipo, "mult": mult, "motivo": porque,
                      "gols": m.get("goals", 0), "assist": m.get("assists", 0)})
    if not jogos:
        continue
    C1, i1 = c1(jogos)
    C2, i2 = c2(d, oficiais)
    C3, i3 = c3(jogos)
    C4, i4 = c4(d, funcao)
    C5 = 100.0  # sem penalização sem prova; vermelhos ficam listados para conferência
    C4u = C4 if C4 is not None else 50.0
    RB_base = 0.35 * C1 + 0.25 * C2 + 0.20 * C3 + 0.15 * C4u + 0.05 * C5
    fator = 1.0 if funcao == "goleiro" else FATOR_POSICAO.get(funcao, 1.0)
    RB = RB_base * fator
    conf = "média"
    if i3["semanas"] < 6 or i4.get("minutos_liga", 0) < 900 or C4 is None:
        conf = "baixa"
    inj = d.get("injuryInformation")
    saida.append({"id": d["id"], "nome": d["name"], "time": d["primaryTeam"]["teamName"], "posicao": pos, "funcao": funcao,
                  "C1": C1, "C2": C2, "C3": C3, "C4": C4, "C5": C5, "RB_base": RB_base, "fator_posicao": fator, "RB": RB, "confianca": conf,
                  "lesao": (inj or {}).get("name"), "retorno": ((inj or {}).get("expectedReturn") or {}).get("expectedReturnFallback"),
                  "vermelhos": vermelhos, "jogos_sem_nota": sem_nota, "jogos_avaliados": len(jogos),
                  "minutos": sum(j["min"] for j in jogos), "gols": sum(j["gols"] or 0 for j in jogos),
                  "assist": sum(j["assist"] or 0 for j in jogos), "c1": i1, "c2": i2, "c3": i3, "c4": i4,
                  "jogos": jogos})

for x in saida: x["elegivel"] = x["minutos"] >= MINUTOS_MINIMOS
saida.sort(key=lambda x: (x["elegivel"], round(x["RB"], 2), x["C1"], x["C2"], x["C3"], x["C4"] or 0, x["C5"]), reverse=True)
goleiros = [x for x in saida if x["funcao"] == "goleiro"]
saida = [x for x in saida if x["funcao"] != "goleiro"]
json.dump({"periodo": [INI, FIM], "fortes": sorted(FORTES), "tabelas": TABELAS, "tabelas_ligas": TABELA_COMPLETA, "candidatos": saida,
           "goleiros": goleiros}, open(SAIDA, "w"), ensure_ascii=False, indent=1)
for titulo, lista in (("RANKING PRINCIPAL (jogadores de linha)", saida), ("RANKING DE GOLEIROS", goleiros)):
  print("==", titulo)
  for i, x in enumerate(lista, 1):
    print(f'{i if x["elegivel"] else "--":>2} {x["nome"][:20]:20s} {x["funcao"][:4]} x{x["fator_posicao"]:.2f} {x["time"][:16]:16s} C1 {x["C1"]:6.2f} C2 {x["C2"]:6.2f} C3 {x["C3"]:6.2f} '
          f'C4 {(x["C4"] or 0):6.2f} C5 {x["C5"]:6.2f} | RB {x["RB"]:6.2f} | {x["confianca"]} | jogos {x["jogos_avaliados"]} '
          f'sem {x["c3"]["semanas"]} {x["gols"]}g {x["assist"]}a {"LESÃO " + str(x["retorno"]) if x["lesao"] else ""} {x["vermelhos"] or ""}')
