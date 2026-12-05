# RSA factoring model

A model from [Event Neutral](https://eventneutral.com): when will the RSA-2048 and RSA-1024 challenge numbers be factored? Built around Kalshi's `KXRSA2048` and `KXRSA1024` markets.

- `index.html`: the Question page (served at rsa-factoring-model.eventneutral.com; pushing `main` publishes). `rules/`: the markets' rules.
- `model/`: the interactive Model page. `model/model.js` holds the maths: three paths (quantum, brute force, new classical method) combined per size; the RSA-2048 quantum curve is the RSA-1024 curve stretched in time.
- `model/inputs.json`: the forecast's inputs. Edit inputs here only.
- The look shared by Event Neutral pages (styles, light/dark switch, D3, sliders) is loaded from `https://eventneutral.com/kit/v1/`. Its source is in the `event-neutral-site` repository.

## At each update

1. Check quantum roadmap milestones as they fall due, new resource estimates, factoring records and any announced RSA-1024 attempt.
2. Add a line to the Model page's update log.

---

Started 2026-12-04. Nothing here is financial advice.

License: MIT, see [LICENSE](LICENSE).
