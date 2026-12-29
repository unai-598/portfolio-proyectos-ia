"""Compara MAPA-ARCHIVOS.md con los archivos que hay de verdad en el proyecto.

Uso: python comprobar_mapa.py [carpeta del proyecto]
Solo mira nombres: no abre ningún archivo aparte del mapa.
Termina con 0 si el mapa está completo y con 1 si hay algo que arreglar.
"""
import os
import re
import sys
from pathlib import Path
from urllib.parse import unquote

MAPA = "MAPA-ARCHIVOS.md"
# Carpetas que se crean solas: basta con nombrarlas, sin mirar dentro.
AUTOMATICAS = {"node_modules", "dist", "build", ".astro", ".next", ".vercel", ".temp", ".branches"}
RUTAS_AUTOMATICAS = {"scripts/output"}
# Ni siquiera hace falta nombrarlas.
IGNORADAS = {".git", "__pycache__"}
ARCHIVOS_IGNORADOS = {".DS_Store", "Thumbs.db", MAPA}
# El código se explica archivo por archivo: no vale enlazar solo su carpeta.
CODIGO = {".astro", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".css", ".scss",
          ".py", ".sql", ".vue", ".svelte", ".php"}


def es_secreto(ruta):
    nombre = ruta.rsplit("/", 1)[-1]
    return nombre == ".env" or (nombre.startswith(".env.") and nombre != ".env.example")


def recorrer(raiz):
    archivos, automaticas = [], []
    for actual, carpetas, nombres in os.walk(raiz):
        base = Path(actual).relative_to(raiz).as_posix()
        base = "" if base == "." else base + "/"
        for c in sorted(carpetas):
            if c in AUTOMATICAS or base + c in RUTAS_AUTOMATICAS:
                automaticas.append(base + c + "/")
        carpetas[:] = sorted(c for c in carpetas if c not in IGNORADAS
                             and base + c + "/" not in automaticas)
        archivos += [base + n for n in sorted(nombres) if n not in ARCHIVOS_IGNORADOS]
    return archivos, automaticas


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    raiz = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    if not raiz.is_dir():
        sys.exit(f"No existe la carpeta {raiz}")
    archivos, automaticas = recorrer(raiz)
    mapa = raiz / MAPA
    texto = mapa.read_text(encoding="utf-8") if mapa.exists() else ""

    # Solo cuenta la primera columna de «Archivo por archivo».
    detalle = texto.partition("## Archivo por archivo")[2]
    enlazados, grupos, nombrados = set(), {}, set()
    for linea in detalle.splitlines():
        if not linea.startswith("|"):
            continue
        celda = linea.split("|")[1]
        for con_signos, normal in re.findall(r"\]\((?:<([^>]+)>|([^)\s]+))\)", celda):
            ruta = unquote(con_signos or normal).removeprefix("./")
            if ruta.endswith("/"):
                numero = re.search(r"(\d+) archivos?", linea)
                grupos[ruta] = int(numero.group(1)) if numero else None
            else:
                enlazados.add(ruta)
        nombrados.update(re.findall(r"`([^`]+)`", celda))

    faltan, sobran, numeros = [], [], []
    for a in archivos:
        if es_secreto(a):
            if a not in nombrados:
                faltan.append(f"{a}  (clave secreta: nómbralo sin enlace y no lo abras)")
            continue
        if a in enlazados:
            continue
        en_skill = a.startswith(".claude/skills/")
        en_grupo = any(a.startswith(g) for g in grupos)
        if en_grupo and (en_skill or Path(a).suffix.lower() not in CODIGO):
            continue
        faltan.append(a + ("  (es código: necesita su propio enlace)" if en_grupo else ""))
    faltan += [f"{c}  (carpeta automática: nómbrala sin enlace)" for c in automaticas if c not in nombrados]

    sobran += sorted(e for e in enlazados if e not in archivos)
    for g, numero in grupos.items():
        reales = sum(a.startswith(g) for a in archivos)
        if not reales:
            sobran.append(g)
        elif not g.startswith(".claude/skills/") and numero != reales:
            numeros.append(f"{g}  pone {numero if numero is not None else 'nada'} y hay {reales}")
    for n in sorted(nombrados):
        if es_secreto(n) and n not in archivos or n.endswith("/") and n not in automaticas:
            sobran.append(n)

    if not mapa.exists():
        print(f"Todavía no existe {MAPA}.\n")
    for titulo, lista in (("FALTAN en el mapa", faltan), ("SOBRAN (ya no existen)", sobran),
                          ("NÚMERO de archivos mal puesto", numeros)):
        if lista:
            print(f"{titulo}: {len(lista)}")
            print("\n".join(f"  - {x}" for x in lista) + "\n")
    if faltan or sobran or numeros:
        return 1
    print(f"Mapa completo: {len(archivos)} archivos y {len(automaticas)} carpetas automáticas.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
