"""AFF v238 · Instala el ZIP subido a la raiz del repositorio (vNNN.zip) y lo borra.
Solo escribe en docs/ y scripts/. En docs/datos solo pone config.json y anteriores.json, y solo si no existen."""
import glob, os, sys, zipfile
OK_DATOS = {"docs/datos/config.json", "docs/datos/anteriores.json"}
zips = sorted(glob.glob("*.zip"), key=lambda z: (len(z), z))
for z in zips:
    n = 0
    with zipfile.ZipFile(z) as f:
        if f.testzip():
            sys.exit(f"::error::{z} esta danado: subelo otra vez")
        for i in f.infolist():
            p = i.filename
            if i.is_dir():
                continue
            if p != os.path.normpath(p) or p.startswith(("/", "..")) or not p.startswith(("docs/", "scripts/")):
                print("Fuera de sitio, no se instala:", p); continue
            if p.startswith("docs/datos/") and (p not in OK_DATOS or os.path.exists(p)):
                continue
            os.makedirs(os.path.dirname(p), exist_ok=True)
            with open(p, "wb") as o:
                o.write(f.read(i))
            n += 1
    os.remove(z)
    print(f"{z}: {n} archivos instalados")
