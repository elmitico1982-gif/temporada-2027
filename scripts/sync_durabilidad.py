#!/usr/bin/env python3
"""v163 (E1) + v164 (E4) - genera <SALIDA>/durabilidad.json.

Por cada salida de bici con medidor de potencia calcula, desde la serie de vatios de Intervals, la mejor potencia media:
  f  en toda la salida («fresca»): 1, 5, 20 y 60 min
  k  de 5 y 20 min empezando despues de haber acumulado 1000, 1500, 2000 y 2500 kJ en esa misma salida
Por salida guarda ademas `mv` (segundos en movimiento), `nd` (salidas de bici ese dia) y `dur5`:'B' si el nombre lleva «DUR5 B» (v236).
Ademas guarda `pesos` {fecha: kg} del wellness de Intervals (para W/kg con el peso de cada fecha).
No usa las curvas «tras kJ» de Intervals (dependen de umbrales del atleta, hoy sin configurar). Solo libreria estandar; solo lectura en Intervals.

Tiempo: rejilla de segundos reales; los huecos (pausas, autopausa) cuentan como 0 W, asi un esfuerzo no puede saltarse una parada.
Historico: la primera ejecucion mira DIAS_HIST dias atras y lee como mucho MAX_SERIES salidas por ejecucion (de la mas reciente a la mas antigua);
las siguientes completan el resto. Lo ya calculado no se vuelve a pedir, salvo los ultimos REFRESCO dias o si cambia ALGO.
Un fallo nunca borra lo ya guardado. Variables: INTERVALS_API_KEY, INTERVALS_ATHLETE_ID, SALIDA, MAX_SERIES.
"""
import base64, json, os, time, urllib.error, urllib.parse, urllib.request
from datetime import date, datetime, timedelta
from itertools import accumulate
from zoneinfo import ZoneInfo

BASE = "https://intervals.icu/api/v1"
KEY = os.environ.get("INTERVALS_API_KEY", "")
ATH = os.environ.get("INTERVALS_ATHLETE_ID", "0") or "0"
OUT = os.environ.get("SALIDA", "docs/datos")
TZ = ZoneInfo("Europe/Madrid")
ALGO = 2                 # subir si cambia el calculo: se recalcula todo poco a poco (2 = frescas de 1 y 60 min)
DIAS_HIST = 730
REFRESCO = 7
REFRESCO_PESO = 30
MAX_SERIES = int(os.environ.get("MAX_SERIES") or 150)
DURS = (300, 1200)
DURS_F = (60, 300, 1200, 3600)
UMBRALES = (1000, 1500, 2000, 2500)
MIN_SEG = 1800
W_MAX = 2000             # por encima se considera un pico erroneo y cuenta como 0
TIPOS = {"Ride", "GravelRide", "MountainBikeRide", "VirtualRide"}
NOMBRE = "durabilidad.json"
WARN = []


class ErrorAPI(Exception):
    pass


def get(path, params=None, tries=5):
    url = BASE + path + ("?" + urllib.parse.urlencode(params) if params else "")
    auth = base64.b64encode(f"API_KEY:{KEY}".encode()).decode()
    req = urllib.request.Request(url, headers={"Authorization": "Basic " + auth, "User-Agent": "temporada-2027/1.0", "Accept": "application/json"})
    for i in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504) and i < tries - 1:
                time.sleep(2 ** (i + 1)); continue
            raise ErrorAPI(f"HTTP {e.code} en {path}")
        except (urllib.error.URLError, TimeoutError, ValueError):
            if i < tries - 1:
                time.sleep(2 ** (i + 1)); continue
            raise ErrorAPI(f"sin respuesta valida en {path}")


def num(v):
    try:
        return None if v is None or v == "" else float(v)
    except (TypeError, ValueError):
        return None


