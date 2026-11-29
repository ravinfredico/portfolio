// Case-study content (AgentCX, Agent Orchestra, TEDD). Facts come only from Ravin's CV and the project repos.
// Anything only Ravin knows is shown as a "FOR RAVIN TO WRITE" box.
export type FlowBox = { x: number; y: number; w: number; h: number; title: string; sub: string[]; tone: 'plain' | 'accent' | 'warn' };
export type FlowNote = { note: true; x: number; y: number; text: string };
export type Case = {
  slug: string; title: string; meta: string; lead: string;
  facts: [string, string][]; media: string | null; url: string; status: [string, string];
  problem: string; flow: { label: string; boxes: (FlowBox | FlowNote)[]; paths: string[] };
  built: string[]; nums: [string, string][]; decisions: string[]; role_box?: boolean; links: [string, string][];
};

export const CASES: Case[] = [
 {
  "slug": "agentcx",
  "title": "AgentCX",
  "meta": "Case study, Aivion Technologies, Jun–Aug 2026",
  "lead": "A multi-tenant platform where AI agents handle customer operations: CRM, a customer data platform, an omnichannel inbox and a bulk file loader. Now in client UAT.",
  "facts": [
   [
    "Role",
    "Primary developer (85% of commits)"
   ],
   [
    "Stack",
    "PHP 8.3, Laravel, MySQL"
   ],
   [
    "AI",
    "OpenRouter, Gemini, OpenAI"
   ],
   [
    "Status",
    "Client UAT"
   ]
  ],
  "media": null,
  "url": "agentcx / client platform",
  "status": [
   "Private",
   ""
  ],
  "problem": "The client's support team answers customers across Facebook, Instagram, TikTok, LINE, Lazada and Shopee. AI agents can draft and send replies, but some actions, like large refunds, cancelling after shipping or legal topics, are too risky to automate fully.",
  "flow": {
   "label": "Messages from six channels go to one inbox; an AI agent drafts a reply with tools; a QC gate checks it; high-risk actions wait for human approval; the reply is sent and audit-trailed.",
   "boxes": [
    {
     "x": 0,
     "y": 66,
     "w": 140,
     "h": 98,
     "title": "6 channels",
     "sub": [
      "Facebook, Instagram",
      "TikTok, LINE",
      "Lazada, Shopee"
     ],
     "tone": "plain"
    },
    {
     "x": 165,
     "y": 85,
     "w": 110,
     "h": 60,
     "title": "Inbox",
     "sub": [],
     "tone": "plain"
    },
    {
     "x": 310,
     "y": 70,
     "w": 140,
     "h": 90,
     "title": "AI agent",
     "sub": [
      "tool-calling loop"
     ],
     "tone": "accent"
    },
    {
     "x": 485,
     "y": 85,
     "w": 100,
     "h": 60,
     "title": "QC gate",
     "sub": [],
     "tone": "plain"
    },
    {
     "x": 620,
     "y": 85,
     "w": 140,
     "h": 60,
     "title": "Send",
     "sub": [
      "audit-trailed"
     ],
     "tone": "plain"
    },
    {
     "x": 460,
     "y": 180,
     "w": 150,
     "h": 46,
     "title": "Human approval",
     "sub": [],
     "tone": "warn"
    },
    {
     "note": true,
     "x": 440,
     "y": 52,
     "text": "High-risk: large refunds, cancel after ship, legal"
    }
   ],
   "paths": [
    "M140 115H163",
    "M275 115H308",
    "M450 115H483",
    "M585 115H618",
    "M420 160C430 195 440 203 458 203",
    "M610 203C640 203 680 190 690 147"
   ]
  },
  "built": [
   "One native tool-calling loop for every support agent, under graduated autonomy: high-risk actions queue for human approval and every agent action is audit-trailed.",
   "The customer data platform's backbone: a typed identity-resolution graph with merge audit, an indexed event spine with retroactive reattribution, RFM segmentation and an AND/OR segment builder (22 fields, 18 operators).",
   "A multi-trigger workflow engine with a visual builder and AI prompt-to-workflow.",
   "A bulk loader that re-imports the client's real 1,687-row file with zero duplicates."
  ],
  "nums": [
   [
    "473 / 556",
    "commits (85%)"
   ],
   [
    "~150",
    "pull requests in seven weeks"
   ],
   [
    "1,657",
    "automated tests, 11,800+ assertions"
   ],
   [
    "0",
    "duplicates on the 1,687-row re-import"
   ]
  ],
  "decisions": [
   "Every merge verified by an automated test suite pinned fully offline from live AI providers.",
   "Hardened against failures a green test suite can hide, including a gateway bug that silently disabled live AI.",
   "Spec first: day-zero blueprints and build plans, then implementation with Claude Code."
  ],
  "links": []
 },
 {
  "slug": "agent-orchestra",
  "title": "Agent Orchestra",
  "meta": "Case study, personal project, 2026",
  "lead": "Give it any task: an orchestrator agent plans it, creates its own specialist agents, and keeps looping until an independent checker verifies every piece. ChaCha PA is the web app around it, for laptop and phone.",
  "facts": [
   [
    "Role",
    "Designer and builder, with Claude Code"
   ],
   [
    "Stack",
    "Python, Claude Agent SDK, FastAPI"
   ],
   [
    "Web",
    "React 19, Vite, TypeScript"
   ],
   [
    "Status",
    "Working; tested offline"
   ]
  ],
  "media": "video",
  "url": "agent-orchestra / demo mode",
  "status": [
   "Demo",
   "st-demo"
  ],
  "problem": "A single model working through a long task can stop early, skip a step or call unfinished work done. Agent Orchestra splits the task and makes every piece pass an independent check before it counts.",
  "flow": {
   "label": "A task goes to the orchestrator, which creates worker agents with tools from a catalog; each worker attempt goes to a checker; failed checks retry with feedback; the orchestrator can only finish when every task has passed.",
   "boxes": [
    {
     "x": 0,
     "y": 85,
     "w": 110,
     "h": 60,
     "title": "Task",
     "sub": [],
     "tone": "plain"
    },
    {
     "x": 140,
     "y": 70,
     "w": 150,
     "h": 90,
     "title": "Orchestrator",
     "sub": [
      "plans, creates agents"
     ],
     "tone": "accent"
    },
    {
     "x": 320,
     "y": 85,
     "w": 130,
     "h": 60,
     "title": "Worker",
     "sub": [
      "catalog tools"
     ],
     "tone": "plain"
    },
    {
     "x": 480,
     "y": 85,
     "w": 120,
     "h": 60,
     "title": "Checker",
     "sub": [
      "read-only"
     ],
     "tone": "plain"
    },
    {
     "x": 630,
     "y": 85,
     "w": 130,
     "h": 60,
     "title": "Finish",
     "sub": [
      "all tasks passed"
     ],
     "tone": "plain"
    },
    {
     "x": 410,
     "y": 180,
     "w": 160,
     "h": 46,
     "title": "Feedback, retry",
     "sub": [],
     "tone": "warn"
    }
   ],
   "paths": [
    "M110 115H138",
    "M290 115H318",
    "M450 115H478",
    "M600 115H628",
    "M540 145C540 175 530 190 572 203",
    "M410 203C380 203 385 170 385 147"
   ]
  },
  "built": [
   "An orchestrator that writes each worker's system prompt and picks its tools from a catalog; it cannot invent tools, and workers can never create agents.",
   "Three loops: the agent loop, a worker → checker → retry loop with feedback, and an outer loop that replans on failure and refuses to finish while tasks are open.",
   "ChaCha PA: a FastAPI server and React app to start a task and watch the team work live, with approvals, history and saved teams that run on a schedule.",
   "Outward actions (send, post, book) always wait for the user's approval; shell access is off by default and sandboxed when on."
  ],
  "nums": [
   [
    "144",
    "engine and server tests, offline"
   ],
   [
    "42",
    "web tests"
   ],
   [
    "3",
    "loops: agent, inner, outer"
   ],
   [
    "0",
    "model calls in the test suite"
   ]
  ],
  "decisions": [
   "Tests never call a model: the runner is faked, so the suite is fast, free and repeatable.",
   "The run log (one JSON line per event) is the source of truth; everything else can be rebuilt from it.",
   "It never handles logins: it runs the installed Claude Code with whatever sign-in the user already has.",
   "Built spec-first with Claude Code, which authored most commits under my direction."
  ],
  "links": [
   [
    "Code",
    "https://github.com/ravinfredico/agent-orchestra"
   ]
  ]
 },
 {
  "slug": "tedd",
  "title": "TEDD",
  "meta": "Case study, final-year capstone (team), Dec 2025–Apr 2026",
  "lead": "The Email Dangers Detector: a hybrid phishing detector that fuses a fine-tuned BERT text model with XGBoost over URL features, with a threat score and plain-language reasons for each email.",
  "facts": [
   [
    "Team",
    "Capstone team project"
   ],
   [
    "Models",
    "BERT (fine-tuned), XGBoost"
   ],
   [
    "Stack",
    "Python, PyTorch, scikit-learn, Hugging Face"
   ],
   [
    "Data",
    "60,000+ emails (Kaggle)"
   ]
  ],
  "media": "tedd",
  "url": "tedd / email dangers detector",
  "status": [
   "Private",
   ""
  ],
  "problem": "Phishing emails get past people who are not security experts. A detector is only useful to them if it explains its verdict in words they can act on.",
  "flow": {
   "label": "An email is split into its text and its URLs; a fine-tuned BERT model scores the text and XGBoost scores the URL features; the scores are fused into one threat score with plain-language reasons.",
   "boxes": [
    {
     "x": 0,
     "y": 85,
     "w": 110,
     "h": 60,
     "title": "Email",
     "sub": [],
     "tone": "plain"
    },
    {
     "x": 150,
     "y": 30,
     "w": 170,
     "h": 60,
     "title": "Text",
     "sub": [
      "fine-tuned BERT"
     ],
     "tone": "accent"
    },
    {
     "x": 150,
     "y": 140,
     "w": 170,
     "h": 60,
     "title": "URLs",
     "sub": [
      "XGBoost on features"
     ],
     "tone": "accent"
    },
    {
     "x": 370,
     "y": 85,
     "w": 140,
     "h": 60,
     "title": "Fusion",
     "sub": [],
     "tone": "plain"
    },
    {
     "x": 560,
     "y": 75,
     "w": 200,
     "h": 80,
     "title": "Threat score",
     "sub": [
      "+ plain-language reasons"
     ],
     "tone": "plain"
    }
   ],
   "paths": [
    "M110 105C130 80 130 60 148 60",
    "M110 125C130 150 130 170 148 170",
    "M320 60C350 60 350 100 368 105",
    "M320 170C350 170 350 130 368 125",
    "M510 115H558"
   ]
  },
  "built": [
   "A hybrid model: a fine-tuned BERT text model and XGBoost over URL features, fused into one score.",
   "An explainability layer that turns model output into a per-email threat score with plain-language reasons.",
   "A web client with Google sign-in, an inbox view, stats and training pages, backed by separate ML and generative-AI services (Docker Compose)."
  ],
  "nums": [
   [
    "~80%",
    "accuracy"
   ],
   [
    "60,000+",
    "emails in the Kaggle dataset"
   ],
   [
    "2",
    "models fused: BERT + XGBoost"
   ]
  ],
  "decisions": [],
  "role_box": true,
  "links": [
   [
    "Code",
    "https://github.com/rraif/TEDD-capstone"
   ]
  ]
 }
];

export const getCase = (slug: string) => CASES.find((c) => c.slug === slug);
