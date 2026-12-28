#!/usr/bin/env python3
"""Genera los 4 archivos JSON que lee la web (temporada, bienestar,
rendimiento, calendario) a partir de la API de Intervals.icu.

Solo usa la libreria estandar de Python. Variables de entorno:
  INTERVALS_API_KEY      clave de la API (Ajustes > Developer Settings)
  INTERVALS_ATHLETE_ID   id del atleta (ej. i000000) o 0
  SALIDA                 carpeta de salida (por defecto docs/datos)
  INTERVALS_COMPLETO     1 = reconstruir todo desde el inicio de temporada

Inicio de temporada y ventana: se leen de <SALIDA>/config.json
  {"version": 1, "inicio_temporada": "2026-11-09", "ventana_dias": 60}

Funcionamiento (v97): cada ejecucion pide a Intervals solo los ultimos
`ventana_dias` dias y los fusiona con lo ya guardado en los JSON (que sigue
acumulando toda la temporada, para que un dispositivo nuevo la recupere
entera). Lo anterior a la ventana no se vuelve a pedir ni se modifica. Se
reconstruye todo desde el inicio de temporada cuando: se fuerza con
INTERVALS_COMPLETO, falta algun archivo previo, un archivo previo no empieza en
el inicio de temporada, o hay un hueco mayor que la ventana desde la ultima
ejecucion. Un cambio de `inicio_temporada` descarta lo anterior (cierre de
temporada). Rendimiento (curva de potencia de la temporada) no es incremental.

v99: calendario.json incluye ademas `eventos`: todos los entrenamientos
planificados de la temporada (pasados y futuros), con su emparejamiento con la
actividad real que hace Intervals. La revision semanal de la web los usa para
saber, de forma exacta, que sesiones se hicieron. `planificadas` no cambia
(sigue siendo solo lo futuro y sin emparejar). Si calendario.json no tiene
`eventos` (version anterior), se hace una reconstruccion completa una vez.

v111: `planificadas` y `eventos` llevan ademas `hora` (HH:MM, hora local de inicio
de la sesion planificada; null si Intervals no la trae o es 00:00). La web la usa
para repartir las comidas por hora (Nutricion). Si los `eventos` guardados no
tienen la clave `hora` (version anterior), se hace una reconstruccion completa una vez.

v121 (fase 1.14f, datos nuevos; todo es retrocompatible: la web actual ignora las claves nuevas):
  * bienestar.json: cada dia lleva ademas `pasos` (campo `steps` del wellness de Intervals; null
    si no hay) y `fatiga` (campo `fatigue`; null si no hay). El valor de hoy puede ser parcial
    (el reloj sigue sumando pasos durante el dia); se vuelve a pedir en cada ejecucion.
    Si los dias guardados no tienen esas claves (version anterior), se hace una reconstruccion
    completa una vez.
  * rendimiento.json: cada bloque de potencias (`temporada27`, `u45`, `historico`) lleva ademas
    `actividades`: {duracion: {"id": id de la actividad de Intervals, "fecha": AAAA-MM-DD}} con la
    actividad donde se logro cada mejor potencia (la curva de Intervals ya devuelve `activity_id`
    y los datos de esas actividades). `potencias` no cambia.

v134 (ajuste 1.8, niveles de progresion por zona; paso 1 de datos; retrocompatible):
  * calendario.json, `actividades`: cada actividad lleva ademas `id` (id de Intervals), `rpe`
    (campo `icu_rpe`, el esfuerzo percibido que Garmin escribe en Intervals; null si no hay) y
    `ftp` (FTP de Intervals en esa actividad, W, para pasar vatios a % de FTP sin ambiguedad).
    `sensaciones` (campo `feel`) no cambia: vale 3 en todas las salidas desde el 09-11-2026.
  * Las actividades de bici de 20 min o mas llevan `intervalos`: lista, en orden cronologico, de
    los intervalos que detecta Intervals (1 min o mas), cada uno {ini: segundo de inicio,
    s: segundos en movimiento, w: potencia media, np: potencia normalizada, fc: FC media,
    if: intensidad respecto al FTP (0,92 = 92 %), dec: desacoplamiento Pw:Hr del propio
    intervalo en %}. Incluye tambien los tramos de calentamiento y vuelta a la calma: decidir
    cuales son bloques de trabajo es cosa de la web. `intervalos` es null si no se pudo leer
    (aviso en estado.json) y [] si Intervals no detecta ninguno.
  * Una llamada a /activity/{id}/intervals por actividad. En ejecucion incremental solo se
    vuelven a pedir las de los ultimos REFRESCO_INT dias (el resto se reutiliza de calendario.json).
  * Reconstruccion completa una vez si hay actividades de bici guardadas sin `id`.

v160 (escritura en Intervals, fase 0: datos de vinculo; solo lectura y retrocompatible):
  * calendario.json, `planificadas` y `eventos`: cada fila lleva ademas `id` (id del evento de
    Intervals, como texto) y `external_id` (el identificador propio del evento; null si no tiene).
    Sirven para que la web vincule cada sesion del Planificador con su evento y, mas adelante, lo
    actualice por su id en vez de crear duplicados.
  * calendario.json, clave nueva `notas`: todas las notas (category NOTE) de la temporada, pasadas y
    futuras, con {id, external_id, fecha, fin, nombre, texto, en_eventos}. `fin` es la fecha de
    fin del evento (las notas de dia completo acaban el dia siguiente a las 00:00). `en_eventos` vale
    1 si la nota tambien esta en `eventos` (las notas que mencionan fuerza se tratan como sesion de
    fuerza desde la v99) y 0 si no (p. ej. las de descanso). `eventos` y `planificadas` NO cambian de
    contenido: las notas de descanso no se meten en ellos, asi ningun modulo actual las ve como
    entrenamiento.
  * Reconstruccion completa una vez si `calendario.json` no tiene `notas` o si hay filas de
    `eventos` sin `id`.
"""
import base64, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

