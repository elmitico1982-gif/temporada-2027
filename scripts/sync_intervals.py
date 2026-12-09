#!/usr/bin/env python3
"""Genera los 4 archivos JSON que lee la web (temporada, bienestar,
rendimiento, calendario) a partir de la API de Intervals.icu.

Solo usa la libreria estandar de Python. Variables de entorno:
  INTERVALS_API_KEY      clave de la API (Ajustes > Developer Settings)
  INTERVALS_ATHLETE_ID   id del atleta (ej. i424785) o 0
  SALIDA                 carpeta de salida (por defecto docs/datos)
"""
import base64, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

BASE = "https://intervals.icu/api/v1"
KEY = os.environ.get("INTERVALS_API_KEY", "")
ATH = os.environ.get("INTERVALS_ATHLETE_ID", "0") or "0"
OUT = os.environ.get("SALIDA", "docs/datos")
SEASON0 = date(2026, 11, 9)           # inicio de la temporada 2027
TZ = ZoneInfo("Europe/Madrid")
TIPOS = {  # tipo de Intervals -> tipo que usa la web
    "Ride": "bici", "VirtualRide": "bici", "GravelRide": "bici",
    "MountainBikeRide": "bici", "EBikeRide": "bici", "Handcycle": "bici",
    "WeightTraining": "fuerza", "Workout": "fuerza", "Crossfit": "fuerza",
    "Walk": "caminata", "Hike": "caminata",
}
WARN = []  # avisos de cobertura -> estado.json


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
            raise SystemExit(f"Error HTTP {e.code} en {path}: " + e.read().decode("utf-8", "ignore")[:200])
        except urllib.error.URLError:
            if i < tries - 1:
                time.sleep(2 ** (i + 1)); continue
            raise SystemExit(f"Sin conexion con Intervals ({path})")


def chunks(d0, d1, n=30):
    a = d0
    while a <= d1:
        b = min(a + timedelta(days=n - 1), d1)
        yield a, b
        a = b + timedelta(days=1)


def r(v, n=0):
    if v is None:
        return None
    x = round(float(v), n)
    return int(x) if n == 0 else x


def escribir(nombre, obj):
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, nombre), "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)


# ---------------------------------------------------------------- lectura
def leer_actividades(d0, d1):
    out, seen = [], set()
    for a, b in chunks(d0, d1):
        for x in get(f"/athlete/{ATH}/activities", {"oldest": a.isoformat(), "newest": b.isoformat()}):
            if x.get("id") not in seen and x.get("start_date_local"):
                seen.add(x["id"]); out.append(x)
    out.sort(key=lambda x: x["start_date_local"])
    return out


def leer_eventos(d0, d1):
    out = []
    for a, b in chunks(d0, d1, 60):
        out += get(f"/athlete/{ATH}/events", {"oldest": a.isoformat(), "newest": b.isoformat()})
    return out


def leer_wellness(d0, d1):
    out = {}
    for a, b in chunks(d0, d1, 60):
        for w in get(f"/athlete/{ATH}/wellness", {"oldest": a.isoformat(), "newest": b.isoformat()}):
            out[w["id"]] = w
    return out


# ---------------------------------------------------------------- conversion
def conv_actividad(a, plan):
    tipo = TIPOS.get(a.get("type"), str(a.get("type") or "otro").lower())
    zp = None
    zt = a.get("icu_zone_times")
    if isinstance(zt, list):
        m = {z.get("id"): z.get("secs") for z in zt}
        z = [m.get(f"Z{i}") for i in range(1, 8)]
        zp = z if any(v is not None for v in z) else None
    p = plan.get(str(a.get("id")))
    o = {
        "fecha": a["start_date_local"][:10],
        "nombre": (a.get("name") or "")[:30],
        "tipo": tipo,
        "subtipo": a.get("sub_type"),
        "segundos": r(a.get("moving_time")),
        "km": r(a["distance"] / 1000, 2) if a.get("distance") else None,
        "pot_media": r(a.get("icu_average_watts")),
        "pot_norm": r(a.get("icu_weighted_avg_watts")),
        "fc_media": r(a.get("average_heartrate")),
        "desnivel": r(a.get("total_elevation_gain")),
        "if": r(a["icu_intensity"] / 100, 2) if a.get("icu_intensity") is not None else None,
        "tss": r(a.get("icu_training_load")),
        "ef": r(a.get("icu_efficiency_factor"), 2),
        "pw_hr": r(a.get("decoupling"), 1),
    }
    if p is not None:
        o["tss_plan"] = r(p.get("icu_training_load"))
        o["segundos_plan"] = r(p.get("moving_time"))
    o["sensaciones"] = a.get("feel")
    o["zonas_pot"] = zp
    o["zonas_fc"] = a.get("icu_hr_zone_times") or None
    return o


