# Werkstatt Theme - Milestones

Verziók: a kiadott verziók egyetlen helye a `CHANGELOG.md` (angolul, Keep a Changelog, SemVer); ez a fájl a tervet tartja, a kész munkáról csak hivatkozás marad. Szám: javítás → 1.x.y; új funkció vagy kinézet, a site-on nincs teendő → 1.x.0; a site beállításait vagy tartalmát érintő változás → x.0.0. A címkét Csaba teszi fel, aláírva (`git tag -s`). A régi verziók (1.1.0–1.4.0) magyar leírása lent marad.

## v1.1.0 - Elkészült (2026. január)

### Alapstruktúra
- [x] Hugo theme alapok (baseof, head, header, footer)
- [x] Szekció-specifikus layoutok (source, podcast, filozófia, versek)
- [x] Reszponzív dizájn (mobil-first)

### Dizájn
- [x] Light/Dark mode toggle
- [x] Transzparens header görgetésnél
- [x] ~/brtkcs + werkstatt szöveges logo
- [x] Szekció-specifikus színpaletta (olive, rust, purple, beige)
- [x] IBM Plex Mono & Sans tipográfia (lokális fontok, GDPR)
- [x] Tag oldalak egyedi színekkel

### Funkciók
- [x] Table of Contents (automatikus, hosszú cikkeknél)
- [x] Certifications galéria lightbox-szal (159 cert, landscape)
- [x] Podcast player beépített
- [x] Tinnitus Napló RSS feed integráció
- [x] Cookie notice (őszinte, barátságos szöveg)

### Tartalom
- [x] Werkstatt manifesto oldal (I. Manifesto, II. Etikai, III. Technológiai záradék)
- [x] Home page hover előzetes a manifesto-hoz
- [x] About oldal cert galériával

### Dokumentáció
- [x] README teljes újraírás (telepítési útmutató)
- [x] Hidden gem elrejtve

---

## v1.2.0 - Elkészült (2026. február)

### Refactor
- [x] `posztok` → `source` átnevezés (layout, CSS, permalink, publi.sh)
- [x] Title: `@brtkcs | ~/werkstatt`
- [x] Dátumformátum universális (`2006-01-02`) minden layoutban

### Új funkciók
- [x] Transcript panel podcast epizódokhoz (SRT fájl alapú, `<details>`)
- [x] OG meta tagek (Open Graph + Twitter Card, dinamikus)
- [x] i18n: hu/en/de fordítások (yaml + JS nyelvváltó a headerben)
- [x] 404 oldal: terminál stílusú, dark/light módban
- [x] Print CSS: tiszta nyomtatás, forrás jelölés alul

---

## v1.3.0 - Elkészült (2026. november)

### Podcast (Werkstatt Napló)
- [x] RSS sablon a helyén (`layouts/podcast/rss.xml`), enclosure `length`-szel
- [x] Csatorna-adatok a `[params.podcast]` alól (cím, leírás, szerző, borító, két kategória, `explicit`)
- [x] Epizódborító (`image:`), oldalon és a feedben (`itunes:image`)
- [x] Epizód-doboz: borító, cím, adatok, lejátszó; alatta leírás, átirat, szöveg, show notes
- [x] Időbélyeges átirat lejátszáskövetéssel, időbélyegre ugrás
- [x] Fájlmezőkbe elég a fájlnév (`audioFile`, `srtFile`, `image`)
- [x] Mobil nézet: a lejátszó egy sorban 320 px-ig

### Többnyelvűség
- [x] Hugo multilingual: hu a gyökérben, `/en/`, `/de/`
- [x] Statikus nyelvváltó, csak a létező fordításokra; `hreflang`
- [x] Minden felületszöveg az `i18n/*.yaml`-ban; `i18n.js` kivezetve
- [x] Menü `pageRef`-fel, nyelvenként csak a tartalommal bíró szekciók

### Elrendezés és URL-ek
- [x] Tartalom középen, TOC-cal és anélkül
- [x] ASCII slugok, átirányítás a régi ékezetes URL-ekről (site oldalon)
- [x] Tinnitus-lista a site `data/tinnitus.yaml`-ból, nem a theme-ből

---

## v1.4.0 - Elkészült (2026. november–december)

A 2026-12-13-i kiadás angol összefoglalója a `CHANGELOG.md`-ben; az azóta készült javítások ott az `[Unreleased]` alatt.

### Terminál
A site iránya (2026-11-29 óta): a felület parancssorként viselkedik. Minden új elem előbb azt kérdezi: hogyan mondaná ezt egy terminál?

- [x] `$ ls`: a mobilmenü terminálos lenyíló (`<details>`, JS nélkül); azóta a `$_` panel része
- [x] Keresés mint `$ grep` (kód: `assets/js/grep.js`)
  - motor: Pagefind 1.6.0, a site `mise.toml`-jában rögzítve (`github:CloudCannon/pagefind`), a `publi.sh`-ban (`~/.files`) a Hugo-build után fut; magyar szótövezés van
  - amíg nincs angol/német cikk, az en/de oldalon a magyar indexre esik vissza
  - a PGP-kulcs `data-pagefind-ignore` (site `content/about/_index.md`), különben értelmetlen szavakra is találat jött
  - gépelés közben fut (kis késleltetés, 2 karaktertől); nyilakkal léptethető, az Enter a kijelöltet nyitja (kezdetben az elsőt)
  - találatsor: `szekcio/cikk#horgony`, alatta behúzva a kivonat kiemeléssel; hosszú útvonal `…`-val rövidül
  - az első 10 találat, alatta `-- még N találat (Enter: mind) --`; összesítő sor (`15 találat`; fájlonként egy sor, ezért a „fájlban” elmarad), üres eredménynél `(exit 1) nincs találat`
  - a parancs angol, az üzenetek hu/en/de `i18n`-ből
  - index: csak a cikkek szövege minden szekcióból, plusz About és manifesto; fejléc, menü, lábléc, tagek, mini-map, lista- és tagoldalak kimaradnak
  - a céloldalon a keresett szó kiemelve (`pagefind-highlight.js`, csak keresésből érkezve töltődik be, a `<mark>` a theme stílusát kapja); a horgony a címsorhoz görget