def rejilla(tiempo, vatios):
    """Lista de vatios por segundo real desde el primer dato. None si la serie no sirve."""
    if not tiempo or not vatios:
        return None
    t0 = int(tiempo[0])
    n = int(tiempo[-1]) - t0 + 1
    if n <= 0 or n > 48 * 3600:
        return None
    g = [0] * n
    for t, w in zip(tiempo, vatios):
        i = int(t) - t0
        if 0 <= i < n and w is not None and 0 < w <= W_MAX:
            g[i] = w
    return g


def mejor(P, d, ini=0):
    """Mejor potencia media de d segundos empezando en ini o despues (P = suma acumulada con un 0 delante)."""
    if len(P) - 1 - ini < d:
        return None
    return round(max(b - a for a, b in zip(P[ini:len(P) - d], P[ini + d:])) / d)


def marcas(g):
    """(kJ totales, fresca{seg: W}, tras{kJ: {seg: W}})"""
    P = list(accumulate(g, initial=0))
    f = {str(d): mejor(P, d) for d in DURS_F}
    f = {a: b for a, b in f.items() if b is not None}
    k, i = {}, 0
    for u in UMBRALES:
        while i < len(P) and P[i] < u * 1000:
            i += 1
        if i >= len(P):
            break
        x = {str(d): mejor(P, d, i) for d in DURS}
        x = {a: b for a, b in x.items() if b is not None}
        if x:
            k[str(u)] = x
    return round(P[-1] / 1000), f, k


def series(aid):
    d = get(f"/activity/{aid}/streams.json", {"types": "time,watts"})
    m = {s.get("type"): s.get("data") for s in d if isinstance(s, dict)}
    return m.get("time"), m.get("watts")


def valida(a):
    return (a.get("type") in TIPOS and a.get("start_date_local") and (num(a.get("moving_time")) or 0) >= MIN_SEG
            and (num(a.get("icu_joules")) or 0) > 0 and a.get("device_watts") is True and not a.get("icu_ignore_power"))


def anotar(reg, acts):
    """v236: duracion, salidas del dia y marca DUR5 B desde el listado (sin pedir series)."""
    por_dia = {}
    for a in acts.values():
        if a.get("type") in TIPOS and a.get("start_date_local"):
            d = a["start_date_local"][:10]
            por_dia[d] = por_dia.get(d, 0) + 1
    for i, s in reg.items():
        a = acts.get(i)
        if not a:
            continue
        s["mv"] = round(num(a.get("moving_time")) or 0)
        s["nd"] = por_dia.get(s["fecha"], 1)
        if "DUR5 B" in str(a.get("name") or "").upper():
            s["dur5"] = "B"
        else:
            s.pop("dur5", None)


def leer_previo():
    try:
        with open(os.path.join(OUT, NOMBRE), encoding="utf-8") as f:
            j = json.load(f)
        return j if isinstance(j, dict) and j.get("tipo") == "durabilidad" else {}
    except (OSError, ValueError):
        return {}


