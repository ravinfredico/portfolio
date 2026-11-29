"""Generate the case-study pages (prototype/src/case/<slug>.html) from one template.

Facts come only from Ravin's CV and the project repos. Anything only Ravin knows is a marked
"for Ravin to write" box. Usage: python3 prototype/tools/make_cases.py
"""
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src/case"

ARROW = '<marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#4ADE80"/></marker>'


def box(x, y, w, h, title, sub=(), tone="plain"):
    stroke, fill, ink = {"plain": ("#2A352D", "#131915", "#E6ECE7"), "accent": ("#4ADE80", "#0f2418", "#E6ECE7"),
                         "warn": ("#E9B44C", "#1f1a0e", "#E9B44C")}[tone]
    lines = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{fill}" stroke="{stroke}"/>']
    ty = y + h / 2 - 8 * len(sub) + 5
    lines.append(f'<text x="{x + w / 2}" y="{ty}" text-anchor="middle" font-weight="600" fill="{ink}">{e(title)}</text>')
    for k, s in enumerate(sub):
        lines.append(f'<text x="{x + w / 2}" y="{ty + 18 * (k + 1)}" text-anchor="middle" fill="#97A29A" font-size="11.5">{e(s)}</text>')
    return "".join(lines)


CASES = [
    {
        "slug": "agentcx", "title": "AgentCX", "meta": "Case study, Aivion Technologies, Jun–Aug 2026",
        "lead": "A multi-tenant platform where AI agents handle customer operations: CRM, a customer data platform, an omnichannel inbox and a bulk file loader. Now in client UAT.",
        "facts": [("Role", "Primary developer (85% of commits)"), ("Stack", "PHP 8.3, Laravel, MySQL"), ("AI", "OpenRouter, Gemini, OpenAI"), ("Status", "Client UAT")],
        "media": None, "url": "agentcx / client platform", "status": ("Private", ""),
        "problem": "The client's support team answers customers across Facebook, Instagram, TikTok, LINE, Lazada and Shopee. AI agents can draft and send replies, but some actions, like large refunds, cancelling after shipping or legal topics, are too risky to automate fully.",
        "flow": ('Messages from six channels go to one inbox; an AI agent drafts a reply with tools; a QC gate checks it; high-risk actions wait for human approval; the reply is sent and audit-trailed.',
                 box(0, 66, 140, 98, "6 channels", ("Facebook, Instagram", "TikTok, LINE", "Lazada, Shopee")) + box(165, 85, 110, 60, "Inbox")
                 + box(310, 70, 140, 90, "AI agent", ("tool-calling loop",), "accent") + box(485, 85, 100, 60, "QC gate")
                 + box(620, 85, 140, 60, "Send", ("audit-trailed",)) + box(460, 180, 150, 46, "Human approval", (), "warn")
                 + '<text x="440" y="52" text-anchor="middle" fill="#808C84" font-size="12">High-risk: large refunds, cancel after ship, legal</text>',
                 '<path d="M140 115H163"/><path d="M275 115H308"/><path d="M450 115H483"/><path d="M585 115H618"/><path d="M420 160C430 195 440 203 458 203"/><path d="M610 203C640 203 680 190 690 147"/>'),
        "built": ["One native tool-calling loop for every support agent, under graduated autonomy: high-risk actions queue for human approval and every agent action is audit-trailed.",
                  "The customer data platform's backbone: a typed identity-resolution graph with merge audit, an indexed event spine with retroactive reattribution, RFM segmentation and an AND/OR segment builder (22 fields, 18 operators).",
                  "A multi-trigger workflow engine with a visual builder and AI prompt-to-workflow.",
                  "A bulk loader that re-imports the client's real 1,687-row file with zero duplicates."],
        "nums": [("473 / 556", "commits (85%)"), ("~150", "pull requests in seven weeks"), ("1,657", "automated tests, 11,800+ assertions"), ("0", "duplicates on the 1,687-row re-import")],
        "decisions": ["Every merge verified by an automated test suite pinned fully offline from live AI providers.",
                      "Hardened against failures a green test suite can hide, including a gateway bug that silently disabled live AI.",
                      "Spec first: day-zero blueprints and build plans, then implementation with Claude Code."],
        "links": [],
    },
    {
        "slug": "agent-orchestra", "title": "Agent Orchestra", "meta": "Case study, personal project, 2026",
        "lead": "Give it any task: an orchestrator agent plans it, creates its own specialist agents, and keeps looping until an independent checker verifies every piece. ChaCha PA is the web app around it, for laptop and phone.",
        "facts": [("Role", "Designer and builder, with Claude Code"), ("Stack", "Python, Claude Agent SDK, FastAPI"), ("Web", "React 19, Vite, TypeScript"), ("Status", "Working; tested offline")],
        "media": "video", "url": "agent-orchestra / demo mode", "status": ("Demo", "st-demo"),
        "problem": "A single model working through a long task can stop early, skip a step or call unfinished work done. Agent Orchestra splits the task and makes every piece pass an independent check before it counts.",
        "flow": ('A task goes to the orchestrator, which creates worker agents with tools from a catalog; each worker attempt goes to a checker; failed checks retry with feedback; the orchestrator can only finish when every task has passed.',
                 box(0, 85, 110, 60, "Task") + box(140, 70, 150, 90, "Orchestrator", ("plans, creates agents",), "accent")
                 + box(320, 85, 130, 60, "Worker", ("catalog tools",)) + box(480, 85, 120, 60, "Checker", ("read-only",))
                 + box(630, 85, 130, 60, "Finish", ("all tasks passed",)) + box(410, 180, 160, 46, "Feedback, retry", (), "warn"),
                 '<path d="M110 115H138"/><path d="M290 115H318"/><path d="M450 115H478"/><path d="M600 115H628"/><path d="M540 145C540 175 530 190 572 203"/><path d="M410 203C380 203 385 170 385 147"/>'),
        "built": ["An orchestrator that writes each worker's system prompt and picks its tools from a catalog; it cannot invent tools, and workers can never create agents.",
                  "Three loops: the agent loop, a worker → checker → retry loop with feedback, and an outer loop that replans on failure and refuses to finish while tasks are open.",
                  "ChaCha PA: a FastAPI server and React app to start a task and watch the team work live, with approvals, history and saved teams that run on a schedule.",
                  "Outward actions (send, post, book) always wait for the user's approval; shell access is off by default and sandboxed when on."],
        "nums": [("144", "engine and server tests, offline"), ("42", "web tests"), ("3", "loops: agent, inner, outer"), ("0", "model calls in the test suite")],
        "decisions": ["Tests never call a model: the runner is faked, so the suite is fast, free and repeatable.",
                      "The run log (one JSON line per event) is the source of truth; everything else can be rebuilt from it.",
                      "It never handles logins: it runs the installed Claude Code with whatever sign-in the user already has.",
                      "Built spec-first with Claude Code, which authored most commits under my direction."],
        "links": [("Code", "https://github.com/ravinfredico/agent-orchestra")],
    },
    {
        "slug": "tedd", "title": "TEDD", "meta": "Case study, final-year capstone (team), Dec 2025–Apr 2026",
        "lead": "The Email Dangers Detector: a hybrid phishing detector that fuses a fine-tuned BERT text model with XGBoost over URL features, with a threat score and plain-language reasons for each email.",
        "facts": [("Team", "Capstone team project"), ("Models", "BERT (fine-tuned), XGBoost"), ("Stack", "Python, PyTorch, scikit-learn, Hugging Face"), ("Data", "60,000+ emails (Kaggle)")],
        "media": "tedd", "url": "tedd / email dangers detector", "status": ("Private", ""),
        "problem": "Phishing emails get past people who are not security experts. A detector is only useful to them if it explains its verdict in words they can act on.",
        "flow": ('An email is split into its text and its URLs; a fine-tuned BERT model scores the text and XGBoost scores the URL features; the scores are fused into one threat score with plain-language reasons.',
                 box(0, 85, 110, 60, "Email") + box(150, 30, 170, 60, "Text", ("fine-tuned BERT",), "accent") + box(150, 140, 170, 60, "URLs", ("XGBoost on features",), "accent")
                 + box(370, 85, 140, 60, "Fusion") + box(560, 75, 200, 80, "Threat score", ("+ plain-language reasons",)),
                 '<path d="M110 105C130 80 130 60 148 60"/><path d="M110 125C130 150 130 170 148 170"/><path d="M320 60C350 60 350 100 368 105"/><path d="M320 170C350 170 350 130 368 125"/><path d="M510 115H558"/>'),
        "built": ["A hybrid model: a fine-tuned BERT text model and XGBoost over URL features, fused into one score.",
                  "An explainability layer that turns model output into a per-email threat score with plain-language reasons.",
                  "A web client with Google sign-in, an inbox view, stats and training pages, backed by separate ML and generative-AI services (Docker Compose)."],
        "nums": [("~80%", "accuracy"), ("60,000+", "emails in the Kaggle dataset"), ("2", "models fused: BERT + XGBoost")],
        "decisions": [],
        "role_box": True,
        "links": [("Code", "https://github.com/rraif/TEDD-capstone")],
    },
]