- [x] Útvonal mint prompt és egy `$_` panel (/grill K16–K28)
  - a logó mutatja a szekciót: `~/brtkcs/filozofia` (cikknél is csak a szekció; tagek `tags`, About `about`, manifesto `werkstatt`; nyelvi előtag nélkül); a „werkstatt” a `~/brtkcs` alatt áll, a `/filozofia` link a szekció listájára
  - az `$ ls` és a `$ grep` egy `$_` gomb, egy `<details>` panel: üres promptnál az `ls`-lista, gépelésre `grep -ri "…" ~` (az egész site); JS nélkül csak az `ls`-lista
  - a panel promptja desktopon `~/brtkcs/<szekció> $`, mobilon csak `$` (a logó fölötte mutatja); a `/` billentyű nyitja; Escape és mellé kattintás zárja
  - érintőképernyőn a nyitás nem hozza fel a billentyűzetet, a keresősorra koppintva indul a keresés
  - az aktuális szekció kiemelve az `ls`-listában (félkövér, olív, `aria-current`) és a desktopos menüben (`HasMenuCurrent`)
  - a nyelvjelző csak akkor látszik, ha van másik nyelvű változat; a téma-kapcsoló és a desktopos menü marad
- [x] Nyomtatás mint `cat`: a cikk tetején `~/brtkcs/<szekció> $ cat <slug>.md`, a végén a teljes cím
- [x] OG kép: terminál stílusú, build közben generált (Hugo images.Text, IBM Plex Mono TTF), kivonat a leírásban

### Javítandó
- [x] Tag-oldalak: a `/tags/x/` a `taxonomy.html`-lel renderelődött (Hugo 0.146+ template-rendszer); `term.html` és `taxonomy.html` a `layouts/` gyökerében
- [x] Ékezetes tag- és kategória-URL-ek: term-oldal ékezet nélküli `url`-lel (a site `publi.sh`-ja generálja), átirányítás a régi címekről
- [x] Tag eredeti alakja a címben (`sophia.exe`, nem „Sophia.exe”), tag-összesítő címe az oldal nyelvén
- [x] Rövid, sima szöveges kivonat a listákban (címsor nélkül)
- [x] Mobilmenü: 768 px alatt a főmenü elérhetetlen volt (a hamburger kivétele után kitolva maradt); helyette a terminálos `$ ls` (lásd Terminál)
- [x] Meta-sor: a dátum és az olvasási idő nem törik, a tagek kifogyáskor egészben új sorba kerülnek
- [x] Olív kis szövegen: `--color-olive-text` (világosban `#5A5F19`, sötétben a sima olív) a linkeken, a Források-tageken, a TOC aktív elemén, a nyelvjelzőn, a megosztás állapotsorán, a főoldal taglinejában és a cookie-gombon; a címek és a díszítő elemek maradnak `#848B23`
- [x] Túl kicsi felületszöveg (impeccable detect, 2026-11-29): a certs-galéria meta-sora (`.cert-meta`) 10,4 → 11,2 px, a dátum nem törik; a fejléc „werkstatt” felirata (`.logo-subtitle`) szándékosan marad 9,6 px
- [x] Certs-lightbox: a kép alatti cím lila volt a sötét háttéren (a `.content-body h3` színe), most fehér
- [x] Betűfájlok: a Plex Mono-ból hiányzott az ő/ű, a Plex Sans fájljai cirill részhalmazok voltak; helyettük Fontsource 5.3.0 latin + latin-ext (site `static/fonts`, `fonts.css` `unicode-range`-dzsel)
- [x] Nyomtatási betű: szöveg Plex Sans, címek és kód Plex Mono, minden szekcióban (Georgia és Courier New helyett)
- [x] Desktopos menü: 769 és kb. 1050 px között az „Art or..” két sorba tört, és a téma-kapcsoló kicsúszott a képernyőről; most 901–1100 px között nem törő menüpontok kisebb közzel, 900 px-ig a mobilfejléc (`$_`); a többi elem 768 px-nél vált
- [x] Az előző/következő bejegyzés címe 0.75-ös halványsággal (5.0:1); a főoldali podcast-link (4.4:1, félkövér) szándékosan marad
- [x] Apróságok: „3 perc olvasás” egy elemben (a flex-köz dupla szóközt adott, képernyőn is); nyomtatásban kisebb kódblokk-térköz, a research-calloutok „▶” dísze elmarad
- [x] About nyomtatása: a 28 oklevél képek helyett névlistaként („IBM IT Support · IBM / Coursera • 2025-09-06”), 2 oldal, 39 KB
- [x] Nyomtatás: a calloutok törhetnek, a keret oldalhatáron megismétlődik (`box-decoration-break: clone`)
- [x] Research, kemény sortörések: 3 cikk forrása kb. 75 karakternél kézzel tördelt volt, a `hardWraps = true` (a versek miatt marad) ebből rongyos sorokat csinált; a bekezdések egy sorba kerültek a site `content/research/`-ben (a vault-forrás már a deep archive-ban van)
- [x] Címsorszint-ugrások 22 oldalon (impeccable detect, 2026-11-29): a TOC címe `h2` (2 oldal), 20 cikkben a címsorok egy szinttel feljebb (`h3`→`h2`, `h4`→`h3`) a site `content/`-ben; a detector utána 0-t talál. Következmény: ezekben a cikkekben a TOC az alfejezeteket is mutatja
- [x] Üres tartalomjegyzék (2026-12-13): a `.TableOfContents` címsor nélkül is `<nav id="TableOfContents"></nav>`-t ad, ezért a doboz üresen megjelent, és a szöveg balra tolódott (2 research-cikk); a feltétel most azt nézi, van-e benne link (`toc.html` és 4 `single.html`)
- [x] Főoldal (2026-12-13): Research kártya a Versek után (sötétbarna vonal, osztálya `section-research-card`, mert a `section-research` a cikkoldalak saját betűje); a Versek vonala világosban halvány sötétbarna (a bézs nem látszott a kártyán); a rács 3+2 marad
- [x] Mobil főoldal (2026-12-13): a nyitó rész kisebb margóval, a „Műhely…” teaser és a „Manifesto →” rejtve (a jelmondat továbbra is link); a kártyasor saját oldalmargója 0, a kártya belső margója 1,5rem, így a kártyák a cikkszöveg szélével egy vonalban; a jelmondat és a tagline `text-wrap: balance`
- [x] Címsorok sormagassága (2026-12-13): `h2`, `h3` és a jelmondat `line-height: 1.25` (az 1,7-et örökölték, kétsoros címnél szétesett)
- [x] Sötét mód, info-callout (2026-12-13): a kerete `--text-secondary` a bézs helyett (gyakorlatilag fehér volt)
- [x] Lábléc (2026-12-13): a fejléc szélessége és margója (`--container-max`, 2rem), az ikonok a logó alatt
- [x] Főoldali díszvonalak (2026-12-13): az első jelmondatsor közepén (`top: 3rem`), rámutatáskor sem ugranak