BASE = "https://intervals.icu/api/v1"
KEY = os.environ.get("INTERVALS_API_KEY", "")
ATH = os.environ.get("INTERVALS_ATHLETE_ID", "0") or "0"
OUT = os.environ.get("SALIDA", "docs/datos")
FULL = os.environ.get("INTERVALS_COMPLETO", "").strip().lower() in ("1", "true", "si", "sí", "yes")
CFG_DEF = {"inicio_temporada": "2026-11-09", "ventana_dias": 60}   # si falta config.json
VENT_MIN, VENT_MAX = 14, 180
INT_MIN_S = 1200      # v134: solo se leen intervalos de actividades de bici de 20 min o mas
REFRESCO_INT = 7      # v134: en incremental, dias hacia atras cuyos intervalos se vuelven a pedir
TZ = ZoneInfo("Europe/Madrid")
TIPOS = {  # tipo de Intervals -> tipo que usa la web
    "Ride": "bici", "VirtualRide": "bici", "GravelRide": "bici",
    "MountainBikeRide": "bici", "EBikeRide": "bici", "Handcycle": "bici",
    "WeightTraining": "fuerza", "Workout": "fuerza", "Crossfit": "fuerza",
    "Walk": "caminata", "Hike": "caminata",
}
WARN = []  # avisos de cobertura -> estado.json
FALLOS_INT = []  # v134: ids de actividades cuyos intervalos no se pudieron leer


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
    ruta = os.path.join(OUT, nombre)
    tmp = ruta + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
    os.replace(tmp, ruta)  # un fallo a medias nunca deja un archivo cortado


