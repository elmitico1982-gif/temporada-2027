#!/usr/bin/env python3
"""v216 (cola nº 11, comparar) - genera <SALIDA>/temporadas/<inicio>.json por cada temporada anterior.

Lee <SALIDA>/anteriores.json (se escribe a mano o lo da la pantalla de cierre):
  {"version": 1, "temporadas": [{"inicio": "AAAA-MM-DD", "fin": "AAAA-MM-DD", "objetivo": {...}}]}
Por temporada terminada pide a Intervals sus actividades y su CTL y guarda un resumen: CTL diario y salidas de bici.
Si el fichero ya existe con el mismo inicio y fin, no pide nada (para rehacerlo, bórralo).
Solo escribe dentro de <SALIDA>/temporadas/, y solo ficheros completos: el temporal se crea fuera de docs/datos y se
renombra al final. Solo lectura en Intervals y solo librería estándar. Variables: INTERVALS_API_KEY, INTERVALS_ATHLETE_ID, SALIDA.
"""
import base64, json, os, re, tempfile, time, urllib.error, urllib.parse, urllib.request
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

BASE = "https://intervals.icu/api/v1"
KEY = os.environ.get("INTERVALS_API_KEY", "")
ATH = os.environ.get("INTERVALS_ATHLETE_ID", "0") or "0"
OUT = os.environ.get("SALIDA", "docs/datos")
TZ = ZoneInfo("Europe/Madrid")
BICI = {"Ride", "VirtualRide", "GravelRide", "MountainBikeRide", "EBikeRide", "Handcycle"}
ISO = re.compile(r"\d{4}-\d{2}-\d{2}")


class ErrorAPI(Exception):
    pass


def get(path, params, tries=4):
    url = BASE + path + "?" + urllib.parse.urlencode(params)
    auth = base64.b64encode(f"API_KEY:{KEY}".encode()).decode()
    req = urllib.request.Request(url, headers={"Authorization": "Basic " + auth, "User-Agent": "temporada-2027/1.0", "Accept": "application/json"})
    for i in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                d = json.loads(r.read().decode("utf-8"))
            if not isinstance(d, list):
                raise ErrorAPI(f"respuesta inesperada en {path}")
            return d
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504) or i == tries - 1:
                raise ErrorAPI(f"HTTP {e.code} en {path}")
        except (OSError, ValueError) as e:   # red, lectura cortada o JSON incompleto
            if i == tries - 1:
                raise ErrorAPI(f"sin respuesta valida de {path} ({type(e).__name__})")
        time.sleep(2 ** (i + 1))


def tramos(d0, d1, n):
    a = d0
    while a <= d1:
        b = min(a + timedelta(days=n - 1), d1)
        yield {"oldest": a.isoformat(), "newest": b.isoformat()}
        a = b + timedelta(days=1)


def ent(v):
    try:
        return int(round(float(v)))
    except (TypeError, ValueError):
        return None


def fecha(v):
    if not isinstance(v, str) or not ISO.fullmatch(v):
        raise ValueError(f"fecha no valida: {v!r}")
    return date.fromisoformat(v)


def leer_lista():
    with open(os.path.join(OUT, "anteriores.json"), encoding="utf-8") as f:
        j = json.load(f)
    if not isinstance(j, dict) or j.get("version") != 1 or not isinstance(j.get("temporadas"), list):
        raise ValueError('falta "version": 1 o la lista "temporadas"')
    return j["temporadas"]


def hecho(ruta, ini, fin):
    try:
        with open(ruta, encoding="utf-8") as f:
            j = json.load(f)
        return j.get("tipo") == "temporada_anterior" and j.get("version") == 1 and j.get("inicio") == ini and j.get("fin") == fin
    except (OSError, ValueError, AttributeError):
        return False


def resumir(d0, d1):
    vistas, salidas, ctl = set(), [], {}
    for p in tramos(d0, d1, 30):
        for a in get(f"/athlete/{ATH}/activities", p):
            f = str(a.get("start_date_local") or "")[:10]
            if a.get("id") in vistas or a.get("type") not in BICI or not f:
                continue
            vistas.add(a.get("id"))
            salidas.append({"id": str(a.get("id")), "fecha": f, "s": ent(a.get("moving_time")),
                            "km": round(a["distance"] / 1000, 2) if a.get("distance") else None,
                            "tss": ent(a.get("icu_training_load")), "pot": ent(a.get("icu_average_watts")), "ftp": ent(a.get("icu_ftp"))})
        time.sleep(0.2)
    for p in tramos(d0, d1, 60):
        for w in get(f"/athlete/{ATH}/wellness", p):
            if w.get("id") and w.get("ctl") is not None:
                ctl[w["id"]] = round(float(w["ctl"]), 1)
        time.sleep(0.2)
    if not salidas or not ctl:
        raise ErrorAPI("Intervals no devuelve salidas o CTL en ese periodo")
    salidas.sort(key=lambda s: (s["fecha"], s["id"]))
    return dict(sorted(ctl.items())), salidas


def escribir(ruta, obj):
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    # temporal en la raiz del repositorio (mismo disco, fuera de docs/datos): un corte a medias no deja nada que se suba
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=".", prefix=".tmp-temporada-", delete=False) as f:
        tmp = f.name
        try:
            json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
        except BaseException:
            os.unlink(tmp)
            raise
    os.chmod(tmp, 0o644)
    os.replace(tmp, ruta)


def main():
    try:
        lista = leer_lista()
    except FileNotFoundError:
        print("Sin anteriores.json: no hay temporadas que preparar")
        return 0
    except (OSError, ValueError) as e:
        print(f"anteriores.json no se puede leer: {e}")
        return 1
    hoy = datetime.now(TZ).date()
    errores = 0
    for t in lista:
        try:
            d0, d1 = fecha(t["inicio"]), fecha(t["fin"])
            if not d0 < d1 or (d1 - d0).days > 800:
                raise ValueError("el fin debe ser posterior al inicio")
            ini, fin = d0.isoformat(), d1.isoformat()
            ruta = os.path.join(OUT, "temporadas", ini + ".json")
            if d1 >= hoy:
                print(f"{ini}: aun no ha terminado ({fin}); se prepara despues")
            elif hecho(ruta, ini, fin):
                print(f"{ini}: ya preparada (sin llamadas)")
            else:
                if not KEY:
                    raise ValueError("falta INTERVALS_API_KEY")
                ctl, salidas = resumir(d0, d1)
                escribir(ruta, {"tipo": "temporada_anterior", "version": 1, "inicio": ini, "fin": fin,
                                "generado": hoy.isoformat(), "ctl": ctl, "salidas": salidas})
                print(f"{ini}: {len(salidas)} salidas y {len(ctl)} dias de CTL")
        except (ErrorAPI, KeyError, TypeError, ValueError, OSError) as e:
            errores += 1
            print(f"Temporada {t.get('inicio') if isinstance(t, dict) else t!r}: no se escribe ({e})")
    return 1 if errores else 0


if __name__ == "__main__":
    raise SystemExit(main())