def curva(tag):
    """Devuelve {segundos: vatios} de una curva de potencia de Intervals."""
    d = get(f"/athlete/{ATH}/power-curves", {"type": "Ride", "curves": tag})
    for c in d.get("list", []):
        return dict(zip(c.get("secs", []), c.get("values", [])))
    return {}


CLAVES = {5: "5s", 10: "10", 15: "15", 30: "30", 60: "1min", 120: "120", 180: "180",
          300: "5min", 600: "10min", 900: "900", 1200: "20min", 1800: "1800", 3600: "60min"}


def potencias(c):
    return {k: r(max(v for t, v in c.items() if t >= s)) for s, k in CLAVES.items() if any(t >= s for t in c)}


# ---------------------------------------------------------------- planificadas
def num(v):
    try:
        return None if v is None or v == "" else float(v)
    except (TypeError, ValueError):
        return None


def redondeo(x):  # como Math.round de JavaScript
    return int(x + 0.5)


def zona_evento(power, zt):
    """Zona de potencia (1-7) de un paso de entrenamiento planificado."""
    if not power:
        return None
    ini = num(power.get("start") if power.get("start") is not None else power.get("value"))
    fin = num(power.get("end") if power.get("end") is not None else power.get("value"))
    if ini is None and fin is None:
        return None
    ini = fin if ini is None else ini
    fin = ini if fin is None else fin
    mid = (ini + fin) / 2
    u = str(power.get("units") or "").lower()
    if u == "power_zone":
        return max(1, min(7, redondeo(mid)))
    zonas = [z for z in zt if isinstance(z, dict) and num(z.get("zone")) and 1 <= num(z.get("zone")) <= 7]
    if u == "%ftp":
        for z in zonas:
            m = re.match(r"\s*([\d.]+)%\s*[-\u2013]\s*([\d.]+)%", str(z.get("percentRange") or ""))
            if m and float(m.group(1)) - .01 <= mid <= float(m.group(2)) + .01:
                return int(num(z["zone"]))
        lim = [56, 75, 88, 95, 106, 121]
        return next((i + 1 for i, x in enumerate(lim) if mid <= x), 7)
    if u in ("w", "watts"):
        for z in zonas:
            lo, hi = num(z.get("minWatts")), num(z.get("maxWatts"))
            if lo is not None and hi is not None and lo - .01 <= mid <= hi + .01:
                return int(num(z["zone"]))
    return None


def bloques_evento(e):
    wd = e.get("workout_doc") or {}
    zt = wd.get("zoneTimes") if isinstance(wd.get("zoneTimes"), list) else []
    out = []

    def walk(steps):
        for st in steps if isinstance(steps, list) else []:
            if not isinstance(st, dict):
                continue
            if isinstance(st.get("steps"), list) and st["steps"]:
                for _ in range(max(1, min(30, int(num(st.get("reps")) or 1)))):
                    walk(st["steps"])
                continue
            sec = num(st.get("duration"))
            if sec is None or sec <= 0:
                continue
            z = zona_evento(st.get("power"), zt)
            if z:
                out.append({"segundos": int(sec), "zona": z})

    walk(wd.get("steps"))
    lineas = [re.sub(r"^\s*[-\u2022]\s*", "", x).strip() for x in str(e.get("description") or "").splitlines()]
    return out, [x for x in lineas if x]


NOTA_FUERZA = re.compile(r"(gimnasio|fuerza|strength|gym|pesas|sesi\u00f3n\s+\d+)", re.I)


def conv_planificada(e, hoy):
    cat = str(e.get("category") or "").upper()
    f = str(e.get("start_date_local") or e.get("start_date") or "")[:10]
    if not f or f < hoy.isoformat() or e.get("hide_from_athlete") or e.get("paired_activity_id"):
        return None
    if cat != "WORKOUT" and not (cat == "NOTE" and NOTA_FUERZA.search(f"{e.get('name') or ''} {e.get('description') or ''}")):
        return None
    wd = e.get("workout_doc") or {}
    dur = num(e.get("moving_time"))
    dur = dur if dur is not None else num(wd.get("duration"))
    iff = num(e.get("icu_intensity"))
    tss = num(e.get("icu_training_load"))
    tss = tss if tss is not None else num(e.get("load_target"))
    bl, ps = bloques_evento(e)
    return {"fecha": f, "nombre": str(e.get("name") or "Entrenamiento"),
            "segundos": r(dur), "if": None if iff is None else r(iff / 100 if iff > 3 else iff, 2),
            "tss": r(tss), "bloques": bl, "pasos": ps}