# ---------------------------------------------------------------- configuracion y fusion
def leer_config():
    """Devuelve (inicio_temporada: date, ventana_dias: int). Avisos en WARN."""
    inicio = date.fromisoformat(CFG_DEF["inicio_temporada"])
    vent = CFG_DEF["ventana_dias"]
    ruta = os.path.join(OUT, "config.json")
    try:
        with open(ruta, encoding="utf-8") as f:
            j = json.load(f)
        if not isinstance(j, dict):
            raise ValueError("no es un objeto")
    except FileNotFoundError:
        WARN.append("Sin config.json: se usan los valores por defecto (inicio 2026-11-09, ventana 60 dias)")
        return inicio, vent
    except (OSError, ValueError) as e:
        WARN.append(f"config.json no valido ({e}): se usan los valores por defecto")
        return inicio, vent
    try:
        inicio = date.fromisoformat(str(j.get("inicio_temporada")))
    except ValueError:
        WARN.append("config.json: inicio_temporada no es una fecha AAAA-MM-DD; se usa 2026-11-09")
    try:
        v = int(j.get("ventana_dias", vent))
        vent = min(VENT_MAX, max(VENT_MIN, v))
        if vent != v:
            WARN.append(f"config.json: ventana_dias fuera de {VENT_MIN}-{VENT_MAX}; se usa {vent}")
    except (TypeError, ValueError):
        WARN.append("config.json: ventana_dias no es un numero; se usan 60 dias")
    return inicio, vent


def leer_previo(nombre):
    try:
        with open(os.path.join(OUT, nombre), encoding="utf-8") as f:
            j = json.load(f)
        return j if isinstance(j, dict) else None
    except (OSError, ValueError):
        return None


def decidir_ventana(inicio, hoy, vent, previos):
    """(f0, completo, motivo): primer dia que se pide a Intervals."""
    w0 = max(inicio, hoy - timedelta(days=vent))
    if FULL:
        return inicio, True, "forzado (INTERVALS_COMPLETO)"
    if w0 <= inicio:
        return inicio, True, "la ventana cubre toda la temporada"
    for nombre, p in previos.items():
        if p is None:
            return inicio, True, f"falta {nombre}.json o no se puede leer"
        if p.get("desde") != inicio.isoformat():
            return inicio, True, f"{nombre}.json no empieza en el inicio de temporada ({p.get('desde')})"
        if str(p.get("hasta") or "") < (w0 - timedelta(days=1)).isoformat():
            return inicio, True, f"hueco en {nombre}.json: termina el {p.get('hasta')}, anterior a la ventana"
    cal = previos.get("calendario")
    if cal is not None and "eventos" not in cal:
        return inicio, True, "calendario.json sin 'eventos' (version anterior): reconstruccion unica"
    if cal is not None and any(isinstance(x, dict) and "hora" not in x for x in cal.get("eventos") or []):
        return inicio, True, "eventos sin 'hora' (version anterior a v111): reconstruccion unica"
    bie = previos.get("bienestar")
    if bie is not None and any(isinstance(x, dict) and ("pasos" not in x or "fatiga" not in x) for x in bie.get("datos") or []):
        return inicio, True, "bienestar sin 'pasos'/'fatiga' (version anterior a v121): reconstruccion unica"
    if cal is not None and any(isinstance(x, dict) and x.get("tipo") == "bici" and "id" not in x for x in cal.get("actividades") or []):
        return inicio, True, "actividades de bici sin 'id' (version anterior a v134): reconstruccion unica"
    if cal is not None and "notas" not in cal:
        return inicio, True, "calendario.json sin 'notas' (version anterior a v160): reconstruccion unica"
    if cal is not None and any(isinstance(x, dict) and "id" not in x for x in (cal.get("eventos") or []) + (cal.get("planificadas") or [])):
        return inicio, True, "eventos o planificadas sin 'id' (version anterior a v160): reconstruccion unica"
    return w0, False, "incremental"


def conservar(previo, clave, inicio, f0):
    """Filas del archivo previo con inicio <= fecha < f0 (lo que la ventana no vuelve a pedir)."""
    if not previo or f0 <= inicio:
        return []
    a, b = inicio.isoformat(), f0.isoformat()
    out = []
    for x in previo.get(clave) or []:
        f = str(x.get("fecha") or "") if isinstance(x, dict) else ""
        if a <= f < b:
            out.append(x)
    return out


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


