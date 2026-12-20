# BotizLab

La web de los proyectos de BotizLab, en https://botizlab.github.io. Es estática, sin compilación: lo que se sube a `main` se publica en un minuto.

| Carpeta | Qué es |
| --- | --- |
| `index.html`, `css/`, `js/` | La portada, con un canal por proyecto |
| `guardia/` | De guardia, el juego de urgencias. Tiene sus propias pruebas: `cd guardia; node --test pruebas/` |
| `juego/` | GymSpeak Runner, que se juega moviendo el cuerpo |
| `raimon/` | Cómo está hecho el Proyecto Raimon |
| `cuenta/` | La cuenta, común a todo |

Para añadir un proyecto, copia en `index.html` un `<li>` de la plaza y su `<dialog>`.