# ---------------------------------------------------------------- principal
def main():
    if not KEY:
        raise SystemExit("Falta INTERVALS_API_KEY")
    hoy = datetime.now(TZ).date()
    ahora = datetime.now(TZ).isoformat(timespec="seconds")
    d0 = SEASON0
    act = leer_actividades(d0, hoy)
    FUTURO = 60
    ev = leer_eventos(d0, hoy + timedelta(days=FUTURO))
    wel = leer_wellness(d0, hoy)
    plan = {str(e["paired_activity_id"]): e for e in ev if e.get("paired_activity_id")}
    meta = {"version": 1, "actualizado": hoy.isoformat()}

    # Calendario (actividades + sesiones planificadas futuras)
    planif = sorted((x for x in (conv_planificada(e, hoy) for e in ev) if x), key=lambda x: x["fecha"])
    hasta_cal = max([hoy.isoformat()] + [x["fecha"] for x in planif])
    escribir("calendario.json", {"tipo": "calendario", **meta, "desde": d0.isoformat(),
             "hasta": hasta_cal, "actividades": [conv_actividad(a, plan) for a in act],
             "planificadas": planif})

    # Temporada
    ca = [{"fecha": k, "ctl": r(w["ctl"], 1), "atl": r(w["atl"], 1)}
          for k, w in sorted(wel.items()) if w.get("ctl") is not None and w.get("atl") is not None]
    simples = []
    for a in act:
        c = conv_actividad(a, plan)
        s = {"fecha": c["fecha"], "tipo": c["tipo"]}
        if c["tipo"] == "bici":
            s.update({"km": c["km"], "segundos": c["segundos"], "desnivel": c["desnivel"], "tss": c["tss"]})
        else:
            s["segundos"] = c["segundos"]
        simples.append(s)
    escribir("temporada.json", {"tipo": "temporada", **meta, "desde": d0.isoformat(),
             "hasta": hoy.isoformat(), "ctl_atl": ca, "actividades": simples})

    # Bienestar (solo desde hace 28 dias para no inflar el archivo)
    b0 = max(d0, hoy - timedelta(days=28))
    datos = []
    for k, w in sorted(wel.items()):
        if k < b0.isoformat():
            continue
        fila = {"fecha": k, "hrv": w.get("hrv"), "fc_reposo": w.get("restingHR"),
                "sueno_h": r(w["sleepSecs"] / 3600, 1) if w.get("sleepSecs") else None,
                "peso": w.get("weight")}
        if any(v is not None for k2, v in fila.items() if k2 != "fecha"):
            datos.append(fila)
    escribir("bienestar.json", {"tipo": "bienestar", **meta, "desde": b0.isoformat(),
             "hasta": hoy.isoformat(), "datos": datos})

    # Rendimiento
    ef = None
    for k in sorted(wel, reverse=True):
        for s in wel[k].get("sportInfo") or []:
            if s.get("type") == "Ride" and s.get("eftp"):
                ef = {"fecha": k, "valor": r(s["eftp"])}; break
        if ef: break
    c27 = curva(f"r.{SEASON0.isoformat()}.{hoy.isoformat()}")
    c45 = curva("45d")
    chis = curva("all")
    for nom, c in (("temporada27", c27), ("u45", c45), ("historico", chis)):
        if not c:
            WARN.append(f"Curva de potencia vacia: {nom}")
    rend = {"tipo": "rendimiento", **meta,
            "temporada27": {"desde": SEASON0.isoformat(), "hasta": hoy.isoformat(), "potencias": potencias(c27)},
            "u45": {"desde": (hoy - timedelta(days=45)).isoformat(), "hasta": hoy.isoformat(), "potencias": potencias(c45)},
            "historico": {"potencias": potencias(chis)}}
    if ef:
        rend["eftp"] = ef
    escribir("rendimiento.json", rend)

    # Comprobacion de cobertura (nada falla en silencio)
    dias = (hoy - d0).days + 1
    con_wel = sum(1 for w in wel.values() if w.get("ctl") is not None)
    if con_wel < dias - 2:
        WARN.append(f"CTL/ATL: {con_wel} de {dias} dias")
    if not act:
        WARN.append("Sin actividades en el rango")
    estado = {"generado": ahora, "rango": [d0.isoformat(), hoy.isoformat()],
              "actividades": len(act), "dias_wellness": len(wel), "dias_ctl_atl": con_wel,
              "dias_bienestar_exportados": len(datos), "planificadas": len(planif), "avisos": WARN}
    escribir("estado.json", estado)
    print(json.dumps(estado, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