PAGE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title} case study, Ravin Fredico</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#060807">
<!-- build:inline -->
<link rel="stylesheet" href="../../assets/fonts/fonts.css">
<link rel="stylesheet" href="../styles.css">
<!-- /build:inline -->
</head>
<body class="case-page">
<a class="skip" href="#main">Skip to content</a>
<header class="nav is-scrolled"><div class="wrap nav-in"><a class="brand" href="../index.html#projects">← Ravin Fredico</a>
  <a class="btn btn-sm btn-ghost" href="../index.html#contact">Contact</a></div></header>
<main id="main" class="wrap case-main">
<article class="cs">
  <div class="cs-hero">
    <div>
      <p class="pmeta">{meta}</p>
      <h1 class="cs-title">{title}</h1>
      <p class="cs-lead">{lead}</p>
      <dl class="cs-meta">{facts}</dl>
      {links}
    </div>
    <div class="screen"><div class="chrome"><div class="dots"><i></i><i></i><i></i></div><div class="url">{url}</div><span class="status {st_cls}"><i></i>{st}</span></div><div class="view">{media}</div></div>
  </div>
  <div class="cs-body">
    <h2>The problem</h2><div class="txt"><p>{problem}</p></div>
    <h2>How it works</h2><div class="txt flow"><svg viewBox="0 0 760 232" role="img" aria-label="{flow_label}"><defs>{arrow}</defs><g font-family="Inter,system-ui" font-size="13">{flow_boxes}</g><g stroke="#4ADE80" stroke-width="1.6" fill="none" marker-end="url(#ar)">{flow_paths}</g></svg></div>
    {role}
    <h2>What was built</h2><div class="txt"><ul>{built}</ul></div>
    <h2>Results</h2><div class="nums">{nums}</div>
    {decisions}
    <h2>What I'd do differently</h2><div class="ph-box"><b>FOR RAVIN TO WRITE</b><p>One or two honest sentences. Recruiters read this part closely, so it should be yours.</p></div>
  </div>
