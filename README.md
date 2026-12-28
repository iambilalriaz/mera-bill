# Mera Bill

Fetch your electricity bill, read your meter from a photo, and see how many units you
have used since your last bill — plus an estimate of what the next one will cost.

Built for Pakistani distribution companies (DISCOs). MEPCO, LESCO and FESCO are
implemented; the remaining DISCOs are listed but disabled. No code outside
`lib/providers/` is aware of which providers exist.

## Running locally

```bash
npm install
```

Copy the environment template and add a Gemini API key (from
<https://aistudio.google.com/apikey>):

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

Then open <http://localhost:3000>. The app is mobile-first — use your browser's
device toolbar, or open it on your phone, since the photo step uses the camera.

Other scripts:

```bash
npm run build && npm start
```

```bash
npm run typecheck
```

Photo reading is optional: without `GEMINI_API_KEY` the app still works, it just
tells the user to type the reading in instead.

## Deploying: the portal is geo-fenced to Pakistan

`bill.pitc.com.pk` (203.215.173.235) accepts TCP connections only from inside Pakistan.
Measured from 25 nodes worldwide, **none** could complete a handshake, while the same
request from a Pakistani connection completes in ~66 ms. From a host outside Pakistan
every lookup therefore fails with `UND_ERR_CONNECT_TIMEOUT` or `ETIMEDOUT` — SYN sent,
nothing returned. **No amount of timeout tuning or retrying changes this, and no Vercel
region fixes it.**

So a deployment needs an egress inside Pakistan. Set `BILL_PORTAL_PROXY_URL` to an HTTP
proxy that egresses there and `lib/providers/pitc.ts` routes portal traffic through it
with no other change; without it, lookups fail wherever the app is hosted outside the
country.

Two traps worth recording, both measured rather than assumed:

- **Do not pin functions to `bom1` (Mumbai).** India blocks Pakistani networks — all
  three Indian nodes tested failed against *both* `bill.pitc.com.pk` and the unfenced
  `mepco.com.pk`. Mumbai cannot reach a Pakistani proxy either. The default `iad1`
  reaches Pakistani address space fine (`mepco.com.pk` in ~0.7 s from New York).
- **The fence is specific to the bill portal.** `mepco.com.pk` (163.61.25.38) answers
  from the US and Europe, so a general "Pakistan is unreachable" theory is wrong — but
  MEPCO's site only links back to `bill.pitc.com.pk`, so it is not an alternative
  source of bill data.

The Android app sidesteps this whole problem instead of routing around it — see
"Native app (Android)" below.

## Native app (Android): the other way past the geo-fence

The proxy above fixes the geo-fence for a *web* deployment. The Android app fixes the
same problem a different way: instead of a server somewhere reaching into Pakistan, the
request runs on the user's own phone, which is already there.

The app is the same Next.js site wrapped by [Capacitor](https://capacitorjs.com/).
`capacitor.config.ts` points its WebView at the live Vercel deployment rather than a
bundled static export — the app has server-rendered routes and API endpoints a static
export can't carry, so the shell just loads the real site. The only thing that changes
on-device is how the bill lookup itself is made:

- **On the web**, `lib/billLookup.ts` calls `POST /api/bill/challenge` and then
  `POST /api/bill`, which run `lib/providers/pitc.ts` server-side (the proxy-routed path
  above).
- **Inside the native app** (`Capacitor.isNativePlatform()`), it calls
  `lib/providers/pitcNative.ts` instead, which fetches `bill.pitc.com.pk` directly from
  the device using Capacitor's native HTTP layer. Native networking isn't subject to the
  browser's CORS/credentials rule that blocks a plain in-page `fetch()` from carrying the
  portal's session cookie — confirmed on-device: the session cookie is carried
  automatically between the search and postback requests, no manual cookie handling
  needed, unlike the server-side flow.

`pitcNative.ts` deliberately reimplements parsing with `DOMParser`/`querySelectorAll`
instead of reusing `pitc.ts`'s cheerio-based version: cheerio (and the server's `undici`
proxy agent) must stay out of the client bundle, and `app/page.tsx`'s server-only
registry lookup is avoided for the same reason. Its CSS selectors mirror `pitc.ts`'s —
**a portal markup change needs both files updated.**

Building it: `npx cap sync android` after any web change, then build via Android Studio
or `cd android && ./gradlew assembleDebug` (needs a JDK and the Android SDK command-line
tools — no Android Studio install required for the CLI path). The app icon and splash
screen are generated from `assets/` with `npx capacitor-assets generate --android`; edit
`public/icon.svg` and rerun that if the brand mark changes.

## How it fits together

| Path | Role |
| --- | --- |
| `lib/providers/types.ts` | `BillProvider` / `UtilityBillData` contracts, `BillProviderError` |
| `lib/providers/pitc.ts` | The shared PITC portal flow (server-side): session postback, selectors, parsing |
| `lib/providers/pitcNative.ts` | The same flow, on-device for the Android app — see above |
| `lib/providers/{mepco,lesco,fesco}.ts` | One line each — a code and a label |
| `lib/providers/registry.ts` | `getProvider(code)` factory — the only file that knows which adapters exist |
| `lib/providers/catalog.ts` | DISCO list for the dropdown; `enabled` is derived from the registry |
| `capacitor.config.ts` / `android/` | The Android app shell — see "Native app" above |
| `lib/billLookup.ts` | The two lookup steps for the UI — picks the API or the on-device flow |
| `components/bill/` | The bill screen: captcha lookup, the bill, this month's use, the history chart |
| `components/ui.tsx` | Buttons, panels, fields — every screen is built from these |
| `app/globals.css` / `tailwind.config.ts` | Colour tokens by role, one set each for light and dark. Ultramarine is the bill and every action, tangerine is current use, lime is the one thing to look at first |
| `app/fonts/` | Big Shoulders for figures and headings, Hanken Grotesk for text. Served by the app itself |
| `components/home/` | The welcome screen, and the dashboard once a meter is saved |
| `lib/theme.ts` / `lib/themeScript.ts` | Light, dark or automatic; the script applies it before first paint |
| `lib/navigation.ts` | Keeps the history in the shape the back button needs — see below |
| `lib/usage.ts` | The bill history as chart points and summary figures |
| `lib/billDate.ts` | Parses the `"30 JUN 26"` bill date format; returns `null` rather than throwing |
| `lib/consumption.ts` | Units consumed, days elapsed, units/day, and the "this looks wrong" warnings |
| `lib/meterVision.ts` | Gemini call + strict JSON parsing of the meter reading |
| `lib/billEstimate.ts` | Category detection, energy + fixed charges, and the quoted range |
| `lib/tariffs/mepcoA1Residential.ts` | The NEPRA rates, transcribed. Edit here when the tariff is revised |
| `lib/tariffs/index.ts` | `getSchedule(providerCode)` — which schedule applies to a bill |
| `lib/meters.ts` | Saved meters with their last bill and readings, in localStorage. Defensive on every read |
| `app/api/bill/challenge` | `POST { providerCode, referenceNo }` → `{ image, session }` |
| `app/api/bill` | `POST { providerCode, referenceNo, session, code }` → `UtilityBillData` |
| `app/api/extract-reading` | `POST multipart/form-data` with `image` → `{ reading, confidence, rawText, meterType }` |

`app/page.tsx` is a server component so the provider list comes from the registry
without pulling the server-only parsing code (cheerio) into the client bundle. The
estimate needs no server call at all: the rates are public and the arithmetic is small.

**Saved bills.** Every portal lookup costs the user a captcha, so the last bill of each
meter is stored on the device and opens instantly. The refresh button fetches a new one.

**The back button.** Tabs replace each other in the history and Home steps back to the
existing entry, so back always goes bill → list, tab → home. An open sheet adds an entry
of its own, so back closes it first. The Android app walks that same history in
`MainActivity.java` and asks for a second press before leaving; without that code
Capacitor closes the app on the first press. Changes there need a new APK, unlike the
rest of the app, which updates with the site.

## Adding another DISCO

If it is on the PITC portal (`bill.pitc.com.pk/<code>bill`), it is two lines:

```ts
// lib/providers/gepco.ts
import { createPitcProvider } from "./pitc";
export const gepcoProvider = createPitcProvider({ code: "gepco", label: "GEPCO" });
```

then register it in `lib/providers/registry.ts`. The dropdown entry switches from
"coming soon" to selectable on its own — the catalog reads `enabled` from the registry.

A DISCO on its own portal instead implements `BillProvider` (`code`, `label`,
`openChallenge`, `fetchBill`) directly; the registry does not care which route a provider took.

## How the PITC portal fetch works

`GET /<code>bill/general?refno=X` does **not** work on its own — it 302s back to the
search page. The bill is only served to a session that has submitted the search form,
and since December 2026 that form carries a captcha. So a lookup has two halves in
`lib/providers/pitc.ts`, with the user in between:

1. `GET /<code>bill` — collects the `ASP.NET_SessionId` and `__RequestVerificationToken`
   cookies plus the WebForms hidden fields (`__VIEWSTATE`, `__EVENTVALIDATION`, …).
2. `GET /CaptchaImageHandler.ashx` with those cookies — the image, shown to the user.
3. `POST /<code>bill` — replays the fields with `searchTextBox=<referenceNo>` and
   `captchaInput=<what the user typed>`.
4. Follows the redirect to `/general?refno=…` carrying the cookies, and parses that.

The code only counts for the session that issued it, so the cookies and fields go to the
browser with the image and come back with the answer (serverless instances share no
memory). The user always answers the captcha: the app does not try to read it.

Dropping any hidden field makes the portal silently return the search page again,
which surfaces as "no bill found" rather than an error — worth knowing when debugging.

## How the cost estimate works

Rates come from the NEPRA notification of 11 Feb 2026 (A-1 General Supply —
Residential), transcribed into `lib/tariffs/mepcoA1Residential.ts`. That file is a
copy of the gazette and nothing else: when NEPRA revises the tariff, edit the rates
there and no other code changes. `lib/tariffs/index.ts` maps a provider to a
schedule, so a DISCO or category that diverges becomes a new file rather than a
conditional in the estimate.

Three things decide the answer:

- **Category.** Protected households pay roughly half what unprotected ones pay for
  the same units, and nothing on the bill states which you are — it is read off the
  consumption history. Every available month at or below 200 units means protected;
  one month above it does not. With no history we assume unprotected, which is both
  the common case and the higher figure.
- **Energy charge**, worked out differently per category. Protected is
  **progressive**: units in 1–100 at that band's rate, units in 101–200 at that
  band's. Unprotected is **flat**: the whole consumption is charged at the rate of
  the single band it lands in, so 205 units are 205 units at the 201–300 rate, and
  crossing a band edge re-prices every unit rather than just the new one.
- **Fixed charge**, the landed band's Rs/kW figure times the sanctioned load parsed
  from the bill's `SAN LOAD` field. Absent that field, 1 kW is assumed.

What the notification cannot tell us is GST, electricity duty, the fuel price
adjustment, TV fee and the surcharges — none are calculable without live data, and
together they are worth about 30% of the bill. `SURCHARGE_MULTIPLIER` in
`lib/billEstimate.ts` carries that uplift, measured against real MEPCO and LESCO
bills. It is an observed figure rather than a notified one, which is exactly why the
result is presented as a range and hedged in the UI.

Lifeline rates are transcribed but not yet selected: qualifying depends on a
sanctioned-load limit the bill does not state, so very low usage is treated as
protected's first band. That over-states such a bill rather than under-stating it.

## Error handling

| Situation | Behaviour |
| --- | --- |
| Reference number isn't 10–20 digits | 400, before any network call |
| Unknown provider code | 400 naming the providers that do work |
| Wrong or expired captcha code | 422 with kind `captcha`; the UI loads a new image and says why |
| No bill for that reference number | 404 — the portal returns its search page, which the parser detects |
| Portal unreachable / slow | 502 after a 20s timeout (per request; a lookup makes four) |
| Bill page markup changed | 502, and the missing field names are logged server-side |
| Gemini returns no reading | 422 with `suggestManualEntry`, and the UI offers manual entry |
| Gemini low confidence | 200 — the reading is shown as editable with a warning, never blocked |
| Gemini quota exhausted / bad key | 429 / 503 with a message saying which it is |
| Bill reading date unparseable | Units still computed; days and average show "N/A" |
| Reading lower than the bill, or implausibly high | Soft warning, results still shown |
| Bill omits `SAN LOAD` | Fixed charges assume 1 kW rather than failing the estimate |
| localStorage unavailable or corrupt | Saved meters degrade to empty; lookups still work |
| Android app opened offline | `public/offline.html`, bundled in the APK, with a retry |

## Notes / limitations

- Verified end to end against real MEPCO and LESCO bills. FESCO uses the identical
  portal and parses the same markup, but has not been checked against a real FESCO
  reference number yet.
- A lookup costs four requests to the portal, so it takes a few seconds. There is no
  server-side caching; the device keeps the last bill it fetched.
- Bills are fetched server-side, so the browser never calls the DISCO portal directly.
- No database. Saved meters, bills and readings live in the browser's localStorage and
  belong to the device, not to an account.
- `SAN LOAD` is read by searching the bill page for the label rather than by a fixed
  selector, because we have not pinned down its markup against a real bill. It has
  not been confirmed against live HTML — if fixed charges look wrong, check this
  first (`labelledValue` in `lib/providers/pitc.ts`).
- Checked against 29 recent months across five real bills, the quoted range contains
  the actual billed amount 21 times. Nearly every miss is a consumer who changed
  category part-way through the year, which one category per consumer cannot
  represent, or a month carrying arrears — not the slab arithmetic, which is exact.
- The surcharge uplift is measured from a handful of bills, not notified. It is the
  weakest number in the estimate and the first thing to revisit if the ranges drift.
- Tariff category is inferred from consumption history: nothing on a PITC bill states
  whether a consumer is protected. A household near the 200-unit line may be
  classified either way, which moves the estimate by roughly half.
