# Amr Portfolio — handoff / حالة المشروع

Updated **2026-12-15 (Africa/Cairo)**. Read alongside `AGENTS.md`, `CONTENT-GUIDE.md` and `ADMIN-SETUP.md`.

Recruitment update (15 December 2026). Production is https://amr-abdelhay.vercel.app (verified anonymous home and 401 admin content before push). The older portfolio-amr-215c alias requires sign-in. No protection changes. CV PDF uses portfolio data only. Public email, Modern Academy and Digital Marketing Specialist added to site and CV. The CV includes a link to the Noga store. Added self-reported English A2 and certificates in marketing, web design and Photoshop (Adobe) to About and CV. Exact credential titles and dates are pending. Flutter is listed as an app development skill. Awaiting replacement portrait and app screenshots. Removed the unverified delivery rate from home. CMS tests, type check, Next build, local 390/1280 checks and playback of seven videos passed.

Noga update on base e04da44 adds the brand journey, #noga-testing and #noga-journey in app/noga-story.tsx. The comparison and thumbnail positions use public/work/noga/meta-ads.webp directly. Keep the four rows in screenshot order and review them if replacing that asset. The report cannot establish budget-change impact or ad-level sales. Checked at 390 and 1280 px. No CMS writes.

## Locations and current source

- Repository: https://github.com/AmrAbdelhay/portfolio (public).
- Current/default branch: `main`.
- Vercel reported success for f340f00. The subsequent RS poster fix supplies frames from the three remaining videos and fills empty CMS covers by matching the original video path.
- Existing Vercel project: https://amr-abdelhay.vercel.app
- Portfolio gallery: `/work/noga`, plus RS/Aleem work routes and admin at `/admin`.
- Home now includes mobile navigation, responsive portrait, case and video shortcuts, and a library filtered to live projects. Placeholder entries stay editable in CMS.
- Noga and RS design editors support search and reach filters. Clear filters to reorder. Replacing a cover keeps additional slides. Tested with local data only, without remote writes.

## December 14 release on main (base c0e9114)

23 CMS tests, TypeScript and Next build passed. Local browser checks confirmed all six screenshots load at 390 and 1280 px. Review /work/noga#noga-meta and /work/noga#noga-admin. No CMS publication or credentials changed. Confirm the scope of EGP 50K spending before attributing it to ads. Check GitHub commit status for Vercel deployment.

## What the owner last requested

Noga copy update covers moderation, direct chat sales and distribution across Egypt. Owner clarified the project is the Noga website. Store URL is https://noga-home-store.nogahome.workers.dev/. Two cropped Meta screenshots show the campaign list and a four-ad breakdown of the same 905 conversations. Keep these separate from the older 26-campaign export. The four store screenshots cover overview, orders, CRM and follow-up tools. Customer records, addresses, contact details and browser chrome are excluded. Only cropped files belong in public/work/noga/.

Noga gallery version 9 adds the customer feedback post (Organic) and four bedding choices (Ad) with their supplied Facebook links. Included alongside the RS poster fix for Vercel deployment via main. All 21 CMS tests passed and both new links and badges were checked on desktop and mobile.

Five existing Noga designs now display the green Organic badge. The content merge adds it to the matching older CMS designs with an empty reach field.

Amr updated Noga Home sales to EGP 500K, with approximately 95% personally closed and about EGP 50K spent. The prior 10× ROAS estimate is not attributed to this new total. The homepage uses the Noga case study metrics, and the CMS merge updates the matching legacy values. The messaging contacts card sums the Total messaging contacts column across all 38 campaigns in the Meta export for 17 Aug 2025 to 10 Nov 2026. The total is 5,760 and may include the same contact across campaigns.

The Noga page shows results from 26 Meta campaigns with messaging conversations started as their reported result. The export's reporting dates are 17 Aug 2025 to 10 Nov 2026. These campaigns recorded 4,623 conversations started and EGP 17,871.48 in spend, for EGP 3.87 per conversation. The portfolio displays these figures separately from the existing commercial estimates.

The messaging results section also describes how Amr tested several ad creatives and increased the budget for the best performer.

The Noga page uses the same horizontal video gallery as RS, with two video cards, thumbnails, navigation arrows, and a pause control. The short-form video is displayed as creative work without campaign attribution.

The existing Noga Eid Adha greeting opens its supplied Facebook post in bundled and older published CMS content. The Customer feedback gallery on the Noga page scrolls through the ten supplied review cards, with a pause control and a link to the Facebook post. The cards are in `public/work/noga/feedback/`.

The Noga gallery now marks “Choose your bedroom mood” as AD and keeps its existing Facebook post. The green bedding design uses the newly supplied Facebook post. The Noga page also plays the supplied video ad from `public/work/noga/noga-video-ad.mp4` and links to the Facebook reel. The gallery update applies to existing published CMS documents through the versioned content merge.

