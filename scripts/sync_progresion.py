#!/usr/bin/env python3
"""v155 (Preparacion diaria, entrega 3) - genera <SALIDA>/progresion.json para el panel «Progresion» de la web.

Complementa a sync_intervals.py SIN modificarlo (si este script falla, el resto de la web no se entera). Solo usa la libreria estandar.
Variables de entorno: las mismas que sync_intervals.py (INTERVALS_API_KEY, INTERVALS_ATHLETE_ID, SALIDA, INTERVALS_COMPLETO).
Inicio de temporada: se lee de <SALIDA>/config.json (igual que sync_intervals.py; por defecto 2026-11-09).

Contenido de progresion.json (todo se vuelve a calcular en cada ejecucion salvo lo marcado):
  reciente45  {desde, hasta, potencias{segundos: W}}  mejor potencia de los ultimos 45 dias (hoy-45 .. hoy)
  previo45    {desde, hasta, potencias}               los 45 dias anteriores (hoy-90 .. hoy-46). Misma consulta de curva que usa sync_intervals.py
  eftp_serie  [{fecha, valor}]                        eFTP diario de Intervals (wellness, sportInfo Ride) desde 8 semanas antes del inicio de temporada.
                                                      Incremental: se piden los ultimos 60 dias y se funden con lo ya guardado.
  z2_previo   {desde, hasta, sesiones[]}              rodajes de bici de las 8 semanas ANTERIORES al inicio de temporada (la web solo carga actividades desde el
                                                      inicio de temporada). Cada sesion: fecha, seg, if, ef, pw_hr, zp[7], carrera. Se calcula una vez por inicio de temporada
                                                      (si cambia, p. ej. tras el cierre de temporada, se vuelve a pedir).
  avisos      [texto]                                 lo que no se pudo leer; el bloque afectado conserva lo ultimo bueno (y la web lo muestra).
Un fallo de la API en un bloque NO borra lo que ya habia: se conserva el bloque anterior y se anota en `avisos`.
"""
import base64, json, os, sys, time, urllib.error, urllib.parse, urllib.request
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

BASE = "https://intervals.icu/api/v1"
KEY = os.environ.get("INTERVALS_API_KEY", "")
ATH = os.environ.get("INTERVALS_ATHLETE_ID", "0") or "0"
OUT = os.environ.get("SALIDA", "docs/datos")
FULL = os.environ.get("INTERVALS_COMPLETO", "").strip().lower() in ("1", "true", "si", "sí", "yes")
TZ = ZoneInfo("Europe/Madrid")
INICIO_DEF = "2026-11-09"
PREVIO_DIAS = 56          # semanas previas al inicio de temporada que se publican (rodajes y eFTP)
VENTANA_EFTP = 60         # dias que se vuelven a pedir en incremental
VENTANA_CURVA = 45
DURACIONES = (5, 60, 300, 600, 1200, 3600)
TIPOS_BICI = {"Ride", "VirtualRide", "GravelRide", "MountainBikeRide", "EBikeRide", "Handcycle"}
MIN_SEG = 1800            # solo sesiones de bici de 30 min o mas
WARN = []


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


def num(v):
    try:
        return None if v is None or v == "" else float(v)
    except (TypeError, ValueError):
        return None


def r(v, n=0):
    if v is None:
        return None
    x = round(float(v), n)
    return int(x) if n == 0 else x


def chunks(d0, d1, n=30):
    a = d0
    while a <= d1:
        b = min(a + timedelta(days=n - 1), d1)
        yield a, b
        a = b + timedelta(days=1)


def leer_json(nombre):
    try:
        with open(os.path.join(OUT, nombre), encoding="utf-8") as f:
            j = json.load(f)
        return j if isinstance(j, dict) else None
    except (OSError, ValueError):
        return None


def escribir(nombre, obj):
    os.makedirs(OUT, exist_ok=True)
    ruta = os.path.join(OUT, nombre)
    tmp = ruta + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
    os.replace(tmp, ruta)


def inicio_temporada():
    j = leer_json("config.json") or {}
    try:
        return date.fromisoformat(str(j.get("inicio_temporada") or INICIO_DEF))
    except ValueError:
        WARN.append("config.json: inicio_temporada no valido; se usa " + INICIO_DEF)
        return date.fromisoformat(INICIO_DEF)


# ---------------------------------------------------------------- curva de potencia (mejor potencia de cada duracion en una ventana)
def curva(a, b):
    """{segundos: W} de la curva de potencia de Intervals entre las fechas a y b (ambas incluidas). Mismo criterio que `potencias()` de sync_intervals.py:
    la mayor potencia entre las duraciones >= s. Vacio si Intervals no devuelve curva."""
    d = get(f"/athlete/{ATH}/power-curves", {"type": "Ride", "curves": f"r.{a.isoformat()}.{b.isoformat()}"})
    for c in d.get("list", []):
        secs, vals = c.get("secs") or [], c.get("values") or []
        m = dict(zip(secs, vals))
        out = {}
        for s in DURACIONES:
            cand = [v for t, v in m.items() if t >= s and v is not None]
            if cand:
                out[str(s)] = r(max(cand))
        return out
    return {}


