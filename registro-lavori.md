# Registro dei lavori sul portfolio

Diario dei lavori fatti con Jarvis sul portfolio: cosa non andava, cosa si è deciso, cosa è stato fatto e salvato, così lo ritrovi anche senza Jarvis.

---

## 1 dicembre 2026 — Modifica favicon portfolio e dieta

**Problema**
Portfolio e Dieta mostravano la stessa icona: il portfolio non ne dichiarava una e il browser usava quella della Dieta (stesso dominio, con la Dieta sotto `/Dieta/`).

**Decisione**
L'icona della Dieta resta invariata; il portfolio ne ha una nuova.

**Fatto**
- Creato `favicon.svg`: una L color carta su un quadrato nero arrotondato, con un quadratino rosa.
- Creato `site.webmanifest`.
- Entrambi collegati in `_layouts/default.html`, `admin/index.html`, `lab/` e `prove/`, con `?v=20261201`.

**Salvato**
Commit `9450a31`, pubblicato online il 1 dicembre 2026.

**Da fare**
- Icona PNG 180x180 per la Home dell'iPhone.
- `favicon.ico`.
