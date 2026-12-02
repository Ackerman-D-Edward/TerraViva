# DESIGN.md · JMS-Agroconecta

> If this file and the code disagree, the code wins until the person decides. Note the conflict under Open questions.

## Product
JMS-Agroconecta is a Angolan agriculture/agronomy and rural-engineering company. The static site must present the company, six services, projects, technical knowledge, contact/WhatsApp flows, plus a `Painel — Gestão de Conteúdos` screen for content administration. Public pages are used by prospective customers; `Painel` is used by an editor/admin. Primary devices: phone first (390 px), laptop (1280 px/1440 px canvas). One job for the most-used public screen, `Contactos`: request a technical visit/proposal in under 30 seconds. In this implementation `Painel` is a static, no-backend demonstration unless later connected.

Source canvas: `C:\laragon\www\untitled\untitled.pen`. Screens to build in order: `Início`, `Serviços`, `Projectos`, `Contactos`, `Painel — Gestão de Conteúdos`, `Artigo — Água por hectare`, `Design System`. Components: `Header`, `CTA Band`, `Button Primary`, `Button Outline`, `Button Inverse`, `Footer`.

## Audience and voice
Audience stated in the design: small producers, cooperatives, investors, landowners, technical admins; agricultural technicians and agronomists; producers in six provinces of Angola. Portuguese, informal Angolan usage in canvas labels but plain technical language; keep spelling/copy as in design (e.g. `Projectos`, `actuação`, `responsabilidade` not normalized silently). Dates numeric `DD/MM/AAAA`; money when shown in Angola context `AOA` unless design says otherwise; phone `+244`, examples `+244 9xx...`, `+244 2xx...`; do not convert units. Voice `(assumed)` from canvas: warm, direct, technical, transparent, field-based, no hype. Do not invent extra content, prices, legal claims, social links, images, map URLs, or form backend behavior. `Consent Text`, privacy note, WhatsApp hours, phone/email/address are copied.

## Mood
Words `(assumed)` from canvas: calm, rigorous, earthy, sustainable, transparent, field-technical. Never like: generic SaaS dashboard, neon cyber, glossy startup, fake agribusiness stock clichés, over-carded UI, excessive gradients/shadows, purple-to-blue, beige-as-brand unless canvas says so. Canvas itself uses light off-white `ground`, dark ink, one lime accent `accent`, restrained borders, serif headlines + sans body + mono labels. User has not separately confirmed mood; see Open questions.

## Brand
Logo: no separate logo file found; canvas uses wordmark `JMS-Agroconecta` + `ANGOLA`. Brand name in footer `JMS-Agroconecta`; identificação fiscal `5003777669`; copyright in canvas `© 2025`. Keep as-is; do not invent a logo drawing. 

Design system source: `C:\laragon\www\untitled\untitled.pen`, top-level `Design System`, reusable components, and pen.dev variables. Exact tokens read from `GetVariables()`; keep names exactly; map `$name` → `var(--name)`. 

Tokens:
- `ink` `#101C15`
- `ink-soft` `#1B2A21`
- `ground` `#F2F3ED`
- `surface` `#FFFFFF`
- `line` `#D7DACD`
- `line-dark` `#2C3C31`
- `text-primary` `#122019`
- `text-secondary` `#59685E`
- `text-inverse` `#F2F3ED`
- `text-inverse-soft` `#A6B4A9`
- `accent` `#C8E45B`
- `accent-deep` `#2F6B4E`
- `cta-sub` `#233A25` (canvas hardcoded; added token, not invented color)
- `font-display` `Instrument Serif`
- `font-body` `Hanken Grotesk`
- `font-mono` `IBM Plex Mono`

Additional exact hexes used in canvas and not pen.dev variables must be inventoried before code; do not silently replace with approximations. Fonts are Google Fonts in pen.dev; load via `<link>`, not `@import url()`. Tailwind v4 `@import "tailwindcss";`, CSS vars in `:root`, no inline styles for design properties, no manual reset. Light theme only unless user approves dark. Icon set `(assumed)`: one outline set matching canvas `lucide`/`feather`-style; do not redraw logos/illustrations; export canvas images rather than invent. Motion `(assumed)`: minimal confirmation only; respect `prefers-reduced-motion`. 

## References
- Internal reference `(not external)`: `untitled.pen`, `Design System` + reusable components + 14 variables — take: exact tokens, names, copy, spacing, radii, component structure; avoid: copying `placeholder`, sample slugs, literal pixel-only layouts, missing responsive states, canvas-only `browser` nodes as production UI.
- External references `(assumed/none)`: none provided yet. Craft-setup requires 2–5 products/sites/images with take/avoid; pending user answer. Do not invent references. Until then, rely on canvas + stated stack and mark no new taste decisions.

## Constraints
Static site `HTML + Tailwind CSS v4 + plain JS`, no framework, no backend, no secrets in client code, no real form submission; `Contactos` form validates required fields and shows accessible status `(assumed)`, does not send real data; `Painel` uses local/demo state `(assumed)`, no auth, no persistence guarantee; newsletter/search/filter/tab interactions are simple client-side JS where requested. `Contactos` service `<select>` has no invented backend enum; `Serviços` filters use exact canvas labels. `Painel` slugs in canvas are truncated samples; do not ship broken slugs, generate readable slugs `(assumed)`. 

