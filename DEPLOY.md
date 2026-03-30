# FinanceOS — Ghid Deploy în 15 Minute
## Link extern profesional, fără să se vadă că e Claude

---

## Ce vei obține
Un link de forma: **https://financeos-demo.vercel.app**
(sau domeniu propriu: **https://financeos.ro**)

---

## Pasul 1 — Creează cont GitHub (2 min)
1. Mergi pe **github.com** → Sign up (dacă nu ai cont)
2. Creează repository nou: **New repository**
   - Name: `financeos`
   - Public ✓
   - Click **Create repository**

---

## Pasul 2 — Uploadează fișierele (3 min)

Structura de fișiere (descarcă din Claude și pune exact așa):
```
financeos/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    └── App.jsx
```

Pe GitHub:
1. Click **Add file** → **Upload files**
2. Trage toate fișierele
3. Click **Commit changes**

---

## Pasul 3 — Deploy pe Vercel (5 min)
1. Mergi pe **vercel.com** → Sign up with GitHub
2. Click **New Project**
3. Importă repository-ul `financeos`
4. Vercel detectează automat Vite → Click **Deploy**
5. Aștepți ~2 minute → GATA!

Vei primi link-ul: `https://financeos-[hash].vercel.app`

---

## Pasul 4 — Adaugă API Key Claude (1 min)
**IMPORTANT pentru funcționalitatea AI:**

1. Pe Vercel → Settings → **Environment Variables**
2. Adaugă:
   - Name: `VITE_ANTHROPIC_API_KEY`
   - Value: `sk-ant-...` (API key-ul tău Anthropic)
3. Click **Save** → Redeploy

Obții API key de pe: **console.anthropic.com**

---

## Conturi demo pentru testare
| Email | Parolă | Firmă |
|---|---|---|
| admin@medclinic.ro | demo1234 | MedClinic Premium SRL |
| admin@autoservice.ro | demo1234 | AutoService Expert SRL |

---

## Domeniu propriu (opțional, 5 min extra)
1. Vercel → Settings → **Domains**
2. Adaugă `financeos.ro` (sau ce domeniu vrei)
3. Setezi DNS-ul la registrar → automat

---

## Ce funcționează în demo
✅ Login cu user/parolă per client
✅ Date izolate per firmă  
✅ Trezorerie, P&L, Taxe, Bilanț, Piață
✅ Curs EUR/RON live (ECB)
✅ CFO AI Advisor cu context financiar real
✅ Analiză macro generată de AI
✅ Design profesional — nu se vede că e Claude

---

## Pasul următor după testare
**Conectare Supabase** = date reale, multi-client complet, auth securizat
→ Durată: ~1 zi · Cost: gratuit până la 500 clienți activi
