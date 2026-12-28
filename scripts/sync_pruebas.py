#!/usr/bin/env python3
"""v215 - genera <SALIDA>/series/<id>.json: una serie ligera por salida, para la ficha de prueba.

Por cada salida de bici al aire libre de 1 h o mas, desde el inicio de temporada: hora real de inicio, totales y,
cada 100 m, segundos en movimiento acumulados, julios acumulados y altitud. SIN coordenadas.

Cada archivo se escribe una vez. Solo se vuelve a pedir la serie si cambian en Intervals los datos de la salida
(campo `sig`), y solo se reescribe si el contenido cambia. No toca ningun otro archivo de datos.
Solo libreria estandar; solo lectura en Intervals. Variables: INTERVALS_API_KEY, INTERVALS_ATHLETE_ID, SALIDA, MAX_SERIES.
"""
import base64, json, os, time, urllib.error, urllib.parse, urllib.request
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

BASE = "https://intervals.icu/api/v1"
KEY = os.environ.get("INTERVALS_API_KEY", "")
ATH = os.environ.get("INTERVALS_ATHLETE_ID", "0") or "0"
OUT = os.environ.get("SALIDA", "docs/datos")
TZ = ZoneInfo("Europe/Madrid")
TIPOS = {"Ride", "GravelRide", "MountainBikeRide"}
MIN_SEG = 3600
MAX_SERIES = int(os.environ.get("MAX_SERIES") or 30)   # por ejecucion; el resto, en las siguientes
PASO = 100               # metros
HUECO = 5                # s: un salto mayor entre muestras es una parada de la grabacion
V_MIN = 0.8              # m/s: por debajo se considera parado


class ErrorAPI(Exception):
    pass


def get(path, params=None, tries=4):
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


def entero(v):
    x = num(v)
    return None if x is None else int(round(x))


def inicio_temporada():
    try:
        with open(os.path.join(OUT, "config.json"), encoding="utf-8") as f:
            return date.fromisoformat(str(json.load(f).get("inicio_temporada")))
    except (OSError, ValueError, AttributeError):
        return date(2026, 11, 9)   # el mismo valor por defecto que sync_intervals.py


def serie(tiempo, distancia, vatios, altitud):
    """(mov_s, t, j, a): acumulados en cada multiplo de 100 m. j o a son None si no hay ese dato."""
    if not tiempo or not distancia or len(tiempo) != len(distancia):
        return 0, [], None, None
    n = len(tiempo)
    vatios = vatios if vatios and len(vatios) == n and any(v for v in vatios) else None
    altitud = altitud if altitud and len(altitud) == n and any(v is not None for v in altitud) else None
    t_ac, j_ac = 0.0, 0.0
    d_prev = num(distancia[0]) or 0.0
    alt = next((num(v) for v in altitud if v is not None), 0.0) if altitud else None
    t, j, a = [0], [0], [None if alt is None else round(alt * 10)]
    borde = PASO
    for i in range(1, n):
        dt = tiempo[i] - tiempo[i - 1]
        d = num(distancia[i])
        d = d_prev if d is None or d < d_prev else d
        dd = d - d_prev
        mueve = 0 < dt <= HUECO and dd >= V_MIN * dt
        dt_m = dt if mueve else 0
        dj = ((num(vatios[i]) or 0) if vatios else 0) * dt_m
        alt_i = num(altitud[i]) if altitud else None
        alt_i = alt if alt_i is None else alt_i
        while dd > 0 and borde <= d:
            f = (borde - d_prev) / dd
            t.append(round(t_ac + f * dt_m))
            j.append(round(j_ac + f * dj))
            a.append(None if alt is None else round((alt + f * (alt_i - alt)) * 10))
            borde += PASO
        t_ac += dt_m; j_ac += dj; d_prev = d; alt = alt_i
    return round(t_ac), t, (j if vatios else None), (a if altitud else None)


def firma(x):
    return "|".join(str(x.get(k)) for k in ("start_date_local", "moving_time", "elapsed_time", "distance", "icu_joules", "icu_weighted_avg_watts"))


def leer(ruta):
    try:
        with open(ruta, encoding="utf-8") as f:
            j = json.load(f)
        return j if isinstance(j, dict) else None
    except (OSError, ValueError):
        return None


def listar(d0, d1):
    out, a = {}, d0
    while a <= d1:
        b = min(a + timedelta(days=29), d1)
        for x in get(f"/athlete/{ATH}/activities", {"oldest": a.isoformat(), "newest": b.isoformat()}):
            if x.get("id") and x.get("start_date_local"):
                out[str(x["id"])] = x
        a = b + timedelta(days=1)
    return out


def streams(aid):
    d = get(f"/activity/{aid}/streams.json", {"types": "time,distance,watts,altitude"})
    m = {s.get("type"): s.get("data") for s in d if isinstance(s, dict)}
    return m.get("time"), m.get("distance"), m.get("watts"), m.get("altitude")


def construir(x, datos):
    mov, t, j, a = serie(*datos)
    pots = not x.get("icu_ignore_power")
    iff = num(x.get("icu_intensity"))
    dist = num(x.get("distance"))
    return {"tipo": "serie", "v": 1, "id": str(x["id"]), "fecha": x["start_date_local"][:10], "inicio": x["start_date_local"][:19],
            "mov": entero(x.get("moving_time")) or mov, "total": entero(x.get("elapsed_time")),
            "km": None if dist is None else round(dist / 1000, 2),
            "kj": None if not pots or num(x.get("icu_joules")) is None else round(num(x.get("icu_joules")) / 1000),
            "pm": entero(x.get("icu_average_watts")) if pots else None,
            "np": entero(x.get("icu_weighted_avg_watts")) if pots else None,
            "if": None if iff is None or not pots else round(iff / 100, 2), "tss": entero(x.get("icu_training_load")),
            "paso": PASO, "t": t, "j": j if pots else None, "a": a, "sig": firma(x)}


def main():
    if not KEY:
        raise SystemExit("Falta INTERVALS_API_KEY")
    hoy = datetime.now(TZ).date()
    dirs = os.path.join(OUT, "series")
    acts = listar(inicio_temporada(), hoy)
    validas = sorted((x for x in acts.values() if x.get("type") in TIPOS and not x.get("trainer")
                      and (num(x.get("moving_time")) or 0) >= MIN_SEG), key=lambda x: x["start_date_local"], reverse=True)
    escritas = leidas = fallos = 0
    for x in validas:
        if leidas >= MAX_SERIES or fallos >= 3:
            break
        ruta = os.path.join(dirs, f"{x['id']}.json")
        previo = leer(ruta)
        if previo and previo.get("sig") == firma(x):
            continue
        try:
            obj = construir(x, streams(x["id"]))
        except (ErrorAPI, TypeError, ValueError) as e:
            fallos += 1
            print(f"{x['id']}: {e}")
            continue
        leidas += 1
        if obj == previo:
            continue
        os.makedirs(dirs, exist_ok=True)
        with open(ruta + ".tmp", "w", encoding="utf-8") as f:
            json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
        os.replace(ruta + ".tmp", ruta)
        escritas += 1
        time.sleep(0.2)
    print(json.dumps({"salidas": len(validas), "leidas": leidas, "escritas": escritas, "fallos": fallos}))


if __name__ == "__main__":
    try:
        main()
    except ErrorAPI as e:
        raise SystemExit(f"Intervals: {e}. No se escribe ninguna serie")