Accessibility `(assumed)`: WCAG AA, semantic HTML, ordered headings, link vs button, labels, alt text, focus states, 48 px tap targets on mobile, contrast check. Responsive: canvas is 1440; build fluid down to 390; no absolute-only layout; no fixed-width-only pages; no horizontal overflow. `Painel` desktop-first 1440×1024 but must not break; `Contactos` map/link not require map API. Locale `pt-AO`/`pt-AO` `(assumed; canvas mixed pt-AO with Portuguese spelling variants)`, attribute `lang="pt-AO"`. Phone/email/address/WhatsApp exactly as canvas. Keep copied text per screen unless user reconciles. 

Responsive breakpoints:
- Mobile: até 390px (celular primeiro)
- Tablet: 391px a 768px
- Desktop: 769px+
Menu mobile: overlay deslizando da direita com ícone hambúrguer, `aria-expanded`, `data-nav-toggle`. Hero mobile: imagem de fundo + texto sobreposto, `min-height` reduzida. Grid cards: 1 coluna em mobile, 2 colunas em tablet. Tabelas: roláveis horizontalmente em mobile. Imagens: `max-width: 100%`, `height: auto`, `display: block`. Fontes e espaços reduzidos em mobile. Tokens mobile: `--space-3` 12px, `--space-4` 16px, `--radius-sm` 2px, `--radius-md` 4px.

## Decisions log
- 2026-11-30 — Use `C:\laragon\www\untitled\untitled.pen` + pen.dev MCP `pencil`; `.pen` read/written only via MCP, never Read/Grep; canvas unmodified until approved — user chose this file; safe source of truth.
- 2026-11-30 — Static `HTML + Tailwind CSS v4 + JS`, output `C:\laragon\www\TerraViva`, no backend — user requested simple JS and execution, no framework specified.
- 2026-11-30 — `craft-setup` before `craft`; `craft-sync` import after `DESIGN.md` approval; `craft-states` + `craft-critique` before showing screens — `using-craft`/`craft-setup`/`craft-sync` required stops.
- 2026-11-30 — Brand values from canvas `Design System` + `GetVariables()`, names preserved; no invented logo/content — craft-sync + craft-setup.
- 2026-11-30 — Order `craft-setup` → `craft-sync` → `craft` → build static → run + browser verify — user said “Comece a criar em ordem”.
- 2026-11-30 — User approved `DESIGN.md`, no external references; canvas + marked `(assumed)`/Open questions remain source.
- 2026-11-30 — User approved foundations + all 7 components; `craft-system` interaction states; no shadows/motion invented; `cta-sub #233A25` token added from canvas hardcoded value.
- 2026-11-30 — User approved `craft-states` list and order; built `Início`, `Serviços`, `Projectos`, `Contactos`, `Painel — Gestão de Conteúdos`, `Artigo — Água por hectare`, `Design System`.
- 2026-11-30 — Static output in `C:\laragon\www\TerraViva`; no backend; local JS only; no real form submission; `Painel` demo; no invented map/WhatsApp data beyond canvas number + label.
- 2026-11-30 — No-build Tailwind v4 browser fallback + `package.json` `npm run check`; Node `C:\laragon\bin\nodejs\node-v22`; Tailwind CLI `4.3.5`; `assets/css/tailwind.built.css` generated.
- 2026-11-30 — `craft-critique` self-check each screen: console clean, no horizontal overflow in available viewport, no inline styles, Lighthouse `1/1/1`; screenshot generated where possible but model cannot inspect images; no phone screenshot; rendered checks not a full pixel comparison.
- 2026-11-30 — `design-sync.json` updated; `.pen` not modified; no `pencil.save` called; canvas content conflicts left in Open questions.
- 2026-12-01 — Imported design system from code into design.pen: 20 tokens + 7 components drawn; guide frames created; component index updated.
- 2026-12-01 — Serviços: itens do `Services list` reorganizados em 2 colunas. Self-check sem problemas.
- 2026-12-02 — Guide · Components (`L4rwH`): copiado o Hero do Início (`XLFhH`) e o card "Estudos agrícolas" da página Serviços (`m7nxSn`), mantendo todos os estilos e trocando apenas a fonte dos títulos para Geologica. Self-check limpo.
- 2026-12-02 — Variações "Segoe UI" em `L4rwH`: Segoe UI não é suportada pelo pen.dev (só Google Fonts); utilizada **Inter** como alternativa próxima nos títulos das duas variações. Self-check limpo.
- 2026-12-02 — Variações "Helvetica Neue" em `L4rwH`: também não suportada pelo pen.dev; utilizada **Inter** como alternativa (mesmo critério da variação Segoe UI). Self-check limpo.
- 2026-12-02 — Adicionadas cópias das versões originais do Hero e do card "Estudos agrícolas" em `L4rwH` ("Original", sem alteração de fonte), para comparação lado a lado. Self-check limpo.
- 2026-12-02 — Criada a página `Projectos · Home · default` (`euPo5`): Hero, galeria com 8 projectos em 2 colunas e filtros, mapa, registo em tabela, empty state, CTA Band e Footer (refs). Conteúdo copiado de `projectos.html`; direção "Seguir padrão da Home". Self-check limpo.
- 2026-12-02 — Removida a secção `Metrics` do Hero da página Projectos. Self-check limpo.
- 2026-12-02 — Criada a página `Contactos · Home · default` (`TCqyr`): Header padrão, Hero, formulário de pedido de consultoria (8 campos + consentimento), contactos diretos (WhatsApp, sede, telefone, email, próximos passos), "Como chegar" e Footer padrão. Conteúdo copiado de `contactos.html`; direção "Seguir padrão das outras páginas". Self-check limpo.
- 2026-12-02 — Criada a versão mobile da Home (`Início · Home · mobile`, `o0MUBS`, 390px): cópia da Home com todas as secções adaptadas a 1 coluna, header com menu hambúrguer, estado "Menu aberto" (overlay), fontes e espaçamentos reduzidos. Estados aprovados via craft-states. Self-check limpo.
- 2026-12-02 — Refeita a versão mobile da página Serviços (`Serviços · Home · mobile`, `JE6J2`, 390px) do zero via craft (2ª iteração): header mobile, hero, filtros em 3 linhas, 6 cards empilhados com imagem/título/descrição/meta/CTA, formatos, FAQ em acordeão, empty state filtrado com “Limpar filtros”, CTA band e footer. Estados aprovados via craft-states. Self-check limpo.
- 2026-12-02 — Criada a versão mobile da página Projectos (`Projectos · Home · mobile`, `B86Hnq`, 390px) via craft: header mobile, hero, galeria com filtros e 8 cards empilhados, registo adaptado a lista, empty state filtrado, CTA band e footer da Home mobile. Estados aprovados via craft-states. Self-check limpo.
- 2026-12-02 — Criada a versão mobile da página Contactos (`Contactos · Home · mobile`, `b89ha9`, 390px) via craft: header mobile, hero, formulário 8 campos + consentimento/submit/nota privacidade, aside empilhado (WhatsApp, info, próximos passos), "Como chegar", footer da Home mobile. Estados aprovados via craft-states. Self-check limpo.
- 2026-11-30 — Today's date used for logs is 2026-11-30; canvas copyright `© 2025` and article dates left as copied until user changes.