### Funkciók
- [x] Olvasási idő kijelzés a prózai szekciókban (Források, Research, Filozófia); versnél és podcastnál nem kell, ott a hossz a mérvadó
- [x] Navigációs gombok (időrendi következő/előző), egy sorban a megosztás gombbal; mobilon cím nélkül
- [x] Mind-map: tag-térkép a `/tags/` oldalon (Felhő / Térkép), saját JS, csak tagek és cikkek
- [x] Mind-map finomítás: simább mozgás, két ujjas nagyítás, két kattintásos megnyitás
- [x] Mind-map: egymásra csúszó tag-feliratok szétválasztva; átfedő párok 5/6/23 → 0 (1440/1024/390 px)
  - a felirat helyet foglal a szimulációban; a feliratok legfelső rétegben, háttérszínű kontúrral
  - kicsinyítve az ütköző kisebb tag felirata rejtve, nagyításra és kiemelésre visszajön (mobilon a teljes nézetben ~38/72)
  - a `fit` a feliratokkal együtt mér, nem vágódik le felirat a szélen
- [x] Mini-map a cikk alján (Filozófia, Research, Források; versnél és podcastnál nincs): a teljes térkép kicsiben, halványan; kiemelve csak a cikk és a tagjei, névvel
  - a navigáció/megosztás sora fölött, mobilon is
  - alatta egy sor („A cikk helye a térképen”, hu/en/de); a doboz link a `/tags/#map` nézetre, erre a cikkre középre állítva
  - a gráf adata a `/tags/` HTML-jéből külön fájlba kerül (gzip ~4,9 KB, 130 csomópont), a `/tags/` oldal és a cikkek is ezt töltik, egyszer letöltve; kód: a `tag-map.js`
  - az elrendezés determinisztikus, ugyanaz a kép, mint a nagy térképen; a feliratátfedés javítása előtte
  - a szomszéd-listás változat elvetve: a széles tagek (`sophia.exe` 19, `vers` 14 cikk) miatt túl zajos

### Dizájn
- [x] Címszínek (2026-12-13): csak a cikk fő címe színes, a szekció színével (filozófia lila, podcast rozsda, a többi olív); a fejezetcímek és alcímek szövegszínűek (korábban rang szerint olív/rozsda/lila)
- [x] Prózabetű és hasáb (2026-12-13): a cikkszöveg (bekezdés, lista, idézet, táblázat) Plex Sans 17 px; címek, kód, meta-sor Mono; a Versek és a Research Mono marad; `--content-max` 720 → 660 px (cikk és `$_` panel, minden szekcióban), kb. 72 karakter egy sorban
- [x] Listaoldalak betűje (2026-12-13): a prózaszabály csak `article.content-body`-ra; a listaoldalakon (`div.content-body`) a cím és a tagek Mono, csak a kivonat (`.post-list-excerpt`) Sans, a Versek és a Research listáján az is Mono; a listaoldal fő címe a szekció színét kapja
- [x] Pontozott listák (2026-12-13): `.content-body ul:not([class])` 1,4em bal margó, mint az `ol`; a pont a hasábon belül és a callout keretétől távolabb; az osztályos listák (`.post-list`) maradnak 0-n
- [x] Versek tagjei sötét módban (2026-12-13): bézs betű, halvány bézs keret és háttér (a sötétbarna betű olvashatatlan volt); rámutatás külön sötét szabállyal
- [x] `posztok`-maradványok (2026-12-13): a forrás-cikk osztálya `section-source` (a tagek olívak); a menü `data-section`-je a menü `identifier`-e a nyelvfüggő név helyett, így a Források aláhúzása olív, és en/de nyelven sem vész el; a Versek aláhúzása világosban halvány sötétbarna
- [x] Villanás lapváltáskor Firefoxban/Zenben, sötét módban (2026-12-13): a téma a `<body>` végén állt be, a Firefox előbb a világos oldalt rajzolta ki, és a `body` 0,3 s-os háttér-áttűnése minden betöltéskor fehérből sötétbe halványított; a téma most a `<head>` elején, az első kirajzolás előtt áll be. Mérés: Playwright Firefox videó, képkockánkénti fényerő; előtte 5/5 lapváltásnál ~215-ös villanás, utána 0 (a Chrome a köztes kirajzolást elrejti, ott nem látszott)
- Mobilon egyszer elcsúszott fejléc (2026-12-13): Playwrighttal nem reprodukálható (sima és azonnali görgetés, a fejléc teteje 0 px), a kód mobilon nem mozgatja; képkészítési hibának tekintve lezárva
- [x] Print CSS finomhangolás: nincs üres első oldal (az `article` oldaltörés-tiltása helyett csak a rövid blokkoké), a kódblokkban nincs belső keret, a mini-map nem nyomtatódik, a cím alatt egy vonal, a versek sorai nem duplázódnak

### Kódszerkezet (2026-12-13)
A kinézet nem változhatott: minden lépés után 74 képernyőkép (18 oldal × desktop/mobil × világos/sötét + 2 nyomtatás) pixelre egyezett az alapképpel, a szkripteknél 9 viselkedéspróba is (téma, `$_` panel, fejléc, cookie, TOC, certs, podcast-lejátszó és átirat egy repón kívüli próbaepizóddal).
- [x] `main.css` → `assets/css/parts/NN-*.css`, 30 rész; a sorszám a kaszkád sorrendje, a Hugo fájlnév szerint fűzi össze; a csomag ujjlenyomatos (`main.min.<hash>.css`), frissítés után nem kell kemény újratöltés
- [x] Beágyazott `<style>` egyik sablonban sincs; az oldalfüggő részek a saját külső elemük alá kötve (`.home-wrapper`, `.werkstatt-page`, `.not-found-wrapper`), mert közös osztálynevek voltak (`.post-date`, `.prompt`, `.back-link`, `.manifesto-section`)
- [x] Beágyazott `<script>` csak a `<head>` témasora (első kirajzolás előtt kell); a többi `assets/js/` alatt (`site.js`, `toc.js`, `certs-gallery.js`, `podcast-player.js`, `transcript.js`), ugyanott és `defer` nélkül töltve
- [x] Fix színek csak a `01-tokens.css`-ben, érték szerinti nevekkel (`--black-08`, `--olive-15`, `--lime`, `--print-*`, `--pgp-*`); a manifesztó callout-árnyalatai r, g, b hármasok
- [x] Egy callout-rendszer: a `data-callout`/`.callout-content` szabályokat semmi nem állította elő (a `render-blockquote.html` `.callout-<típus>` + `.callout-body` jelölést ad), törölve a kilenc színnel együtt; az élő általános `.callout`/`.callout-title` szabályok a `20-callouts.css` elejére költöztek
- [x] A `25-404.css` pötty-szabályai is `.not-found-wrapper` alatt
- [x] Szekció-tagek sötét módban: háttér a sötét paletta színéből (`--lime-15`, `--coral-15`, `--violet-15`), `:not(:hover)`-rel, hogy a rámutatás teli színe megmaradjon
- [x] Podcast-epizódoldal próbaepizóddal megnézve (desktop/mobil, világos/sötét); mobilon a lejátszási sáv a két idő közé szorulva kb. 26 px volt, most borítótól függetlenül saját sorban a gombok fölött

