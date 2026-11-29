# Brief: portfolio home page (Impeccable shape)

**Mode:** Experience (portfolio). The face leads the first viewport; the interface recedes after it.

## Job and audience
Recruiters (AI and software roles) and freelance clients (websites, AI agents). Laptop and phone. They
skim; the page must answer "who, what has he built, how do I reach him" without scrolling far.

## Outcome and proof
- Primary actions: **View projects**, **Download CV**. Secondary: **Email** (copy) for clients.
- Proof: AgentCX numbers from the CV, real repos, real leadership numbers. No invented claims.

## Selected direction
Direction D: near-black with a faint green cast, one green accent `#4ADE80`, Space Grotesk headings, Inter
body, JetBrains Mono only for data (dates, stack tags, numbers). The focal moment is the hero canvas:
brain → face → stack logos, driven by scroll.

## Information architecture (one page, case-study ready)
| # | Section | Anchor | Content | Recruiter shortcut |
|---|---|---|---|---|
| 0 | Nav (sticky) | — | Name, Projects, Experience, Stack, Contact, **LinkedIn** button | LinkedIn always one click |
| 1 | Hero (pinned ~2 screens desktop) | `#top` | Name, one-line role, proof sentence, View projects + LinkedIn profile; canvas morph | both CTAs |
| 2 | About | `#about` | Short factual paragraph, education, CGPA, Dean's List | — |
| 3 | Projects | `#projects` | 9 projects in a carousel: drag/swipe/keys/chips; a screen with status light per project, details below. Slug per project for future `/projects/<slug>` | chips list every project |
| 4 | Experience | `#experience` | Aivion internship (3 bullets from CV), education | — |
| 5 | Tech stack | `#stack` | Bento of 4 groups from the CV (Languages, AI & ML, Frameworks, Tools) with real logos | — |
| 6 | Leadership | `#leadership` | Komando'45 Treasurer, Komando Cup 2025 PM | — |
| 7 | Work with me | `#work` | Two offers: websites, AI agents. Evidence links. Email CTA | — |
| 8 | Contact | `#contact` | Copy email (toast), LinkedIn profile, GitHub | — |

## States and ranges
- Projects: 9 now; the track must handle 6–15. Blurbs 1–2 lines; private repos show "Private repo" instead
  of a code link.
- Placeholders are marked with a dashed `Placeholder` tag until Ravin confirms.
- No WebGL / reduced motion: static 2D particle portrait, normal vertical layout, no pin.

## Interaction and layout
- Desktop ≥1024: hero text left, canvas right. Pinned hero, pinned horizontal projects.
- Tablet 768: hero stacked, canvas above text, no horizontal pin (vertical project list in 2 columns).
- Phone 375: one column, fewer particles (~40%), canvas square above the text.
- Equal left and right content edges; one section per screen at 1440×900 where content allows.

## Anti-goals
Template feel, eyebrows above headings, hero stat row, gradient text, glassmorphism, cursor tilt on the
face, motion on frequent interactions beyond a press scale.