## Animation notes (for code)
Observação para implementação no código (pen não suporta animação): usar animações subtis, respeitando `prefers-reduced-motion`. Sugestões por secção:
- Hero: fade-in + slide-up suave (título, lead, CTAs) no load; parallax leve na imagem de fundo; hover com leve escala nos botões.
- Métricas: contagem (count-up) ao entrar no viewport; stagger entre valores.
- Intro: fade-in ao scroll; revelação suave do texto.
- Serviços (cards): fade-up com stagger ao scroll; hover com elevação leve e mudança de cor da borda.
- Projecto em destaque: count-up nos números; parallax leve.
- Processo (etapas): revelação sequencial (stagger) ao scroll.
- Artigo/cards: fade-up com stagger ao scroll.
- CTA band: fade-in ao scroll; pulso subtil no botão primário.
- Header: sticky com sombra ao scroll; sublinhado nos links de navegação.
- Footer: fade-in suave.
Evitar: movimentos longos, parallax pesado, animações que causem layout shift.

## Open questions
- `(assumed)` Mood words/style not explicitly confirmed by user; confirm or adjust.
- `(assumed)` Audience wording not explicitly confirmed; canvas says producers/cooperatives/investors.
- References: 2–5 external references with take/avoid not provided; user approved no external references.
- Logo file/brand kit not provided; currently wordmark only.
- `(assumed)` WCAG AA, 48 px tap targets, light-only, minimal motion, one outline icon set; confirm.
- `(assumed)` locale `pt` vs `pt-AO` vs `pt-AO`; canvas spelling kept verbatim.
- `Contactos` form backend/endpoint, consent handling, service list, file uploads, real email/WhatsApp integration not specified; no real submission in static version.
- `Painel` backend/auth/persistence not specified; static demo only unless connected.
- `Painel` sample slugs are truncated in canvas; shown as canvas text + “slug truncado no canvas”, not shipped as real links; generate readable slugs `(assumed)` or correct source.
- Content conflicts in canvas not silently fixed: `Dezoito anos` vs founded `2007`; `132` vs `128`; `24 000` vs `4 200`; `18` vs `34`; `©2025`; `Artigo` title vs antigo título Conhecimento; `Painel` slugs vs rota real `artigo.html`.
- `Painel — Gestão de Conteúdos` has no `Header/Footer` components; it has own sidebar; do not force global `Header/Footer`.
- Full nested layout/styles for every canvas node not yet extracted; `craft` must `Get(...,{depth,resolveVariables,resolveInstances})` per screen/component before coding; screenshots only for visual check, never values.
- Assets/images in canvas (`https://images.unsplash.com/...`, generated/local fills) not downloaded; code-website says `Export` images into project; confirm use/license.