### Kifelé (2026-12-13)
- [x] A téma `hugo.toml`-ja csak témaszintű beállítás (`module.hugoVersion` min 0.158.0 a `.Site.Language.Locale` miatt, nem extended; az első CI-futás a tévesen becsült 0.146.0-n bukott el); a régi site-másolat (menü, `baseURL`, analitika) kikerült, a brtkcs.com kimenete változatlan
- [x] `exampleSite/`: angol alapnyelvű mintasite egy magyar oldallal, minden szekcióval és a téma által olvasott mezőkkel; fordítás a téma gyökeréből: `hugo -s exampleSite --themesDir ../..`
- [x] CI (2026-12-13): GitHub Actions, `.github/workflows/build.yml`; a mintasite-ot 0.158.0-s és 0.164.0-s Hugóval fordítja, `--panicOnWarning`-gal, root nélkül
- [x] README angolul, a mai állapotra javítva (a sötét mód kézi kapcsoló, nem automatikus; a `#191202` a világos szövegszín, nem a sötét háttér); a fix brtkcs-részek külön szakaszban

---

## v1.5.0 - Cél: papír és terminál

A felület olyan, mintha papíron lenne, de terminálra hajaz, kicsit kézzel húzott hatással; a színek alapvetően maradnak, finomítással (2026-12-14). Próbaoldal: site repó `tools/paper-terminal/index.html` (2026-12-22-én törölve, a történetben: `774aeea`); képek a `snap.sh`-val (Chrome és Firefox; a WebKit Fedorán hiányzó rendszerkönyvtárak miatt nem indul).

### Cél és elvek (2026-12-15)
- tiszta, olvasható, jól kinéző oldal; az oldal és a `/tags/#map` ne legyen ennyire szűk
- a téma nem lesz nehéz; a színek és az olvashatóság mindenhol rendben, sőt nagyszerű
- a lehető legegyszerűbb megoldás, a lehető legnagyobb hatással; ez az egész témára érvényes
- a site-on semmit nem kell átírni, különben nem v1.5.0

### Elfogadott dizájn
- Sötét mód: hasonlít a világosra, kíméletesebb a szemnek; alap `#0F1011`, szöveg `#DAD5C7`, másodlagos `#A29D95`, kiemelők olív `#B4BA5C`, rozsda `#D98468`, lila `#B4A2DC`. Kontraszt `#0F1011` alapon: szöveg 13,0, másodlagos 7,1, olív 9,2, rozsda 6,8, lila 8,3:1
- Kódblokk: nincs oldalra görgetés, minden kifér a látható sávba; egysoros `render-codeblock.html` (`transform.Highlight`, `noClasses` kikapcsolva), így minden blokk soronként tagolt, nyelv nélkül is; a megtört sor 2 karakterrel beljebb folytatódik; a kötőjel utáni törés marad
  - kódszínek a palettából: megjegyzés másodlagos szín, kulcsszó és beépített parancs lila, szöveg és változó olív, szám rozsda, a többi szövegszín; kontraszt a világos lapon (`#EFEBE2`): szöveg 15,6, megjegyzés 9,3, olív 5,7, rozsda 5,5, lila 12,5:1
- Másológomb: csak ikon a kódblokk felső üres sorában, jobbra, 3 px-szel lejjebb; másolás után 2 mp-ig olív pipa; a vágólapkezelés a `share.js` mintája, tartalékkal; JS nélkül rejtve
- Leporello: világosban lap, csíkok nélkül; sötétben csak a lyukasztott szél; 14 px-es szélsáv, a lyukak és a perforáció a szövegen kívül; a lyukak egy 24 px-es sorlépésen; világosban halványak, így maradnak
- Tollvonalak: a fejléc alatt és az elválasztó; finom, alig hullámzó, nem pixeles, nem lóg ki; JS-es rajzolás nincs
- Dobozok (callout): egyenes, vékony, éppen csak észrevehető keret, a cím alatt egyenes halvány vonal; a Research megőrzi a mostanit, csak erre hasonlítson
- A cookie-sáv önálló doboz
- A tagek maradnak a mostani stílusban
- A papír-hatások (tollvonal, leporello) állandóak, nincs rájuk kapcsoló

### Elvetve
- Pecsét tagek (2026-12-15)
- Papírszemcse (2026-12-15): képen nem látszott, csak az alapszínt tolta el
- Tinta a szövegen (2026-12-15): a szöveg mindenhol olvasható legyen
- Tollkeret a dobozokon (2026-12-15): Chrome-ban szakadt, Firefoxban nem látszott
- Margójegyzet (2026-12-14)
- Tollvonás a linkek alatt (2026-12-15): rövid linkeken nehéz, listában zsúfolt; a linkek aláhúzás nélkül maradnak