def leer_intervalos(aid):
    """v134: intervalos que Intervals detecta en una actividad, en forma compacta y por orden de inicio.
    None si no se pudo leer (la ejecucion sigue; queda anotado en FALLOS_INT); [] si no hay ninguno."""
    try:
        d = get(f"/activity/{aid}/intervals")
    except SystemExit:
        FALLOS_INT.append(str(aid))
        return None
    out = []
    for x in (d.get("icu_intervals") if isinstance(d, dict) else None) or []:
        if not isinstance(x, dict):
            continue
        s = num(x.get("moving_time"))
        if s is None or s < 60 or num(x.get("average_watts")) is None:
            continue
        i = num(x.get("intensity"))
        out.append({"ini": r(x.get("start_index")), "s": r(s), "w": r(x.get("average_watts")),
                    "np": r(x.get("weighted_average_watts")), "fc": r(x.get("average_heartrate")),
                    "if": None if i is None else r(i / 100, 2), "dec": r(x.get("decoupling"), 1)})
    out.sort(key=lambda y: (y["ini"] is None, y["ini"] or 0))
    return out


# ---------------------------------------------------------------- conversion
def hora_actividad(a):
    """v217: hora local real de salida (HH:MM); None si Intervals no la trae."""
    h = str(a.get("start_date_local") or "")[11:16]
    return h if re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", h) else None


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
        "id": str(a.get("id")),   # v134
        "fecha": a["start_date_local"][:10],
        "hora": hora_actividad(a),   # v217
        "rodillo": 1 if a.get("trainer") or a.get("type") == "VirtualRide" else 0,   # v217
        "nombre": (a.get("name") or "")[:30],
        "tipo": tipo,
        "subtipo": a.get("sub_type"),
        "segundos": r(a.get("moving_time")),
        "km": r(a["distance"] / 1000, 2) if a.get("distance") else None,
        "pot_media": r(a.get("icu_average_watts")),
        "pot_norm": r(a.get("icu_weighted_avg_watts")),
        "fc_media": r(a.get("average_heartrate")),
        "temp": r(a.get("average_temp"), 1),   # v232: sudoracion (nivel de calor)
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
    o["rpe"] = r(a.get("icu_rpe"))   # v134
    o["ftp"] = r(a.get("icu_ftp"))   # v134
    o["zonas_pot"] = zp
    o["zonas_fc"] = a.get("icu_hr_zone_times") or None
    return o


def curva(tag):
    """Curva de potencia de Intervals. Devuelve (valores, ids, info):
    valores {segundos: vatios}; ids {segundos: id de la actividad donde se logro} (vacio si la
    respuesta no trae `activity_id` alineado con `secs`); info {id: {"fecha", "nombre"}} con los
    datos de las actividades que acompanan a la curva."""
    d = get(f"/athlete/{ATH}/power-curves", {"type": "Ride", "curves": tag})
    for c in d.get("list", []):
        secs, vals, aid = c.get("secs") or [], c.get("values") or [], c.get("activity_id") or []
        ids = {s: str(i) for s, i in zip(secs, aid) if i} if len(aid) == len(secs) else {}
        info = {}
        acts = d.get("activities")
        for k, x in (acts.items() if isinstance(acts, dict) else []):
            if isinstance(x, dict):
                f = str(x.get("start_date_local") or "")[:10]
                if re.fullmatch(r"\d{4}-\d{2}-\d{2}", f):
                    info[str(k)] = {"fecha": f, "nombre": str(x.get("name") or "")[:60]}
        return dict(zip(secs, vals)), ids, info
    return {}, {}, {}


CLAVES = {5: "5s", 10: "10", 15: "15", 30: "30", 60: "1min", 120: "120", 180: "180",
          300: "5min", 600: "10min", 900: "900", 1200: "20min", 1800: "1800", 3600: "60min"}


def potencias(c):
    return {k: r(max(v for t, v in c.items() if t >= s)) for s, k in CLAVES.items() if any(t >= s for t in c)}


def mejor_punto(c, s):
    """(duracion, vatios) del punto que `potencias` usa para la duracion `s`: la mayor potencia entre
    las duraciones >= s (en empate, la duracion menor). None si la curva no llega a `s`."""
    best = None
    for t in sorted(c):
        if t >= s and (best is None or c[t] > best[1]):
            best = (t, c[t])
    return best


