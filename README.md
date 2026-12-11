# DigiGrow Solutions: concept websites

Four animated concept websites by DigiGrow Solutions, Lucknow. Every business here is fictional.

| Folder | Concept | What it shows |
| --- | --- | --- |
| `zafraan/` | Awadhi restaurant | Animated menu, running order total, table booking |
| `brightline/` | Dental clinic | Four-step appointment booking |
| `riverstone/` | Luxury real estate | Animated skyline, floor plans, EMI calculator, site visit booking |
| `velour/` | Skin clinic | Treatment finder quiz, before/after slider, consultation booking |

Plain HTML, CSS and JavaScript with no build step. Smooth scrolling uses [Lenis](https://github.com/darkroomengineering/lenis) (MIT, vendored in `shared/`).

## Run locally

```bash
python3 -m http.server 5181
```

## Host on GitHub Pages

Push this folder to a GitHub repository, then in **Settings → Pages** choose **Deploy from a branch**, branch `main`, folder `/ (root)`.

Forms are demos: nothing is sent anywhere.