### Lépések
Lépésenként egy elem, utána `tools/check` és új alapkép. Minden lépés előtt egy mondat arról, mi változhat; a `diff.sh` kimenetét ezzel vetjük össze, és az elvárás meg az eredmény a commit üzenetébe kerül (például `expected: dark only / got: dark 37, light 0; beh PASS`). (2026-12-15)
- [x] 1. Ellenőrzés (2026-12-15; eredmény: Chrome 74 változatlan, Firefox 74 új; a „code fits” 15 kódos oldalból 18 találattal FAIL, ezt a 3. lépés javítja): Firefox-képek a `tools/check`-be; egy új próba a `beh.js`-ben: egyik kódblokk sem szélesebb a látható sávnál, mobilon sem. Kontraszt-szkript és másológomb-próba nincs: a kontrasztot a paletta változásakor számoljuk újra, a gombot kézzel nézzük
- [x] 2. (2026-12-15; eredmény: 72 sötét kép változott, világos és nyomtatási 0; beh 9/10, „code fits” FAIL a 3. lépésig) Sötét paletta, a halvány árnyalatokkal (`--lime-15`, `--coral-15`, `--violet-15`) és a PGP-blokk fix színével
- [x] 3. (2026-12-15; eredmény: 18 kép változott, mind a két kódos oldal és a kódos nyomtatás; beh 10/10, „code fits” PASS) Kódblokk: sablon, színek, tördelés, függő behúzás; a sablon a site `noClasses = true` beállítása mellett is osztályokat ad (ellenőrizve); világos kódháttér `#EFEBE2` (`--code-bg`), mert a `#D7D4CD`-n a rozsda 4,4:1 volt
- [x] 4. (2026-12-15; eredmény: 16 kép változott, csak a két kódos oldal, csak DIFF, méret nem; nyomtatás 0; beh 10/10; a kézi kattintás működik) Másológomb: `code-copy.js` csak kódos oldalon töltődik (`.Page.Store` jel a sablonból)
- [x] 4b. (2026-12-15; eredmény: changed=0, mert a képeken a blokk zárva van; beh 10/10; kézi próba helyi szerveren rendben: csak ikon, pipa, teljes kulcs, nincs leporello) Az About OpenPGP-kulcsblokkján is csak a másoló ikon legyen, a kódblokkokkal egységesen (2026-12-15)
- [x] 5. (2026-12-15; eredmény: 16 kép változott, csak a két kódos oldal képernyőn, nyomtatás 0 a fehér háttér javítása után; beh 10/10) Leporello
- [x] 6. (2026-12-15; eredmény: 144 képernyőkép DIFF, SIZE 0, nyomtatás 0; beh 10/10) Tollvonalak; a link-aláhúzás elvetve (lásd Elvetve)
- [x] 7. (2026-12-15; eredmény: 8 kép változott, csak a research-cikk, calloutonként −2 px, Chrome mobilon −180 px átrendeződött tördelés miatt; nyomtatás 0; beh 10/10) Halvány callout-keret: általános: vékony halvány keret a belső gyűrű helyett, belső térköz, halványabb árnyék; research: csak a keret, 1 px, a saját színe félerősséggel. Az „egyenes” nem szögletes sarkot jelent, a lekerekítés marad (döntés, 2026-12-15); a research-cím alá nem kerül vonal (döntés, 2026-12-15)
- [x] 8. (2026-12-15; eredmény: changed=0, mert a képeken a cookie el van fogadva; beh 10/10, „cookie notice” PASS; kézi próba helyi szerveren rendben, asztali és mobil, világos és sötét) Cookie-doboz: doboz a jobb alsó sarokban, felül terminálos sor (`~/brtkcs $ cat cookies.txt`), mobilon mindkét oldalról 1 rem-re rögzítve; a magyar szövegben a névelők után nem törő szóköz
- [x] 9. (2026-12-16; eredmény: a 115%-os próbával azonos, kivéve a várt mobil főoldalt és mobil térképet; nyomtatás 0 a `base9`-hez képest; beh 10/10; a mobil About üres tanúsítványai a lusta képbetöltés időzítése, a lépés nem érintette) Betűméret és szélesség (döntés, 2026-12-16: 115%, a hasáb vele arányosan 759 px; a `/tags` oldal 960 px, a térkép legfeljebb 720 px magas)
- [x] 9c. (2026-12-16; eredmény: asztali gépen azonos a két oszlopos próbával, mobil 0 változás) Két oszlop (döntés), a kártya rámutatáskor nem mozdul, csak az árnyék marad (döntés). Eredetileg: Főoldali kártyák: nagyobb betűnél a négy keskeny kártyában a címek soronként egy-két szóra törnek; például három kártya egy sorban (2026-12-16)
- [x] 9d. (2026-12-16; a 9. lépés 960 px-es, legfeljebb 720 px magas doboza után asztali gépen a gráf kitölti a dobozt, `tag-map.js`-módosítás nem kellett) Térkép: a gráf nem tölti ki a dobozt, kis csomó a közepén; a `tag-map.js` igazítsa a doboz méretéhez (2026-12-16)
- [x] 9b. (2026-12-16; a sötét Versek-szín a szöveg színe `#DAD5C7` (döntés); az OG-kép az új olívra vált, alapképpel együtt, és új elrendezést kap: `@brtkcs` a fejlécsávban, szekció és dátum, `$ cat …`, cím, lent `~/werkstatt $ _` és `brtkcs.com` (döntés); a bézs képellenőrzése a kiadás előtti teljes képsorra marad) A sötét bézs (`#f5f1e8`, Versek; világosabb az új szövegnél) és az OG-kép zöldje (`#a8c830`, `og-image.html`): egyelőre maradnak, a munka java után visszatérünk rájuk (2026-12-15)
- [x] 10. (2026-12-16; teljes képsor `v150`: a research-oldalak mobilon kilógtak, javítva (`fix10`); beh 10/10) Kiadás: `CHANGELOG.md` v1.5.0, címke; előtte teljes képsor a `base9`-hez képest (a 115% mobilon szűkítheti a rácsokat, a `step9` teljes futása félbemaradt) (2026-12-16)

---

## v2.0.0 - Beállítható téma (kiadva 2026-12-23)

- [x] Döntés (2026-12-14): bárki által beállítható lesz, paraméterekkel és semleges alapértékkel a témában; a brtkcs.com a saját értékeit a site `hugo.toml`-jában (és `i18n`-jében) adja meg, ugyanazt a témát használva
- [x] A fixen beépített részek kivezetése paraméterbe (2026-12-22; eredmény: nyolc lépés, külön ág nélkül, mind után a brtkcs.com kimenete bájtra azonos, csak a podcast-feed időbélyege más, kivéve a galéria lépését: ott a nyomtatási szabályok áthelyezése miatt a CSS-köteg neve más, a szabályok ugyanazok; a példasite minden lépés után semleges. Döntések: a logó alapértéke a cím kisbetűvel, útvonalként; a lábléc licenc nélkül licencet nem ír; `menu_about` mindenhol „About”; a jelmondat, a manifesztó (szöveg, sablon, CSS), a hero és a tanúsítványgaléria a site-ba költözött, a téma csak jelmondatot mutat, ha van; a podcast-doboz `params.podcast.meanwhile`; a betűk a témában, a JetBrains Mono OFL-jével; a példasite werkstatt oldala törölve. Eltérés a 2026-12-16-i OG-döntéstől: a prompt mindig `~/<alcím vagy név> $ _`, mert a logónak mindig van neve. README „Customising” rész; CHANGELOG Unreleased). A mintasite szerint fixen beépítve volt:
  - a logó mindig `~/brtkcs`
  - a podcast „hamarosan” doboza a Tinnitus Naplóra mutat
  - az About adatok nélkül is kirajzolja a tanúsítványgaléria üres címsorait
  - a jelmondat és a manifesztó a saját szöveg, a téma `i18n` fájljaiban
  - a lábléc licence fixen `CC BY-NC-SA 4.0`
  - a betűk (`/css/fonts.css`, `/fonts/`) a site `static/` mappájában vannak, nem a témában
  - a `menu_about`-nak nincs fordítása
  - a megosztási kép (`og-image.html`) szövegei: `@brtkcs`, `~/werkstatt $ _`, `brtkcs.com`. Megoldás (döntés, 2026-12-16): a `@név` a `params.author`-ból (ha nincs, a sor kimarad), a domain a `baseURL`-ből, a prompt a logó-beállításból (ha nincs, csak `$ _`); a színek és az `og-base.png` a téma sajátjai maradnak, új paraméter nincs; más keret a site saját `assets/images/og-base.png`-jével, ezt a README-be leírni. A brtkcs.com képe pixelre azonos marad.