Four new Noga designs were added with original Facebook post links, then labeled **AI** at the owner's request. Keep those labels. The owner subsequently asked what material to add next: selected strong designs across Noga/RS/Aleem; reels/video with actual performance evidence; campaign screenshots with private data hidden; writing samples; and development work with the owner's role. Prefer 4–8 strong pieces per brand. Record brand, contribution, tools and paid-vs-organic status for each piece.

Earlier verification reported Vercel deployment success for the gallery additions, but the public address required Vercel authentication. This documentation task does not remove deployment protection or verify a currently authenticated live session. Verify access/deployment independently before claiming universal public access or a new release is visible.

## Architecture

- `app/portfolio-data.ts`: bundled portfolio data/fallback; `CONTENT-GUIDE.md` explains content/media placement.
- `public/work/`: public assets organized by brand/video/development.
- `app/cms/`: schemas, public-content retrieval and editing helpers.
- `app/api/admin/`: authenticated CMS content and signed upload endpoints.
- `supabase/`: database schema/seed/repair history. Existing Supabase project is already initialized; not a setup script to rerun on each device.
- `next.config.ts` + `tsconfig.next.json`: active Next/Vercel path.
- `vite.config.ts`, `worker/`, `.openai/`, `build/` and Sites shell helpers: retained legacy hosting infrastructure. Do not confuse these with active Vercel settings.

## Local setup and checks

Clone `main`, use Node.js 24 and `npm ci`; `npm run dev:local` starts the Next.js preview at localhost. Bundled portfolio content can render without production secrets. For CMS/admin behavior, set authorized local Supabase URL/publishable key and Cloudinary variables as described in `ADMIN-SETUP.md`. Do not copy private `.env.local` into Git.

All 19 CMS tests passed during this documentation handoff. No new app build, signed-in CMS edit or upload was needed for documentation-only changes. The intended active-app validation commands after substantive application changes are:

```sh
node --test tests/cms.test.mjs
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.next.json
node node_modules/next/dist/bin/next build
```

`npm test` invokes the old Vinext build/rendered-worker test. It is not the complete Vercel verification path. Do not change hosting frameworks merely to make that command the active default during an unrelated task.

## CMS / upload state and limits

The existing Supabase CMS schema was repaired previously; `ADMIN-SETUP.md` records that work. Preserve the existing owner and membership. Do not rerun `supabase/001_portfolio.sql` or seed/repair scripts as a clone step. Public pages read published content only; draft/publish behavior and stale-revision rejection must remain intact.

Cloudinary signed upload support exists. Historical local upload/server checks are documented in ADMIN-SETUP; deployment environment and real browser upload status must be checked for the current task rather than inferred from old notes. Never rotate owner credentials or grant admin access as routine continuation.

## Source portability and publish workflow

Clone/pull moves source/public assets, not Supabase content, Cloudinary credentials, Vercel project access or sessions. Keep existing Vercel Git integration; confirm build command remains `npx next build`. GitHub saves and Vercel publishes are separate outcomes, even if integration starts deployment on push. Update this file and report the pushed commit plus deployment result after application changes.

## Starter prompt for another model

> ده البورتفوليو الشخصي لعمرو. اقرأ AGENTS.md وREADME.md وdocs/HANDOFF.md وCONTENT-GUIDE.md. شغّل نسخة Next محليًا؛ الموقع الحالي على Vercel، مش مسار Sites/Vinext القديم. حافظ على AI labels للتصميمات الأربعة وروابط البوستات والأرقام الحقيقية. لا تعيد تهيئة Supabase أو تغيير الحسابات والأسرار. المطلوب الجديد: [اكتبه هنا].

Email me and footer email now open a native dialog with Gmail compose, mailto and copy/manual selection. Verified both entry points at 390 and 1280 px with simulated clipboard success and denial.