</article>
<p class="case-back"><a class="btn btn-ghost" href="../index.html#projects">← All projects</a></p>
</main>
<!-- build:inline -->
<script src="../case.js"></script>
<!-- /build:inline -->
</body>
</html>
"""


def media_html(m, title):
    if not m:
        return '<div class="ph">Screenshot coming once Aivion approves</div>'
    if m == "video":
        return '<video src="../../media/agent-orchestra.mp4" poster="../../media/agent-orchestra.webp" muted loop playsinline preload="metadata" data-autoplay aria-label="Agent Orchestra demo"></video>'
    return f'<img src="../../media/{m}.webp" alt="{e(title)} screenshot" width="1280" height="800">'


OUT.mkdir(parents=True, exist_ok=True)
for c in CASES:
    label, boxes, paths = c["flow"]
    html = PAGE.format(
        title=e(c["title"]), desc=e(c["lead"]), meta=e(c["meta"]), lead=e(c["lead"]),
        facts="".join(f"<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>" for k, v in c["facts"]),
        links=('<p class="plinks">' + "".join(f'<a href="{u}" target="_blank" rel="noopener">{e(l)} ↗</a>' for l, u in c["links"]) + "</p>") if c["links"] else "",
        url=e(c["url"]), st=e(c["status"][0]), st_cls=c["status"][1], media=media_html(c["media"], c["title"]),
        problem=e(c["problem"]), flow_label=e(label), arrow=ARROW, flow_boxes=boxes, flow_paths=paths,
        role=('<h2>My part</h2><div class="ph-box"><b>FOR RAVIN TO WRITE</b><p>Which parts of TEDD were yours (models, API, client, data)? The repo shows 7 commits by you; I won\'t guess the rest.</p></div>' if c.get("role_box") else ""),
        built="".join(f"<li>{e(b)}</li>" for b in c["built"]),
        nums="".join(f"<div><b>{e(a)}</b><span>{e(b)}</span></div>" for a, b in c["nums"]),
        decisions=("<h2>Decisions</h2><div class=\"txt\"><ul>" + "".join(f"<li>{e(d)}</li>" for d in c["decisions"]) + "</ul></div>") if c["decisions"] else "",
    )
    (OUT / f"{c['slug']}.html").write_text(html)
    print("wrote", c["slug"])