- [ ] Demo oldal, a példasite mint útmutató (grill, 2026-12-23; a „példasite hiányos” és a „használati útmutató” pont ebbe olvad). Döntések:
  - az útmutató nyelve angol, egy-két magyar fordítással, hogy a nyelvváltó is látsszon (döntés)
  - az útmutató maga a példasite: minden rovat mintabejegyzése a saját tartalomtípusát mutatja be és magyarázza el, az About a „Getting started”; a README marad a tömör referencia (döntés)
  - podcast-epizód: kb. 10 másodperces, `ffmpeg`-gel generált hang és rövid `.srt` átirat (kb. +100 KB) (döntés)
  - a demo GitHub Pages-en fut, a meglévő CI-ból, minden `main`-pushnál frissül; a CI a Pagefind 1.6.0-val indexet is épít (döntés)
  - a példasite kap egy rövid, semleges jelmondatot és alcímet; a `hugo.toml`-ba a `logo` (alcímmel) és a `license` kerül, megjegyzéssel, a `podcast.meanwhile` csak a README-ben (döntés)
  - a téma alkönyvtárból is működik (`brtkcs.github.io/brtkcs-theme/`); a brtkcs.com kimenete közben bájtra azonos marad (döntés)
  - az angol mintaszövegeket Claude írja, bekerülés előtt megmutatja; rövidek, tárgyszerűek, nem Csaba hangján (döntés)
  - Sorrend, minden lépés külön ellenőrzéssel és jóváhagyással (döntés):
    - [x] 1. alkönyvtárbiztosság
    - [x] 1b. a rovatmappák neve szabad: a téma a típusból (`.Type`) dönt, nem a mappanévből; a típusnevek maradnak (`filozofia`, `versek`), a példasite `philosophy/` és `poems/` mappát kap `[[cascade]]`-dal (döntés, 2026-12-23: Csaba szerint magyar mappanevekkel az angol demo nem követhető)
    - [x] 2. a rovatok mintabejegyzései
    - [x] 3. az About mint Getting started
    - [x] 4. a podcast-epizód
      - [x] böngészőben ellenőrizni, hogy a lejátszó és az átirat-ugrás tényleg helyesen működik (a demóban jól működik, 2026-12-23)
    - [x] 5. jelmondat és `hugo.toml`
    - [x] 6. GitHub Pages deploy (`https://brtkcs.github.io/brtkcs-theme/`; közben javítva a fejléc 901–960 px között)
    - [x] 7. képernyőképek és `theme.toml` (mindkét kép a forrásbejegyzés világos nézete; döntés, 2026-12-23)
    - [x] 8. `go.mod` és a v2.0.0 kiadás (CHANGELOG `[2.0.0] - 2026-12-23`; a címkét és a GitHub-release-t Csaba készíti). A `go.mod` kész: `module github.com/brtkcs/brtkcs-theme/v2` (döntés, 2026-12-23; a bevett út, 19 téma a themes.txt-ben `/vN` úttal); a themes.txt-be `github.com/brtkcs/brtkcs-theme/v2` kerül. Hátra: a v2.0.0 kiadás
- [ ] themes.gohugo.io-beküldés: beküldve 2026-12-23, PR gohugoio/hugoThemesSiteBuilder#888 (`github.com/brtkcs/brtkcs-theme/v2`, a v2.0.1-gyel). Vár: a Netlify-előnézet karbantartói jóváhagyása, utána a merge

---

## A v2.0.0 után

Felvéve 2026-12-22; sorrend még nincs.

- [ ] Ami még a brtkcs.com-hoz köti a témát: az öt rovattípus (`source`, `podcast`, `filozofia`, `versek`, `research`) és a színek (`01-tokens.css`) fixek. A mappanevek 2026-12-23 óta szabadok (1b lépés: a típust egy `[[cascade]]` adja; a típusnevek maradnak, döntés 2026-12-23); új rovattípus és saját szín még nem adható meg
- [x] (2026-12-23, a „Demo oldal” 2–5. lépése) A példasite hiányos: nincs benne jelmondat (a főoldalon nincs hero), az About oldal csak egy mondatnyi helyőrző, podcast-epizód nincs, és a `hugo.toml` nem mutatja az új paramétereket (`logo`, `license`, `podcast.meanwhile`), így a funkciók egy része nem látszik működni
- [ ] A tesztek a site-hoz kötődnek: a `snap.sh` és a `beh.sh` a brtkcs-hugo `tools/check/` mappájában van, és a brtkcs.com cikkeire mutat; a téma CI-ja csak a példasite fordítását nézi, a megjelenést nem
- [ ] A téma `i18n` fájljaiban a `cd` súgója (`sh_help_cd`) felsorolja a `werkstatt`-ot, ami a brtkcs.com saját oldala (felvéve 2026-12-23)
- [ ] Az „Art or..” menüpont nem kap saját színt: az általános olívot kapja, mint a Források, a tollvonal-szakaszuk egyforma
- [ ] Az „Art or..” teljes átvétele. Ma a menüpont kifelé mutat (`https://jokerpakli.brtkcs.com/`, a site `hugo.toml`-jában `url`), a brtkcs.com-on nincs hozzá rovat, saját színe sincs. Nyitott: mit jelent pontosan az átvétel (a tartalom saját rovatba költözik, és mi lesz a jokerpakli címmel)
- [ ] Az About teljes kidolgozása. Ma: `content/about/_index.md` a szöveggel, alatta a site saját tanúsítványgalériája. Nyitott: mit tartalmazzon és hogyan nézzen ki
  - a főoldal hero-sorából kikerül a manifesztóra mutató link, mert az About `~/werkstatt` linkje visz oda (döntés, 2026-12-26); pontosítva: az egész hero-sor kikerül, a szöveg is (döntés, 2026-12-26)
  - az About linkjei (`@brtkcs`, `~/werkstatt`, profilok, OpenPGP) kövessék az élő oldal linkjeinek megjelenítési módját (2026-12-26)
  - az About nem többnyelvű: csak `content/about/_index.md` van, `.en` és `.de` nincs (2026-12-26)
  - a werkstatt oldalon nincs nyelvválasztó, pedig három nyelven létezik (`content/werkstatt/_index.md`, `.en.md`, `.de.md`) (2026-12-26)
  - a tanúsítványkategóriák: Tech, Philosophy, Art, Communication (mobilon Comms), Business (mobilon Biz); asztali gépen a teljes név, mobilon a rövid, rámutatáskor a teljes (döntés, 2026-12-26)
  - a téma elkészítésekor a tanúsítványok teljes értékűen bekerülnek (forrás: `~/Downloads/cert.zip`, 165 fájl) (2026-12-26)
  - mind felkerül, kivéve a személyes iratokat; ahol a néven kívül személyes adat látszik, az kitakarva kerül fel (döntés, 2026-12-26); leltár: 162 tétel
  - a tanúsítványlistának nincs saját keresőmezője; a lista teljes értékűen a site keresőjébe (`$_`, Pagefind) kerül, a specializationök alá összecsukott kurzusokkal együtt, és a találat a lenyílót is kinyitja (döntés, 2026-12-26). Ma az About-sablon csak a bevezető szöveget jelöli indexelendőnek (`data-pagefind-body`)
  - az About a témában adatvezérelt sablon: a téma `layouts/about/list.html`-je rajzolja ki a D-elrendezést (oldalsáv, `$ cat bio.txt`, OpenPGP-leporello, `$ ls certs/`) a site adataiból (`params`, `data/`); minden blokk csak adat esetén jelenik meg, adat nélkül a mai egyszerű oldal marad; a site csak adatot ad, a régi galéria (`certs-gallery.html`, `15-certs.css`, `certs-gallery.js`, `certs.yaml`) törlődik (döntés, 2026-12-26)
  - az adatok helye (döntés, 2026-12-26): a bio az About törzse (a mai linklista és PGP-HTML kikerül belőle); az oldalsáv, az OpenPGP-adatok, a profilok (`name`, `handle`, `url`, `icon`, `verified`) és a tanúsítványkategóriák az About front matterének `about:` blokkjában; a kulcs külön fájl (`assets/pgp/public.asc`), a front matter az útját adja; a tanúsítványlista `data/certs.json`
  - a bio sima szöveg: a fő betűméret, 1,7-es sortáv, a helyőrző szaggatott kerete nélkül (jóváhagyva, 2026-12-26)
  - a példasite About-ja marad a kezdő útmutató, az adatformátum mintája csak a README-ben van (döntés, 2026-12-26); nyitott: így a CI az About-sablon adatos ágát nem fordítja le, ez a „Használati útmutató” tétellel együtt dől el
  - az avatar alatti „click to flip” felirat az oldal saját nyelvén jelenik meg (i18n) (2026-12-26)
  - a parancsok angolok maradnak, mint az eredeti parancsok (döntés, 2026-12-26); nyitott, következtetés: a terminálkimenet (`uid`, `fpr`, `get`, `(exit 1) no match`) is angol, a felületi feliratok (`profiles`, `public key`, `+ N more`, `verified`) i18n-ből jönnek
