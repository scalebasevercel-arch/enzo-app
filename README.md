# Enzo — Fase 0 bevis-skive

Minimal Vite/React-app der beviser at auth + RPC virker fra en **ægte Vercel-origin**
med **default Supabase-config** — ingen af n8n-hackene (window-eksponering,
memory-storage, fragment-fangst, null-CORS).

## Deploy (vælg én)

**A) Vercel CLI (hurtigst):**
```bash
npm i -g vercel
cd enzo-fase0
npm install
vercel            # følg prompts, vælg ScaleBase-team, accepter Vite-preset
# -> giver en https://<navn>.vercel.app URL
```

**B) GitHub → Vercel:**
1. Opret et repo, push denne mappe.
2. vercel.com/new → importér repo → Vercel auto-detekterer Vite → Deploy.

Vercel bygger selv (`npm run build`, output `dist/`). Ingen ekstra config nødvendig.

## Efter deploy — tilføj URL til Supabase (til senere flows)
Authentication → URL Configuration → Redirect URLs på projekt `vakumjnnmfyqkcoxqcra`:
tilføj `https://<navn>.vercel.app/**`.
(Ikke nødvendigt for selve login-testen — `signInWithPassword` bruger ikke redirects —
men gør recovery/invite klar til Fase 1.)

## Bevis-kriterium (tjek på den live URL)
1. **Login virker** fra Vercel-URL'en: log ind med `william@casafood.dk`.
   Miljø-kortet skal vise `origin: https://…vercel.app ✓ (ægte)` — IKKE `null`.
2. **Session persisterer i localStorage**: efter login viser kortet en
   `sb-vakumjnnmfyqkcoxqcra-auth-token`-nøgle. **Genindlæs siden** → du er stadig
   logget ind (den var tom/memory-only i n8n). Bekræft i DevTools →
   Application → Local Storage at nøglen findes.
3. **RPC uden hack**: vælg `dashboard_data` → Kald → Williams data kommer retur
   (ingen window-hack, ingen null-CORS-workaround).

Grønt på alle tre = hele hack-klassen er død, og portering til Vercel er sikker.