Noga recruitment layout supersedes the earlier journey and four-ad comparison. Show three results, designs, videos, both Meta screenshots inline (#noga-meta) and the store. Feedback and dashboard are expandable. Preserve original assets and links. Checked locally at 390 and 1280 px.

Public language switch in app/language.tsx sets portfolio_lang (English default). Server layout and case pages read it with app/locale.ts. Cairo is bundled locally. Add exact English-to-Arabic translations to app/translations.ts when CMS copy changes. Keep brand names, technical terms and badges in English. No changes to stored CMS content or the English CV.

Recruitment review (15 Dec 2026). Image-free GitHub projects now use compact links. Paid growth opens #noga-meta. Case footers link to contact and CV. Checked 390/1280 in both languages, CMS tests (23), TypeScript and Next build. No CMS writes.

December 21 recruitment redesign (local work). Home now has switchable Noga/RS results, animated counters and optional click audio. Removed repeated brand/content cards from the home library while retaining development links. Noga distribution began in Alexandria and expanded nationwide; 600–700 orders are the owner's approximate estimate, not a ledger count. RS media buying experience includes financial accountant and tax workshops; campaign-level metrics are pending. Keep sales separate from advertising results and preserve organic/paid labels. No CMS publication.

Owner clarified RS sales approx EGP 300K over three months and Noga total sales EGP 500K versus approx EGP 50K advertising spend; display a 10x total sales-to-spend ratio, with animated comparison bars. Workshop campaign metrics still pending.

RS recruitment priority: lead with workshop paid media and selected organic/paid reel performance. Earlier EGP 300K sales belongs in Experience and the collapsed RS history. Noga results emphasize founder-led business growth.

Updated the English one-page CV (public/Amr-Abdelhay-CV.pdf) with RS workshop media buying, distinct reel results, corrected earlier sales, Noga business and messaging figures, and selected Ninja content/EasyOrder website work. Source: scripts/generate-cv.py. Ninja has no supplied project link or dates. Portfolio experience and RS summary reflect the same contributions.

Release c95543c deployed successfully on Vercel (public pages HTTP 200, CV matched local, admin API 401). Owner subsequently corrected Noga total sales to EGP 600K (approx. EGP 50K ad spend, ~12x total sales-to-spend) and requested EGP 500K reported RS sales alongside reel views. The earlier RS sales-role figure remains separate; there is no supplied attribution or period for the EGP 500K figure.

Owner added Flutter to certificates in English and Arabic on the site and in the PDF CV. No issuing institution or credential dates supplied.

Motion/audio enhancement: scroll-driven section reveals, staggered animated results and comparison bars, sliding case tab, press interactions, sticky audio controls and original optional 32-second ambient loop (public/portfolio-ambient.wav, reproducible via scripts/generate-ambient.cjs). Music starts on visitor request, persists across Next Link navigation, pauses during portfolio video playback or a hidden tab, resumes when appropriate, and is disabled on admin. Reduced motion is respected. Verified desktop and mobile, music play/pause and video interruption.

Motion/audio follow-up: audible default click feedback unless visitor previously disabled it; ambient playback starts on the first normal control interaction unless explicitly disabled, with Play music / Music on / Music off controls. Normalized original loop to 0.68 peak, raised click gain, cached audio URL version 2. Route-scoped IntersectionObserver and Web Animations reveal cards and sections, stronger press ripple, hover polish and sticky reading progress. Verified automatic audio playback (unmuted, advancing currentTime) and mute, plus desktop/mobile scrolling. Computer audio capture was unavailable.

Owner requested RS media buying results at EGP 500K sales and EGP 50K advertising spend; main dashboard and case page display ~10x total-sales-to-spend, with reel performance retained in the video case study. Updated CV. Header audio switches moved to compact floating controls, and home portrait is circular.

Design-focused bilingual About update. WhatsApp links use PORTFOLIO_CONTACT_PHONE on the server and fall back to email when unavailable. The phone number stays outside the repository. Check the production environment before confirming WhatsApp availability.

Owner clarified the graphic design application was for an external form. The portfolio About copy now introduces Amr as a Digital Marketing Specialist in both languages. The WhatsApp greeting is general. Production requires PORTFOLIO_CONTACT_PHONE for WhatsApp.

Generalized content writing in the bilingual portfolio and CV. The updated PDF download uses a versioned URL and a distinct filename. RS earlier sales are EGP 300K. Production WhatsApp still requires the PORTFOLIO_CONTACT_PHONE setting and a redeployment.

### Marketing reporting labels
The results dashboard, case studies and CV use estimated blended ROAS for Noga Home (12x) and RS (10x). These estimates use all-channel revenue and ad spend. Keep platform-specific messaging results separate and preserve the existing CMS metric keys.

### RS Operations
The Development section and /work/rs#rs-operations display the same bilingual workshop management project. The projectsVersion upgrade adds it once to older CMS documents. The public project description omits the private staff dashboard and participant records.

### Navigation and motion
Section links and manual gallery controls jump directly to their target. Case study links prefetch in production. React cache shares published content within one request. The click effect takes 120 ms and section reveals take 180 ms.

### Quiet background audio
The player uses public/portfolio-ambient-clear.wav, a quiet 32-second copy of the original at its native sample rate. The generator applies a linear gain of 0.09 and a 12 ms taper at the loop boundary. Avoid the heavy filtering and saturation used in the previous soft version.

### RS Operations public demo
The Development card and RS case study link to /work/rs-operations/demo.html. This is the public interface from AmrAbdelhay/rs-academy, codex/initial-import at f590e62, adapted for synthetic data. The real reception, QR scanner, client cards and reports use an in-memory adapter instead of a production backend. The demo has no staff login, external messaging, phone pairing or live certificate delivery. Keep the original staff system isolated. The local QR libraries use html5-qrcode 2.3.8 and qrcodejs 1.0.0.

### RS media buying results
The RS case study shows estimated revenue, ad spend and blended ROAS once inside the workshop campaign card at /work/rs#rs-campaigns. Use the shared rsPerformance calculation and keep historical sales separate.

### New background music
The player uses public/portfolio-quiet.wav, a new 48-second stereo loop rendered with node scripts/generate-ambient.cjs. The file has a 2.5% peak and sparse accents. The older audio files are retained.