def bloque_curvas(hoy, previo):
    ini_rec, ini_pre, fin_pre = hoy - timedelta(days=VENTANA_CURVA), hoy - timedelta(days=2 * VENTANA_CURVA), hoy - timedelta(days=VENTANA_CURVA + 1)
    try:
        rec, pre = curva(ini_rec, hoy), curva(ini_pre, fin_pre)
        if not rec or not pre:
            raise SystemExit("curva vacia")
        return ({"desde": ini_rec.isoformat(), "hasta": hoy.isoformat(), "potencias": rec},
                {"desde": ini_pre.isoformat(), "hasta": fin_pre.isoformat(), "potencias": pre})
    except SystemExit as e:
        WARN.append(f"Curva de potencia 45+45 dias: no se pudo actualizar ({e}); se conserva la anterior")
        return (previo or {}).get("reciente45"), (previo or {}).get("previo45")


# ---------------------------------------------------------------- eFTP
def bloque_eftp(inicio, hoy, previo):
    ini = inicio - timedelta(days=PREVIO_DIAS)
    prev = {x["fecha"]: x["valor"] for x in ((previo or {}).get("eftp_serie") or []) if isinstance(x, dict) and x.get("fecha") and num(x.get("valor")) is not None}
    completo = FULL or not prev or min(prev) > (ini + timedelta(days=7)).isoformat()
    f0 = ini if completo else max(ini, hoy - timedelta(days=VENTANA_EFTP))
    nuevos = {}
    try:
        for a, b in chunks(f0, hoy, 60):
            for w in get(f"/athlete/{ATH}/wellness", {"oldest": a.isoformat(), "newest": b.isoformat()}):
                for s in w.get("sportInfo") or []:
                    if s.get("type") == "Ride" and num(s.get("eftp")):
                        nuevos[w["id"]] = r(s["eftp"], 1)
    except SystemExit as e:
        WARN.append(f"eFTP: no se pudo actualizar ({e}); se conserva la serie anterior")
        nuevos = {}
    prev.update(nuevos)
    serie = [{"fecha": k, "valor": v} for k, v in sorted(prev.items()) if k >= ini.isoformat()]
    return serie


# ---------------------------------------------------------------- rodajes previos al inicio de temporada
def conv_sesion(a):
    if a.get("type") not in TIPOS_BICI:
        return None
    seg, ef = num(a.get("moving_time")), num(a.get("icu_efficiency_factor"))
    if seg is None or seg < MIN_SEG or not ef:
        return None
    zt = a.get("icu_zone_times")
    zp = None
    if isinstance(zt, list):
        m = {z.get("id"): z.get("secs") for z in zt}
        z = [m.get(f"Z{i}") for i in range(1, 8)]
        zp = [int(v or 0) for v in z] if any(v is not None for v in z) else None
    iff = num(a.get("icu_intensity"))
    return {"fecha": a["start_date_local"][:10], "seg": r(seg),
            "if": None if iff is None else r(iff / 100, 2), "ef": r(ef, 2), "pw_hr": r(a.get("decoupling"), 1),
            "zp": zp, "carrera": 1 if (a.get("race") or "race" in str(a.get("sub_type") or "").lower()) else 0}


def bloque_z2_previo(inicio, hoy, previo):
    d0 = inicio - timedelta(days=PREVIO_DIAS)
    d1 = min(inicio - timedelta(days=1), hoy)
    ant = (previo or {}).get("z2_previo")
    if (not FULL and isinstance(ant, dict) and ant.get("desde") == d0.isoformat() and ant.get("hasta") == d1.isoformat()
            and isinstance(ant.get("sesiones"), list)):
        return ant
    if d1 < d0:
        return {"desde": d0.isoformat(), "hasta": d1.isoformat(), "sesiones": []}
    try:
        ses, vistos = [], set()
        for a, b in chunks(d0, d1):
            for x in get(f"/athlete/{ATH}/activities", {"oldest": a.isoformat(), "newest": b.isoformat()}):
                if x.get("id") in vistos or not x.get("start_date_local"):
                    continue
                vistos.add(x["id"])
                s = conv_sesion(x)
                if s:
                    ses.append(s)
        ses.sort(key=lambda s: (s["fecha"], s["seg"]))
        return {"desde": d0.isoformat(), "hasta": d1.isoformat(), "sesiones": ses}
    except SystemExit as e:
        WARN.append(f"Rodajes previos a la temporada: no se pudieron leer ({e}); se conserva lo anterior")
        return ant if isinstance(ant, dict) else None


# ---------------------------------------------------------------- principal
def main():
    if not KEY:
        raise SystemExit("Falta INTERVALS_API_KEY")
    hoy = datetime.now(TZ).date()
    inicio = inicio_temporada()
    previo = leer_json("progresion.json")
    if inicio > hoy:
        print("La temporada aun no ha empezado: progresion.json no se toca")
        return
    rec, pre = bloque_curvas(hoy, previo)
    obj = {"tipo": "progresion", "version": 1, "actualizado": hoy.isoformat(),
           "generado": datetime.now(TZ).isoformat(timespec="seconds"), "inicio_temporada": inicio.isoformat()}
    if rec and pre:
        obj["reciente45"], obj["previo45"] = rec, pre
    obj["eftp_serie"] = bloque_eftp(inicio, hoy, previo)
    z = bloque_z2_previo(inicio, hoy, previo)
    if z is not None:
        obj["z2_previo"] = z
    obj["avisos"] = WARN
    escribir("progresion.json", obj)
    print(json.dumps({"actualizado": obj["actualizado"], "eftp_puntos": len(obj["eftp_serie"]),
                      "rodajes_previos": len((z or {}).get("sesiones") or []), "curvas": bool(rec and pre), "avisos": WARN}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
