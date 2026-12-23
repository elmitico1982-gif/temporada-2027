#!/usr/bin/env python3
"""v174 (W1) · Genera docs/datos/z2.json para la tarjeta «Control Z2».

Por cada actividad de bici de la temporada guarda lo que calendario.json no lleva:
  plan_s   segundos planificados por encima del 75 % del FTP (Z3 o superior) en el evento emparejado;
           null si no hay evento o no tiene pasos de potencia.
  plan     nombre del evento emparejado (o null).
  lim_pot  limites de las zonas de potencia de esa actividad (% del FTP).
  lim_fc   limites de las zonas de pulso de esa actividad (ppm).

Script aparte y opcional: no modifica ningun otro JSON. Si falla, z2.json queda como estaba.
Variables: INTERVALS_API_KEY, INTERVALS_ATHLETE_ID, SALIDA (docs/datos)."""
import base64, json, os, time, urllib.error, urllib.parse, urllib.request
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

BASE = "https://intervals.icu/api/v1"
KEY = os.environ.get("INTERVALS_API_KEY", "")
ATH = os.environ.get("INTERVALS_ATHLETE_ID", "0") or "0"
OUT = os.environ.get("SALIDA", "docs/datos")
BICI = {"Ride", "VirtualRide", "GravelRide", "MountainBikeRide", "EBikeRide", "Handcycle"}


def get(path, params, tries=4):
    url = BASE + path + "?" + urllib.parse.urlencode(params)
    auth = base64.b64encode(f"API_KEY:{KEY}".encode()).decode()
    req = urllib.request.Request(url, headers={"Authorization": "Basic " + auth,
                                               "User-Agent": "temporada-2027/1.0", "Accept": "application/json"})
    for i in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504) or i == tries - 1:
                raise
        except urllib.error.URLError:
            if i == tries - 1:
                raise
        time.sleep(2 ** (i + 1))


def num(v):
    try:
        return None if v is None or v == "" else float(v)
    except (TypeError, ValueError):
        return None


def segundos_altos(evento, ftp):
    """Segundos de pasos con potencia por encima de Z2. None si el evento no tiene pasos de potencia."""
    total, vistos = 0.0, 0

    def walk(pasos, veces):
        nonlocal total, vistos
        for p in pasos if isinstance(pasos, list) else []:
            if not isinstance(p, dict):
                continue
            if isinstance(p.get("steps"), list) and p["steps"]:
                walk(p["steps"], veces * max(1, int(num(p.get("reps")) or 1)))
                continue
            seg, pot = num(p.get("duration")), p.get("power")
            if not seg or not isinstance(pot, dict):
                continue
            a = num(pot.get("start") if pot.get("start") is not None else pot.get("value"))
            b = num(pot.get("end") if pot.get("end") is not None else pot.get("value"))
            if a is None and b is None:
                continue
            a = b if a is None else a
            b = a if b is None else b
            m, u = (a + b) / 2, str(pot.get("units") or "").lower()
            if u == "power_zone":
                alto = m >= 3
            elif u == "%ftp":
                alto = m > 75
            elif u in ("w", "watts") and ftp:
                alto = m / ftp * 100 > 75
            else:
                continue
            vistos += 1
            if alto:
                total += seg * veces

    walk((evento.get("workout_doc") or {}).get("steps"), 1)
    return int(total) if vistos else None


def filas(actividades, eventos):
    plan = {str(e["paired_activity_id"]): e for e in eventos if e.get("paired_activity_id")}
    out = {}
    for a in actividades:
        if a.get("type") not in BICI or a.get("id") is None:
            continue
        e = plan.get(str(a["id"]))
        out[str(a["id"])] = {
            "plan_s": segundos_altos(e, num(a.get("icu_ftp"))) if e else None,
            "plan": str(e.get("name") or "")[:60] if e else None,
            "lim_pot": a.get("icu_power_zones") or None,
            "lim_fc": a.get("icu_hr_zones") or None,
        }
    return out


def main():
    if not KEY:
        raise SystemExit("Falta INTERVALS_API_KEY")
    hoy = datetime.now(ZoneInfo("Europe/Madrid")).date()
    try:
        with open(os.path.join(OUT, "config.json"), encoding="utf-8") as f:
            ini = date.fromisoformat(str(json.load(f)["inicio_temporada"]))
    except (OSError, ValueError, KeyError, TypeError):
        ini = date(2026, 11, 9)
    acts, evs, a = [], [], ini
    while a <= hoy:
        b = min(a + timedelta(days=29), hoy)
        p = {"oldest": a.isoformat(), "newest": b.isoformat()}
        acts += get(f"/athlete/{ATH}/activities", p)
        evs += get(f"/athlete/{ATH}/events", p)
        a = b + timedelta(days=1)
    datos = filas(acts, evs)
    if not datos:
        print("Sin actividades de bici: no se escribe z2.json")
        return
    os.makedirs(OUT, exist_ok=True)
    ruta = os.path.join(OUT, "z2.json")
    with open(ruta + ".tmp", "w", encoding="utf-8") as f:
        json.dump({"tipo": "z2", "version": 1, "desde": ini.isoformat(), "actividades": datos},
                  f, ensure_ascii=False, indent=1, sort_keys=True)
    os.replace(ruta + ".tmp", ruta)
    print(f"z2.json: {len(datos)} actividades")


if __name__ == "__main__":
    main()
