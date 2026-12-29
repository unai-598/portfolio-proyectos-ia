"""Hook UserPromptSubmit: si el usuario pide publicar o desplegar la web, recuerda a Claude usar la skill publicar-web."""
import json
import re
import sys

datos = json.loads(sys.stdin.buffer.read().decode("utf-8"))
texto = datos.get("prompt", "").lower()

accion = re.search(r"\b(publi[cq]\w*|despleg\w*|desplieg\w*|s[uú]b[eiao]\w*|s[uú]bi\w*|deploy\w*)\b", texto)
destino = re.search(r"\b(web|vercel|producci[oó]n|github)\b", texto)

if accion and destino:
    print(json.dumps({
        "hookSpecificOutput": {
            "hookEventName": "UserPromptSubmit",
            "additionalContext": (
                "El usuario pide publicar o desplegar la web. Antes de hacer nada, "
                "carga y sigue la skill publicar-web. Recuerda que commits, push y "
                "despliegues necesitan autorización expresa del usuario (CLAUDE.md)."
            ),
        }
    }))