def actividades_potencias(c, ids, info):
    """{clave: {"id", "fecha"}}: actividad donde se logro cada mejor potencia de `potencias(c)`.
    Sin id de actividad, la clave no aparece; con id pero sin fecha conocida, `fecha` es None."""
    out = {}
    for s, k in CLAVES.items():
        p = mejor_punto(c, s)
        aid = ids.get(p[0]) if p else None
        if aid:
            out[k] = {"id": aid, "fecha": (info.get(aid) or {}).get("fecha")}
    return out


# ---------------------------------------------------------------- planificadas
def num(v):
    try:
        return None if v is None or v == "" else float(v)
    except (TypeError, ValueError):
        return None


def redondeo(x):  # como Math.round de JavaScript
    return int(x + 0.5)


def hora_local(e):
    """Hora local de inicio (HH:MM) de un evento de Intervals; None si no la trae o es 00:00 (sin hora)."""
    h = str(e.get("start_date_local") or "")[11:16]
    return h if re.fullmatch(r"\d{2}:\d{2}", h) and h != "00:00" else None


def id_evento(e):
    """v160: id del evento de Intervals como texto (None si no lo trae)."""
    v = e.get("id")
    return None if v is None or v == "" else str(v)


def ext_evento(e):
    """v160: external_id del evento (identificador propio; None si no tiene)."""
    v = e.get("external_id")
    return None if v is None or v == "" else str(v)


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
            m = re.match(r"\s*([\d.]+)%\s*[-–]\s*([\d.]+)%", str(z.get("percentRange") or ""))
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
    lineas = [re.sub(r"^\s*[-•]\s*", "", x).strip() for x in str(e.get("description") or "").splitlines()]
    return out, [x for x in lineas if x]


NOTA_FUERZA = re.compile(r"(gimnasio|fuerza|strength|gym|pesas|sesión\s+\d+)", re.I)


def es_nota_fuerza(e):
    """Nota que la web trata como sesion de fuerza (desde v99). Mismo criterio que conv_evento."""
    return str(e.get("category") or "").upper() == "NOTE" and bool(
        NOTA_FUERZA.search(f"{e.get('name') or ''} {e.get('description') or ''}"))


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
    return {"id": id_evento(e), "external_id": ext_evento(e),   # v160
            "fecha": f, "hora": hora_local(e), "nombre": str(e.get("name") or "Entrenamiento"),
            "segundos": r(dur), "if": None if iff is None else r(iff / 100 if iff > 3 else iff, 2),
            "tss": r(tss), "bloques": bl, "pasos": ps}


def conv_evento(e, acts):
    """Entrenamiento planificado (pasado o futuro) para la revision semanal.
    `acts`: {id de actividad: actividad ya convertida}. Devuelve None si no es un entreno de bici/fuerza."""
    cat = str(e.get("category") or "").upper()
    f = str(e.get("start_date_local") or e.get("start_date") or "")[:10]
    if not f or e.get("hide_from_athlete"):
        return None
    nota = cat == "NOTE"
    if cat != "WORKOUT" and not (nota and NOTA_FUERZA.search(f"{e.get('name') or ''} {e.get('description') or ''}")):
        return None
    tipo = "fuerza" if nota else TIPOS.get(e.get("type"), "bici")
    if tipo not in ("bici", "fuerza"):
        return None
    wd = e.get("workout_doc") or {}
    dur = num(e.get("moving_time"))
    dur = dur if dur is not None else num(wd.get("duration"))
    iff = num(e.get("icu_intensity"))
    tss = num(e.get("icu_training_load"))
    tss = tss if tss is not None else num(e.get("load_target"))
    pid = e.get("paired_activity_id")
    o = {"id": id_evento(e), "external_id": ext_evento(e),   # v160
         "fecha": f, "hora": hora_local(e), "nombre": str(e.get("name") or "Entrenamiento")[:60],
         "segundos": r(dur), "tss": r(tss),
         "if": None if iff is None else r(iff / 100 if iff > 3 else iff, 2),
         "tipo": tipo, "nota": 1 if nota else 0, "emparejada": 1 if pid else 0, "act": None}
    a = acts.get(str(pid)) if pid else None
    if a:
        o["act"] = {"fecha": a["fecha"], "segundos": a["segundos"], "tss": a["tss"], "if": a["if"], "nombre": a["nombre"]}
    return o