- [ ] Használati útmutató másoknak (döntés: másoknak, nem a saját munkamenetről): telepítés, beállítás, tartalomtípusok, felülírás, lépésről lépésre; a README ma referencia. Összeköthető a példasite-tal és a demo oldallal: a példasite oldalai maguk az útmutató. A `publi.sh` nem része (a dotfile-ok közt él, csak a brtkcs.com építése)

---

## Nyitott, a verzióktól függetlenül
- [x] A főoldal herója legyen egyszerűbb, ne az animált változat (eredmény, 2026-12-22: három kör prototípus a valódi főoldalon (A–D, D2–G, F2a/F2b); döntés: egyetlen promptsor, `$ Köztes tér. Mozgásban.`, az egész sor a manifesztóra visz, „Manifesto” felirat nélkül; a prompt sima `$`, mert a logó (`~/brtkcs`, alatta WERKSTATT) már megmondja, ki és hol: `~/brtkcs` a személy, `~/werkstatt` a műhely, ezért a 404 és a megosztási kép `~/werkstatt`-ja marad; mobilon is monospace, egy sorban. A site `hero.html`-je és `23-hero.css`-e; a téma alap-herója animáció nélkül, a régi hover-szabályok és a nem használt `.hero-title`/`.hero-subtitle` törölve; a `home_manifesto_teaser`/`_cta` kulcs kivezetve; a prototípus nem került ágra, döntés). Ma: rámutatásra a két oldalon megjelenő jelek (`.hero-content::before/::after`) és az előbukkanó manifesztó-előzetes (`23-home.css`). A brtkcs.com herója a v2.0.0 kivezetése óta a site saját `layouts/partials/hero.html`-je; a téma alapherója csak a jelmondat és az alcím, animáció nélkül
- [x] Kódmegjegyzések angolul, a v2.0.0 előtt (2026-12-22; eredmény: JS 5 fájl, CSS 16 fájl 108 sor, sablon 20 fájl 81 sor; a kód megjegyzések nélkül mindenütt azonos, a teljes build bájtra azonos, csak a podcast-feed időbélyege más; maradt a szándékos „ő, ű” példa a `tag-map.js`-ben; az `ls-index.html` elavult állítása (első `ls`) javítva; döntés, 2026-12-22): egy menetben fordítani a JS, CSS és sablonfájlok magyar megjegyzéseit (2026-12-22-én kb. 266 sor 41 fájlban: JS 5/9, CSS 16/30, sablon 20/32; a többi már angol). Csak megjegyzés változik, ezért a teljes képsornak bitre azonosnak kell maradnia. A `MILESTONES.md` magyar marad. Ok: a kód nyelve az angol, és a v2.0.0-tól bárki használhatja a témát
- [x] Mini-shell (2026-12-22; eredmény: minden lépés után a panelképek csak a vázban változtak, utána bitre azonosak; viselkedéspróba 11/11; kézi próba rendben, a szűrők a helyi Pagefind-indexszel): egy prompt az `ls`, a `grep` és a `cd` számára, parancsértelmezővel, súgóval és hibakezeléssel. Elfogadott terv (/grill mini-shell K1–K26, 2026-12-22):
  - sima szöveg = keresés: ha az első szó nem ismert parancs, a szöveg `grep`-ként fut (K1)
  - parancsok az első változatban: `ls`, `cd`, `grep`, `help`; később jöhet `cat`, `clear`, `history`, játékos parancsok (K2)
  - a meglévő `$_` panelben él (K3); csak az utolsó parancs kimenete látszik, előzménysor nincs (K4)
  - érintőképernyőn üres promptnál a koppintható `ls`-lista, mint most (K5); JS nélkül csak az `ls`-lista (K6)
  - a parancsok angolul, az üzenetek hu/en/de `i18n`-ből (K7)
  - `cd` navigál; célok: a szekciók, `about`, `tags`, `werkstatt`, `~`, paraméter nélkül a főoldal, `..` eggyel feljebb (K8)
  - `cd art` (külső link) nem hagyja el az oldalt: terminálszerű válasz, alatta kattintható link (K9)
  - `ls` szekcióban vagy cikkben a szekció cikkei, a legújabb elöl, 10 darab és `-- még N --`; a főoldalon a szekciók; `ls filozofia` bárhonnan (K10)
  - az `ls` sorai kattintásra, illetve nyíllal kijelölve Enterre nyílnak, mint a keresési találatok (K11)
  - `grep` paraméter nélkül mindig az egész oldalon (K12); szűkítés útvonallal (`grep szó filozofia/`), továbbá `--tag=címke` és `-l` (K13)
  - Tab asztali gépen kiegészíti a `cd` és az `ls` célját, több lehetőségnél kiírja őket (K14); csak akkor, ha van szöveg és van mire, különben a szokásos továbblépés; a nyilak a találatokat léptetik, parancselőzmény nincs (K17)
  - hibaüzenetek bash-szerűek, a 404-oldallal egyezően: `bash: cd: valami: No such file or directory` (K15)
  - `help`: tömör, soronként egy parancs a kapcsolóival, plusz egy-egy sor a sima szöveges keresésről és a `/` billentyűről (K16)
  - a keresés, az `ls` és a `help` gépelés közben fut, a `cd` csak Enterre (K18)
  - szabad prompt (`~/brtkcs/filozofia $ _`); keresésnél egy halvány sor mutatja a megfelelő parancsot (`grep -ri "szó" ~`) (K19)
  - helyőrző az üres promptban például `keresés vagy help`, `i18n`-ből (K24)
  - `ls tags` a címkék darabszámmal, gyakoriság szerint; `cd tags/<címke>` a címke oldalára; a Tab és a `--tag=` ugyanezt a listát használja (K25)
  - `ls about` és hasonló oldalakra a név kattinthatóan, hiba nélkül (K26)
  - kinézet: terminálablak a 404-oldal címsorával (három pont, cím `~/brtkcs/<szekció> – sh`), fent a prompt villogó blokk-kurzorral, keresésnél alatta a halvány `grep -ri "…" ~` sor, majd a kimenet (K27; próba: brtkcs-hugo `tools/prototype-shell/`, „A” változat, 2026-12-22; elvetve: a mai panel és a teljes szélességű konzolsáv alul prompttal)
  - a pontok valódi gombok felirattal és mobilon nagyobb érintési felülettel: piros bezár (mint az Escape), sárga összecsuk a címsorra és a promptra, zöld nagyít (asztalon szélesebb és a képernyő aljáig, mobilon teljes magasság); a 404-oldal pontjai díszek maradnak (K28)
  - szélesség: asztali gépen a cikkhasáb (`--content-max`), mobilon a lap kerete (K29)
  - megvalósítás: Pagefind-szűrők (`section`, `tag`) a fejléc rejtett elemében, a hét sablon érintetlen; listafájl nyelvenként (`ls/index.<nyelv>.json`: oldalak, szekciók és címkék sorszámmal, magyarul 3,3 KB tömörítve), a panel első nyitásakor töltődik le, mert a Tab-nak azonnal kell döntenie; a `help` mobilon egymás alá tördel; a `grep.js` neve `shell.js`; ismeretlen `ls`-célra a hiba csak Enterre; a címke cikkei közt a címkézett szekcióoldal (werkstatt/, werkstatt/dark/) is, mint a címke oldalán