def escribir(obj):
    os.makedirs(OUT, exist_ok=True)
    ruta = os.path.join(OUT, NOMBRE)
    with open(ruta + ".tmp", "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(ruta + ".tmp", ruta)


def listar(d0, d1):
    out, a = {}, d0
    while a <= d1:
        b = min(a + timedelta(days=29), d1)
        for x in get(f"/athlete/{ATH}/activities", {"oldest": a.isoformat(), "newest": b.isoformat()}):
            if x.get("id"):
                out[str(x["id"])] = x
        a = b + timedelta(days=1)
    return out


def leer_pesos(previo, desde, hoy):
    """{fecha: kg}. La primera vez pide todo el historico; despues, los ultimos REFRESCO_PESO dias. Si falla, conserva lo guardado."""
    guardados = previo.get("pesos")
    pesos = dict(guardados or {})
    d0 = hoy - timedelta(days=REFRESCO_PESO) if guardados else date.fromisoformat(desde) - timedelta(days=6)
    nuevos, a = {}, d0
    try:
        while a <= hoy:
            b = min(a + timedelta(days=59), hoy)
            for w in get(f"/athlete/{ATH}/wellness", {"oldest": a.isoformat(), "newest": b.isoformat()}):
                kg = num(w.get("weight"))
                if w.get("id") and kg and 35 < kg < 150:
                    nuevos[w["id"]] = round(kg, 2)
            a = b + timedelta(days=1)
    except ErrorAPI as e:
        WARN.append(f"pesos: {e}")
        return guardados
    pesos = {k: v for k, v in pesos.items() if k < d0.isoformat()}
    pesos.update(nuevos)
    return dict(sorted(pesos.items()))


def main():
    if not KEY:
        raise SystemExit("Falta INTERVALS_API_KEY")
    hoy = datetime.now(TZ).date()
    previo = leer_previo()
    reg = {str(s["id"]): s for s in previo.get("salidas") or [] if isinstance(s, dict) and s.get("id")}
    desde = previo.get("desde") or (hoy - timedelta(days=DIAS_HIST)).isoformat()
    completo = previo.get("pendientes") != 0 or previo.get("algo") != ALGO or any("mv" not in s for s in reg.values())
    d0 = date.fromisoformat(desde) if completo else hoy - timedelta(days=30)
    acts = listar(d0, hoy)   # si falla el listado no se toca el archivo (ErrorAPI sale del programa)

    # salidas borradas o descartadas en Intervals dentro del rango listado (no si el listado llega vacio)
    if acts:
        for i in [i for i, s in reg.items() if s["fecha"] >= d0.isoformat() and (i not in acts or not valida(acts[i]))]:
            del reg[i]

    corte = (hoy - timedelta(days=REFRESCO)).isoformat()
    cola = sorted((a for a in acts.values() if valida(a)
                   and (str(a["id"]) not in reg or reg[str(a["id"])].get("v") != ALGO or a["start_date_local"][:10] >= corte)),
                  key=lambda a: a["start_date_local"], reverse=True)
    leidas = fallos = seguidos = 0
    for a in cola[:MAX_SERIES]:
        aid = str(a["id"])
        try:
            g = rejilla(*series(aid))
        except ErrorAPI as e:
            fallos += 1; seguidos += 1
            WARN.append(f"{aid}: {e}")
            if seguidos >= 3:
                break
            continue
        seguidos = 0; leidas += 1
        s = {"id": aid, "fecha": a["start_date_local"][:10], "v": ALGO, "ftp": num(a.get("icu_ftp")),
             "rodillo": 1 if (a.get("trainer") or a.get("type") == "VirtualRide") else 0}
        if g:
            s["kj"], s["f"], s["k"] = marcas(g)
            s["kj_icu"] = round(num(a.get("icu_joules")) / 1000)
        reg[aid] = s
        time.sleep(0.2)

    anotar(reg, acts)
    pesos = leer_pesos(previo, desde, hoy)
    pend = sum(1 for a in acts.values() if valida(a) and reg.get(str(a["id"]), {}).get("v") != ALGO)
    salidas = sorted(reg.values(), key=lambda s: (s["fecha"], s["id"]))
    # control del calculo: los kJ sumados desde la serie frente a los de Intervals
    dif = [s for s in salidas if s.get("kj_icu") and abs(s["kj"] - s["kj_icu"]) > max(20, .03 * s["kj_icu"])]
    obj = {"tipo": "durabilidad", "version": 1, "algo": ALGO, "actualizado": hoy.isoformat(), "desde": desde,
           "umbrales": list(UMBRALES), "pendientes": pend, "descuadres_kj": len(dif), "avisos": WARN[:5], "salidas": salidas}
    if pesos is not None:
        obj["pesos"] = pesos
    escribir(obj)
    print(json.dumps({"salidas": len(salidas), "leidas": leidas, "fallos": fallos, "pendientes": pend, "pesos": len(pesos or {}),
                      "descuadres_kj": [(s["fecha"], s["kj"], s["kj_icu"]) for s in dif[-10:]], "avisos": WARN[:5]}, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except ErrorAPI as e:
        raise SystemExit(f"Intervals: {e}. durabilidad.json no se toca")