def conv_nota(e):
    """v160: nota (category NOTE) de Intervals. Devuelve None si no es una nota o esta oculta.
    Las notas de descanso van aqui y NO en `eventos`/`planificadas`."""
    if str(e.get("category") or "").upper() != "NOTE" or e.get("hide_from_athlete"):
        return None
    f = str(e.get("start_date_local") or e.get("start_date") or "")[:10]
    if not f:
        return None
    fin = str(e.get("end_date_local") or e.get("end_date") or "")[:10]
    return {"id": id_evento(e), "external_id": ext_evento(e), "fecha": f, "fin": fin or None,
            "nombre": str(e.get("name") or "")[:60], "texto": str(e.get("description") or "")[:400],
            "en_eventos": 1 if es_nota_fuerza(e) else 0}


# ---------------------------------------------------------------- principal
def main():
    if not KEY:
        raise SystemExit("Falta INTERVALS_API_KEY")
    hoy = datetime.now(TZ).date()
    ahora = datetime.now(TZ).isoformat(timespec="seconds")
    inicio, vent = leer_config()

    if inicio > hoy:
        # La temporada aun no ha empezado: no se tocan los datos ya publicados.
        WARN.append(f"La temporada empieza el {inicio.isoformat()}: no se actualizan los datos hasta entonces")
        estado = {"generado": ahora, "rango": [inicio.isoformat(), hoy.isoformat()], "modo": "en espera",
                  "motivo": "inicio_temporada posterior a hoy", "avisos": WARN}
        escribir("estado.json", estado)
        print(json.dumps(estado, ensure_ascii=False, indent=1))
        return

    previos = {n: leer_previo(n + ".json") for n in ("calendario", "temporada", "bienestar")}
    f0, completo, motivo = decidir_ventana(inicio, hoy, vent, previos)
    FUTURO = 60
    act = leer_actividades(f0, hoy)
    ev = leer_eventos(f0, hoy + timedelta(days=FUTURO))
    wel = leer_wellness(f0, hoy)
    plan = {str(e["paired_activity_id"]): e for e in ev if e.get("paired_activity_id")}
    meta = {"version": 1, "actualizado": hoy.isoformat()}
    d0 = inicio.isoformat()

    # Calendario (actividades acumuladas de la temporada + sesiones planificadas futuras + eventos de la temporada)
    act_conv = [conv_actividad(a, plan) for a in act]

    # v134: intervalos de las actividades de bici de 20 min o mas. En incremental se reutilizan los ya
    # guardados salvo los de los ultimos REFRESCO_INT dias (Intervals puede reanalizar o editarse un intervalo).
    prev_int = {x["id"]: x.get("intervalos") for x in ((previos["calendario"] or {}).get("actividades") or [])
                if isinstance(x, dict) and x.get("id")}
    corte = (hoy - timedelta(days=REFRESCO_INT)).isoformat()
    n_pedidos = n_reutil = 0
    for c in act_conv:
        if c["tipo"] != "bici" or (c["segundos"] or 0) < INT_MIN_S:
            continue
        previo = prev_int.get(c["id"])
        if not completo and previo is not None and c["fecha"] < corte:
            c["intervalos"] = previo; n_reutil += 1
        else:
            c["intervalos"] = leer_intervalos(c["id"]); n_pedidos += 1
    if FALLOS_INT:
        WARN.append(f"Intervalos: no se pudieron leer {len(FALLOS_INT)} de {n_pedidos} actividades ("
                    + ", ".join(FALLOS_INT[:5]) + (", ..." if len(FALLOS_INT) > 5 else "") + ")")

    act_json = conservar(previos["calendario"], "actividades", inicio, f0) + act_conv
    acts_por_id = {str(a["id"]): c for a, c in zip(act, act_conv)}
    planif = sorted((x for x in (conv_planificada(e, hoy) for e in ev) if x), key=lambda x: x["fecha"])
    eventos = conservar(previos["calendario"], "eventos", inicio, f0) + [x for x in (conv_evento(e, acts_por_id) for e in ev) if x]
    eventos.sort(key=lambda x: x["fecha"])
    # v160: notas (descanso y demas) con su id, para poder vincularlas y, mas adelante, actualizarlas
    notas = conservar(previos["calendario"], "notas", inicio, f0) + [x for x in (conv_nota(e) for e in ev) if x]
    notas.sort(key=lambda x: x["fecha"])
    hasta_cal = max([hoy.isoformat()] + [x["fecha"] for x in planif])
    escribir("calendario.json", {"tipo": "calendario", **meta, "desde": d0,
             "hasta": hasta_cal, "actividades": act_json, "planificadas": planif, "eventos": eventos, "notas": notas})

    # Temporada
    ca = conservar(previos["temporada"], "ctl_atl", inicio, f0) + [
        {"fecha": k, "ctl": r(w["ctl"], 1), "atl": r(w["atl"], 1)}
        for k, w in sorted(wel.items()) if w.get("ctl") is not None and w.get("atl") is not None]
    simples = conservar(previos["temporada"], "actividades", inicio, f0)
    for c in act_conv:
        s = {"fecha": c["fecha"], "tipo": c["tipo"]}
        if c["tipo"] == "bici":
            s.update({"km": c["km"], "segundos": c["segundos"], "desnivel": c["desnivel"], "tss": c["tss"]})
        else:
            s["segundos"] = c["segundos"]
        simples.append(s)
    escribir("temporada.json", {"tipo": "temporada", **meta, "desde": d0,
             "hasta": hoy.isoformat(), "ctl_atl": ca, "actividades": simples})

    # Bienestar (acumulado de la temporada; antes solo los ultimos 28 dias)
    datos = conservar(previos["bienestar"], "datos", inicio, f0)
    for k, w in sorted(wel.items()):
        fila = {"fecha": k, "hrv": w.get("hrv"), "fc_reposo": w.get("restingHR"),
                "sueno_h": r(w["sleepSecs"] / 3600, 1) if w.get("sleepSecs") else None,
                "peso": w.get("weight"),
                "pasos": r(w["steps"]) if num(w.get("steps")) is not None else None,   # v121
                "fatiga": r(w["fatigue"]) if num(w.get("fatigue")) is not None else None}   # v121
        if any(v is not None for k2, v in fila.items() if k2 != "fecha"):
            datos.append(fila)
    escribir("bienestar.json", {"tipo": "bienestar", **meta, "desde": d0,
             "hasta": hoy.isoformat(), "datos": datos})

    # Rendimiento (curva de potencia de toda la temporada: una consulta, no incremental)
    ef = None
    for k in sorted(wel, reverse=True):
        for s in wel[k].get("sportInfo") or []:
            if s.get("type") == "Ride" and s.get("eftp"):
                ef = {"fecha": k, "valor": r(s["eftp"])}; break
        if ef: break
    if ef is None:  # sin eFTP en la ventana: conservar el ultimo valor publicado
        ant = (leer_previo("rendimiento.json") or {}).get("eftp")
        if isinstance(ant, dict) and ant.get("valor"):
            ef = ant
    c27, i27, n27 = curva(f"r.{d0}.{hoy.isoformat()}")
    c45, i45, n45 = curva("45d")
    chis, ihis, nhis = curva("all")
    for nom, c, ids in (("temporada27", c27, i27), ("u45", c45, i45), ("historico", chis, ihis)):
        if not c:
            WARN.append(f"Curva de potencia vacia: {nom}")
        elif not ids:
            WARN.append(f"Curva de potencia sin id de actividad: {nom}")
    # v239: curva de 90 dias (kJ de un test). Si falla, la ejecucion sigue y la web usa el historico
    try:
        c90 = curva("90d")[0]
    except SystemExit:
        c90 = {}
    if not c90:
        WARN.append("Curva de potencia vacia: 90 dias")
    act27, act45, acthis = actividades_potencias(c27, i27, n27), actividades_potencias(c45, i45, n45), actividades_potencias(chis, ihis, nhis)
    sin_fecha = sum(1 for o in (act27, act45, acthis) for x in o.values() if not x["fecha"])
    if sin_fecha:
        WARN.append(f"Mejores potencias: {sin_fecha} actividades sin fecha conocida")
    rend = {"tipo": "rendimiento", **meta,
            "temporada27": {"desde": d0, "hasta": hoy.isoformat(), "potencias": potencias(c27), "actividades": act27},
            "u45": {"desde": (hoy - timedelta(days=45)).isoformat(), "hasta": hoy.isoformat(), "potencias": potencias(c45), "actividades": act45},
            "u90": {"desde": (hoy - timedelta(days=90)).isoformat(), "hasta": hoy.isoformat(), "potencias": potencias(c90)},
            "historico": {"potencias": potencias(chis), "actividades": acthis}}
    if ef:
        rend["eftp"] = ef
    escribir("rendimiento.json", rend)

    # Comprobacion de cobertura (nada falla en silencio)
    dias = (hoy - inicio).days + 1
    if len(ca) < dias - 2:
        WARN.append(f"CTL/ATL: {len(ca)} de {dias} dias")
    if not act_json:
        WARN.append("Sin actividades en el rango")
    # v160: ids duplicados entre eventos y notas (no deberia pasar; si pasa, el vinculo seria ambiguo)
    ids_ev = [x["id"] for x in eventos + notas if isinstance(x, dict) and x.get("id")]
    ids_dup = {i for i in ids_ev if ids_ev.count(i) > 1} - {x["id"] for x in notas if x.get("en_eventos")}
    if ids_dup:
        WARN.append("Eventos con id repetido: " + ", ".join(sorted(ids_dup)[:5]))
    dias_wel = {x["fecha"] for x in ca} | {x["fecha"] for x in datos}
    con_pasos = [x for x in datos if x.get("pasos") is not None]
    con_fatiga = [x for x in datos if x.get("fatiga") is not None]
    reciente = (hoy - timedelta(days=14)).isoformat()
    if not any(x["fecha"] >= reciente for x in con_pasos):
        WARN.append("Pasos: ningun dia de los ultimos 14 con pasos en el wellness de Intervals")
    bicis = [x for x in act_json if isinstance(x, dict) and x.get("tipo") == "bici" and (x.get("segundos") or 0) >= INT_MIN_S]
    estado = {"generado": ahora, "rango": [d0, hoy.isoformat()],
              "modo": "completo" if completo else "incremental", "motivo": motivo,
              "ventana": [f0.isoformat(), hoy.isoformat()],
              "actividades": len(act_json), "dias_wellness": len(dias_wel), "dias_ctl_atl": len(ca),
              "dias_bienestar_exportados": len(datos), "dias_con_pasos": len(con_pasos), "dias_con_fatiga": len(con_fatiga),
              "planificadas": len(planif),
              "eventos": len(eventos), "eventos_emparejados": sum(1 for x in eventos if x["emparejada"]),
              "eventos_con_hora": sum(1 for x in eventos if x.get("hora")),
              "eventos_con_id": sum(1 for x in eventos if x.get("id")),   # v160
              "notas": len(notas), "notas_con_id": sum(1 for x in notas if x.get("id")),   # v160
              "mejores_potencias_con_actividad": [len(act27), len(act45), len(acthis)],
              "bicis_20min": len(bicis), "bicis_con_intervalos": sum(1 for x in bicis if x.get("intervalos") is not None),
              "intervalos_pedidos": n_pedidos, "intervalos_reutilizados": n_reutil,
              "bicis_con_rpe": sum(1 for x in act_json if isinstance(x, dict) and x.get("tipo") == "bici" and x.get("rpe") is not None),
              "avisos": WARN}
    escribir("estado.json", estado)
    print(json.dumps(estado, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