- [x] Podcast show notes (2026-12-22; eredmény: próbabuildben négy eset rendben: fájlnév, cím `|szöveg`-gel, `#címsor`, nem létező epizód): a megemlített epizódok a weboldalon belüli linkként vigyenek az epizód oldalára, a cím maradjon. Megoldás (döntés): az új, saját podcastban Obsidian-hivatkozás, `[[Epizód címe]]`; a cél a vault fájlneve vagy az epizód címe, látszik a `|szöveg`, különben az epizód címe; kint nem lévő epizódnál a beírt szöveg marad, link nélkül. A jelölés a vault `README.md` Podcast részében is le van írva
- [x] Mobil térkép (`/tags/#map`) (2026-12-22; eredmény: csak a mobilos térképképek változtak, a gráf kb. 225 px helyett kb. 460 px magas, középen áll; a Chrome asztali képek bitre azonosak): álló dobozban a vízszintes középre húzás a⁶-szoros, a függőleges 1/a-szoros (a = a doboz magassága / szélessége; a kitevők helyi szimulációból, 375×667 – 412×915 px-es telefonokra); mobilon a doboz a képernyő 65%-a (döntés); a gráf bal felén a felirat a pont bal oldalára kerül, kiemeléskor is (döntés). Elvetve: csak a 15 leggyakoribb címke felirata (túl sok névtelen pont), a pontok középre igazítása (a gráf 20%-kal kisebb lett, a kép mégis féloldalas maradt). Eredetileg: 360 px-es dobozban a címkék egymásra csúsznak, csak két ujjas nagyítással olvasható; jobb ötlet kell, mint az alapból nagyítva induló nézet (2026-12-16)
- [x] Firefox asztali térkép (2026-12-22; eredmény: 8 friss Firefox-betöltésből 1 elrendezés, előtte 2; a Chrome-képek bitre azonosak): két változatlan futás között is más elrendezést adott, így a `diff.sh` hamis változást jelzett. Ok: a `document.fonts.ready` csak a már kért betűfájlokat várja meg; az ő, ű betűk fájlja (latin-ext) csak a feliratok létrejötte után kérődik, és Firefoxban a mérés néha még a tartalékbetűvel futott (mérés: a ritkább elrendezés pontosan a `ext=false` futásokban jött ki). Javítás: a mérés előtt `document.fonts.load` a feliratok betűjével és szövegével, a nagy térképen és a mini-mapen is
- [x] Mobil térkép, maradék feliratütközések (2026-12-22; eredmény: csak a mobilos képek változtak, a jelzett feliratok külön állnak; asztali képek bitre azonosak): ok: a kicsinyített nézetben (k < 0,75) a pontok és feliratok s-szer nagyobbak, mint a szimuláció dobozai. Javítás: a kezdő nézet előtt az átfedések feloldása a felnagyított dobozokkal fut újra (legfeljebb 3 kör, amíg az s beáll); asztali gépen s = 1, nincs hatása

## Megjegyzés
- „Nikotinalternatívák” cím törése mobilon („Nikotinalternat / ívák”): **marad így** (2026-12-21)
- Komment rendszer **nem tervezett**: visszajelzés Bluesky / Mastodon megosztáson keresztül
- Olvasási folyamatjelző **elvetve** (2026-11-29): valós hiányt nem pótol, csak új JS és fejlécelem lenne

---

*Köztes tér. Mozgásban. A Werkstatt: mindig most.*
