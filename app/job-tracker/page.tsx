"use client";

import { useState, useEffect, useMemo } from "react";
import KnowledgeShell from "@/components/KnowledgeShell";

// ─── BIBLE VERSES ────────────────────────────────────────────────────────────

const VERSES = [
  { text: "For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.", ref: "Jeremiah 29:11" },
  { text: "I can do all things through Christ who strengthens me.", ref: "Philippians 4:13" },
  { text: "Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.", ref: "Joshua 1:9" },
  { text: "Commit to the Lord whatever you do, and he will establish your plans.", ref: "Proverbs 16:3" },
  { text: "But those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint.", ref: "Isaiah 40:31" },
  { text: "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.", ref: "Proverbs 3:5-6" },
  { text: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose.", ref: "Romans 8:28" },
  { text: "She is clothed with strength and dignity; she can laugh at the days to come.", ref: "Proverbs 31:25" },
  { text: "Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.", ref: "Philippians 4:6" },
  { text: "The Lord himself goes before you and will be with you; he will never leave you nor forsake you. Do not be afraid; do not be discouraged.", ref: "Deuteronomy 31:8" },
];

// ─── TYPES ───────────────────────────────────────────────────────────────────

type Status = "wishlist" | "applied" | "interview" | "offer" | "rejected";

type Job = {
  id: string;
  company: string;
  role: string;
  url: string;
  location: string;
  status: Status;
  dateAdded: string;
  dateApplied: string;
  salary: string;
  requirements: string;
  notes: string;
};

type QuestionGroup = { category: string; questions: string[] };

const STATUS_CONFIG: Record<Status, { label: string; color: string; bg: string; order: number }> = {
  wishlist:  { label: "Wishlist",   color: "text-slate-600",  bg: "bg-slate-100 border-slate-200",   order: 0 },
  applied:   { label: "Applied",    color: "text-blue-700",   bg: "bg-blue-100 border-blue-200",     order: 1 },
  interview: { label: "Interview",  color: "text-amber-700",  bg: "bg-amber-100 border-amber-200",   order: 2 },
  offer:     { label: "Offer 🎉",   color: "text-green-700",  bg: "bg-green-100 border-green-200",   order: 3 },
  rejected:  { label: "Rejected",   color: "text-red-600",    bg: "bg-red-100 border-red-200",       order: 4 },
};

const EMPTY_JOB: Omit<Job, "id" | "dateAdded"> = {
  company: "", role: "", url: "", location: "", status: "wishlist",
  dateApplied: "", salary: "", requirements: "", notes: "",
};

// ─── APPS SCRIPT CODE ────────────────────────────────────────────────────────

const APPS_SCRIPT_CODE = `const HEADERS = ['ID','Company','Position','Link','Location','Status','Date Added','Date Applied','Salary','Notes'];
const COL_WIDTHS = [80,150,150,220,100,100,110,100,130,220];

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('Jobs');
  if (!sheet) {
    sheet = ss.insertSheet('Jobs');
    setupTemplate(sheet);
  } else if (sheet.getLastRow() === 0) {
    setupTemplate(sheet);
  }
  return sheet;
}

function setupTemplate(sheet) {
  sheet.appendRow(HEADERS);
  const hdr = sheet.getRange(1,1,1,HEADERS.length);
  hdr.setFontWeight('bold');
  hdr.setBackground('#4F46E5');
  hdr.setFontColor('#FFFFFF');
  hdr.setFontSize(11);
  sheet.setFrozenRows(1);
  COL_WIDTHS.forEach((w,i) => sheet.setColumnWidth(i+1, w));
}

function findRow(sheet, id) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) if (data[i][0] === id) return i + 1;
  return -1;
}

function toRow(j) {
  return [j.id,j.company,j.role,j.url,j.location,j.status,j.dateAdded,j.dateApplied,j.salary,j.notes];
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const sheet = getSheet();
    if (d.action === 'init') {
      // just ensure template exists — no data change
    } else if (d.action === 'add') {
      sheet.appendRow(toRow(d.job));
    } else if (d.action === 'update') {
      const row = findRow(sheet, d.job.id);
      if (row > 0) sheet.getRange(row,1,1,10).setValues([toRow(d.job)]);
    } else if (d.action === 'delete') {
      const row = findRow(sheet, d.id);
      if (row > 0) sheet.deleteRow(row);
    } else if (d.action === 'sync_all') {
      const last = sheet.getLastRow();
      if (last > 1) sheet.deleteRows(2, last - 1);
      d.jobs.forEach(j => sheet.appendRow(toRow(j)));
    }
    return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({ok:false,error:err.toString()})).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON);
}`;

// ─── INTERVIEW QUESTION BANK ─────────────────────────────────────────────────

const QUESTION_BANK: Array<{ category: string; triggers: string[]; questions: string[] }> = [
  {
    category: "ISO 27001 / ISO 27002",
    triggers: ["iso 27001", "iso27001", "27001", "isms", "iso 27002", "27002", "information security management"],
    questions: [
      "Explain the difference between ISO 27001 and ISO 27002. What is the role of each in an audit?",
      "What is a Statement of Applicability (SoA) and how do you evaluate it as an auditor?",
      "How do you perform a gap assessment against ISO 27001? Walk me through the process.",
      "Among the 14 ISO 27002 domains, which ones most frequently have critical findings, and why?",
      "Explain the difference between Stage 1 and Stage 2 audits in the ISO 27001 certification process.",
      "How do you verify that the controls documented in the SoA are actually implemented?",
    ],
  },
  {
    category: "NIST CSF",
    triggers: ["nist", "nist csf", "cybersecurity framework", "identify protect detect respond recover"],
    questions: [
      "Explain the 5 NIST CSF functions (Identify, Protect, Detect, Respond, Recover) with example controls for each.",
      "How do you use NIST CSF maturity tiers to assess an organization's security posture?",
      "What is the difference between NIST CSF and NIST SP 800-53? When do you use each?",
      "How do you create a Current Profile vs. Target Profile for a client using NIST CSF?",
      "If an organization is new to Tier 1, what is your first recommended priority?",
    ],
  },
  {
    category: "SOC 2",
    triggers: ["soc 2", "soc2", "trust service", "aicpa", "type 1", "type 2", "availability criteria", "confidentiality"],
    questions: [
      "Explain the difference between SOC 2 Type 1 and Type 2. When should a client choose which?",
      "Name the 5 Trust Service Criteria (TSC) and explain the Availability criteria in depth.",
      "How do you test control effectiveness in a SOC 2 engagement?",
      "What are the common findings that typically appear in SOC 2 engagements?",
      "How do you evaluate the adequacy of complementary user entity controls (CUECs)?",
    ],
  },
  {
    category: "Risk Assessment & Management",
    triggers: ["risk", "risk assessment", "risk management", "risk register", "likelihood", "impact", "risk appetite", "residual risk", "inherent risk", "enterprise risk"],
    questions: [
      "Explain a risk assessment methodology you have used. What is the difference between qualitative and quantitative?",
      "What is the difference between inherent risk and residual risk? How do you calculate them?",
      "How do you determine an organization's risk appetite and risk tolerance?",
      "Walk me through how you would build a risk register from scratch for a technology company.",
      "What do you do if a risk owner refuses to implement a control you recommended?",
      "Explain the 4 risk treatment strategies (reduce, remove, transfer, accept) and when each is appropriate.",
    ],
  },
  {
    category: "Audit Process & Evidence",
    triggers: ["audit", "internal audit", "external audit", "working paper", "evidence", "sampling", "test of control", "substantive", "audit plan", "audit program", "audit finding", "audit report"],
    questions: [
      "Explain the audit stages from planning to reporting. What are the deliverables at each stage?",
      "What is the difference between test of controls and substantive testing? When do you use each?",
      "How do you determine sample size in an audit? Name the sampling methods you know.",
      "Explain the SACS criteria (Sufficient, Appropriate, Competent, Corroborative) for audit evidence.",
      "How do you document a good audit finding? What are the required components of a finding?",
      "What is an audit opinion? When do you issue a qualified vs. adverse opinion?",
    ],
  },
  {
    category: "IT General Controls (ITGC)",
    triggers: ["itgc", "it general control", "change management", "access management", "operations", "incident management", "backup", "disaster recovery", "bcp", "drp"],
    questions: [
      "What are the 4 main IT General Controls domains and the key controls in each?",
      "How do you audit a change management process? What do you verify?",
      "Explain how to test user access management effectiveness end-to-end.",
      "What do you check when auditing backup and recovery controls?",
      "How do you evaluate the adequacy of an organization's BCP/DRP?",
    ],
  },
  {
    category: "Access Control & Identity Management",
    triggers: ["access control", "iam", "identity", "privileged access", "privilege", "segregation of duties", "sod", "active directory", "single sign", "sso", "mfa", "multi-factor"],
    questions: [
      "Explain the Segregation of Duties (SoD) concept and how to detect SoD conflicts in an ERP system.",
      "How do you test the implementation of the Principle of Least Privilege?",
      "What do you verify when auditing privileged access management (PAM)?",
      "Explain the user access review process — what do you look for as an auditor?",
      "How do you audit the offboarding process to ensure access is revoked in a timely manner?",
    ],
  },
  {
    category: "Cybersecurity Technical",
    triggers: ["cybersecurity", "cyber security", "information security", "vulnerability", "penetration test", "pentest", "vapt", "siem", "log management", "monitoring", "incident response", "patch management", "encryption", "firewall", "network security"],
    questions: [
      "With your cybersecurity background, how do you audit a vulnerability management process?",
      "How do you audit an incident response plan? What do you test and verify?",
      "Explain how to evaluate the effectiveness of an organization's SIEM and logging controls.",
      "What do you examine when auditing patch management — including critical systems?",
      "How do you assess the adequacy of network security controls (firewall, segmentation, etc.)?",
      "Tell me about your cybersecurity experience and how those skills make you a better auditor.",
    ],
  },
  {
    category: "GRC & Compliance",
    triggers: ["grc", "governance", "compliance", "regulatory", "regulation", "policy", "procedure", "framework", "risk governance", "internal control"],
    questions: [
      "What is GRC and how do the three elements relate to each other in an organization?",
      "How do you help an organization build a compliance program from scratch?",
      "Describe your experience managing multiple regulatory requirements simultaneously.",
      "How do you create a policy that is effective, implementable, and easy to audit?",
      "What do you do when there is a conflict between business needs and compliance requirements?",
    ],
  },
  {
    category: "Data Privacy & PDPA / GDPR",
    triggers: ["privacy", "data protection", "pdpa", "gdpr", "personal data", "data breach", "privacy impact", "pia", "dpia", "consent"],
    questions: [
      "Explain the fundamental principles of data protection and their relevance in IT audit.",
      "How do you conduct a Privacy Impact Assessment (PIA) or DPIA?",
      "What do you examine when auditing data retention and disposal policies?",
      "How do you evaluate an organization's readiness to respond to a data breach?",
      "What is the difference between a controller and processor in the context of GDPR/PDPA? Implications for audit?",
    ],
  },
  {
    category: "Fintech / Banking / OJK",
    triggers: ["fintech", "bank", "banking", "financial", "payment", "ojk", "lending", "insurance", "financial services", "pci dss", "pojk"],
    questions: [
      "What OJK regulations are most relevant for IT risk management in Indonesia's financial sector?",
      "How does POJK regulate IT audit in financial institutions? Which POJK regulations do you know?",
      "Explain how to audit the KYC (Know Your Customer) process from an IT audit perspective.",
      "What do you examine when conducting an IT audit for a payment gateway or e-money provider?",
      "How do you audit third-party/vendor risk management in the banking sector?",
    ],
  },
  {
    category: "Behavioral & Soft Skills",
    triggers: [],
    questions: [
      "Describe a situation where you had to present sensitive findings to senior management. What was the outcome?",
      "How do you explain complex technical findings to non-technical stakeholders?",
      "Describe a situation when you disagreed with a lead auditor's decision. How did you handle it?",
      "What do you do when an auditee is uncooperative in providing the requested evidence?",
      "How do you prioritize your work when facing multiple simultaneous deadlines?",
      "Why did you decide to transition from cybersecurity to IT audit? What draws you to auditing?",
    ],
  },
  {
    category: "General IT Auditor Questions",
    triggers: ["auditor", "it auditor", "internal auditor", "audit manager", "senior auditor", "associate", "analyst", "grc analyst"],
    questions: [
      "What is the difference between internal audit and external audit? Advantages and disadvantages of each?",
      "How do you stay up-to-date with developments in audit regulations and frameworks?",
      "What certifications do you hold or are currently pursuing? (CISA, CISM, CIA, ISO LA, etc.)",
      "Describe the most challenging audit you have ever conducted.",
      "Where do you see yourself in 3–5 years as an auditor?",
    ],
  },
];

function generateQuestions(requirements: string, role: string): QuestionGroup[] {
  const text = (requirements + " " + role).toLowerCase();
  const result: QuestionGroup[] = [];

  for (const entry of QUESTION_BANK) {
    if (entry.triggers.length === 0) continue;
    if (entry.triggers.some((t) => text.includes(t))) {
      result.push({ category: entry.category, questions: entry.questions });
    }
  }

  const behavioral = QUESTION_BANK.find((e) => e.triggers.length === 0);
  if (behavioral) result.push({ category: behavioral.category, questions: behavioral.questions });

  if (result.length === 1) {
    const auditProcess = QUESTION_BANK.find((e) => e.category === "Audit Process & Evidence");
    const generic = QUESTION_BANK.find((e) => e.category === "General IT Auditor Questions");
    if (auditProcess) result.unshift({ category: auditProcess.category, questions: auditProcess.questions });
    if (generic) result.unshift({ category: generic.category, questions: generic.questions });
  }

  return result;
}

// ─── KEYWORD MATCHING ────────────────────────────────────────────────────────

function extractKeywords(text: string): string[] {
  const stopWords = new Set([
    "and", "or", "the", "a", "an", "in", "on", "at", "to", "for", "of", "with",
    "is", "are", "be", "have", "has", "will", "can", "must", "should", "may",
    "yang", "dan", "atau", "di", "ke", "dari", "dengan", "untuk", "adalah",
    "akan", "dapat", "harus", "bisa", "serta", "dalam", "pada", "ini", "itu",
    "as", "by", "from", "this", "that", "we", "you", "our", "your", "they",
  ]);
  return [...new Set(
    text.toLowerCase().replace(/[^a-z0-9\s\-\/]/g, " ").split(/\s+/)
      .filter((w) => w.length > 3 && !stopWords.has(w))
  )];
}

function matchKeywords(cv: string, requirements: string) {
  const reqKeywords = extractKeywords(requirements);
  const cvLower = cv.toLowerCase();
  const found = reqKeywords.filter((kw) => cvLower.includes(kw));
  const missing = reqKeywords.filter((kw) => !cvLower.includes(kw));
  return { found, missing, total: reqKeywords.length };
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function BibleVerse() {
  const [idx, setIdx] = useState(0);
  useEffect(() => { setIdx(Math.floor(Math.random() * VERSES.length)); }, []);
  const verse = VERSES[idx];
  return (
    <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-600 to-blue-600 p-6 text-white shadow-md">
      <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200">✝ Daily Reminder</p>
      <p className="mt-3 text-base leading-7 italic">"{verse.text}"</p>
      <p className="mt-3 text-sm font-bold text-indigo-200">— {verse.ref}</p>
      <button
        onClick={() => setIdx((i) => (i + 1) % VERSES.length)}
        className="mt-4 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold hover:bg-white/25 transition"
      >
        Next verse →
      </button>
    </div>
  );
}

// ─── MAIN PAGE ───────────────────────────────────────────────────────────────

export default function JobTracker() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [cv, setCv] = useState("");
  const [cvSaved, setCvSaved] = useState(false);
  const [showCvPanel, setShowCvPanel] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_JOB);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<Status | "all">("all");
  const [matchResult, setMatchResult] = useState<{ jobId: string; found: string[]; missing: string[]; total: number } | null>(null);
  const [questionResult, setQuestionResult] = useState<{ jobId: string; groups: QuestionGroup[] } | null>(null);
  const [practicedQuestions, setPracticedQuestions] = useState<string[]>([]);

  // Sheets integration state
  const [sheetsUrl, setSheetsUrl] = useState("");
  const [sheetsUrlInput, setSheetsUrlInput] = useState("");
  const [showSheetsSetup, setShowSheetsSetup] = useState(false);
  const [showScriptCode, setShowScriptCode] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "ok" | "error">("idle");
  const [codeCopied, setCodeCopied] = useState(false);
  const [urlError, setUrlError] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("polaris-jobs");
      if (stored) setJobs(JSON.parse(stored));
      const storedCv = localStorage.getItem("polaris-cv");
      if (storedCv) setCv(storedCv);
      const storedPracticed = localStorage.getItem("polaris-practiced");
      if (storedPracticed) setPracticedQuestions(JSON.parse(storedPracticed));
      const storedSheets = localStorage.getItem("polaris-sheets-url");
      if (storedSheets) { setSheetsUrl(storedSheets); setSheetsUrlInput(storedSheets); }
    } catch { /* ignore */ }
  }, []);

  function saveJobs(updated: Job[]) {
    setJobs(updated);
    localStorage.setItem("polaris-jobs", JSON.stringify(updated));
  }

  function saveCv() {
    localStorage.setItem("polaris-cv", cv);
    setCvSaved(true);
    setTimeout(() => setCvSaved(false), 2000);
  }

  async function saveSheetsUrl() {
    const url = sheetsUrlInput.trim();
    setUrlError("");

    if (url.includes("docs.google.com/spreadsheets")) {
      setUrlError("This is a spreadsheet URL, not an Apps Script URL. The required URL starts with https://script.google.com/macros/s/... — follow the setup steps below.");
      return;
    }
    if (url && !url.includes("script.google.com/macros/s/")) {
      setUrlError("Unrecognized URL. Make sure you copy the URL from the Deploy page in Apps Script, not from the spreadsheet.");
      return;
    }

    localStorage.setItem("polaris-sheets-url", url);
    setSheetsUrl(url);
    setShowSheetsSetup(false);

    // auto push template + existing data right after connecting
    if (url) {
      setSyncStatus("syncing");
      try {
        const currentJobs: Job[] = (() => {
          try { return JSON.parse(localStorage.getItem("polaris-jobs") || "[]"); } catch { return []; }
        })();
        await fetch(url, {
          method: "POST",
          body: JSON.stringify({ action: "sync_all", jobs: currentJobs }),
          headers: { "Content-Type": "text/plain" },
        });
        setSyncStatus("ok");
        setTimeout(() => setSyncStatus("idle"), 3000);
      } catch {
        setSyncStatus("error");
        setTimeout(() => setSyncStatus("idle"), 5000);
      }
    }
  }

  function disconnectSheets() {
    localStorage.removeItem("polaris-sheets-url");
    setSheetsUrl("");
    setSheetsUrlInput("");
  }

  async function syncToSheets(payload: object) {
    if (!sheetsUrl) return;
    setSyncStatus("syncing");
    try {
      await fetch(sheetsUrl, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "text/plain" },
      });
      setSyncStatus("ok");
      setTimeout(() => setSyncStatus("idle"), 3000);
    } catch {
      setSyncStatus("error");
      setTimeout(() => setSyncStatus("idle"), 5000);
    }
  }

  function addJob() {
    if (!form.company || !form.role) return;
    const newJob: Job = {
      ...form,
      id: crypto.randomUUID(),
      dateAdded: new Date().toISOString().split("T")[0],
    };
    const updated = [newJob, ...jobs];
    saveJobs(updated);
    syncToSheets({ action: "add", job: newJob });
    setForm(EMPTY_JOB);
    setShowForm(false);
  }

  function updateStatus(id: string, status: Status) {
    const updated = jobs.map((j) => (j.id === id ? { ...j, status } : j));
    saveJobs(updated);
    const job = updated.find((j) => j.id === id);
    if (job) syncToSheets({ action: "update", job });
  }

  function deleteJob(id: string) {
    saveJobs(jobs.filter((j) => j.id !== id));
    syncToSheets({ action: "delete", id });
    if (expanded === id) setExpanded(null);
    if (matchResult?.jobId === id) setMatchResult(null);
    if (questionResult?.jobId === id) setQuestionResult(null);
  }

  function updateJobField(id: string, field: keyof Job, value: string) {
    const updated = jobs.map((j) => (j.id === id ? { ...j, [field]: value } : j));
    saveJobs(updated);
  }

  function syncAll() {
    syncToSheets({ action: "sync_all", jobs });
  }

  function runMatch(job: Job) {
    if (!cv.trim()) { alert("Your CV is not filled in yet. Open the CV panel and paste your CV first."); return; }
    if (!job.requirements.trim()) { alert("Requirements for this job have not been filled in yet."); return; }
    const result = matchKeywords(cv, job.requirements);
    setMatchResult({ jobId: job.id, ...result });
    setExpanded(job.id);
  }

  function runQuestions(job: Job) {
    if (questionResult?.jobId === job.id) { setQuestionResult(null); return; }
    const groups = generateQuestions(job.requirements, job.role);
    setQuestionResult({ jobId: job.id, groups });
    setExpanded(job.id);
  }

  function togglePracticed(q: string) {
    const updated = practicedQuestions.includes(q)
      ? practicedQuestions.filter((p) => p !== q)
      : [...practicedQuestions, q];
    setPracticedQuestions(updated);
    localStorage.setItem("polaris-practiced", JSON.stringify(updated));
  }

  function copyScript() {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  }

  const filtered = useMemo(() =>
    filterStatus === "all" ? jobs : jobs.filter((j) => j.status === filterStatus),
    [jobs, filterStatus]
  );

  const stats = useMemo(() => ({
    total: jobs.length,
    applied: jobs.filter((j) => j.status === "applied").length,
    interview: jobs.filter((j) => j.status === "interview").length,
    offer: jobs.filter((j) => j.status === "offer").length,
    wishlist: jobs.filter((j) => j.status === "wishlist").length,
  }), [jobs]);

  return (
    <KnowledgeShell
      title="Job Tracker"
      subtitle="Track all your job applications — from wishlist to offer, with CV keyword matching and interview prep questions."
      titleClassName="text-4xl"
    >
      <BibleVerse />

      {/* ── Stats ── */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "Total", value: stats.total, color: "text-slate-700" },
          { label: "Wishlist", value: stats.wishlist, color: "text-slate-500" },
          { label: "Applied", value: stats.applied, color: "text-blue-600" },
          { label: "Interview", value: stats.interview, color: "text-amber-600" },
          { label: "Offer", value: stats.offer, color: "text-green-600" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-blue-200 bg-white p-4 text-center shadow-sm">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ── Google Sheets Sync ── */}
      <div className="mt-6 rounded-2xl border border-emerald-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="text-lg">📊</span>
            <div>
              <p className="font-semibold text-slate-800">Google Sheets Sync</p>
              <p className="text-xs text-slate-400">
                {sheetsUrl
                  ? "Every job you add/update/delete syncs automatically to your spreadsheet"
                  : "Connect to a spreadsheet to also save your data in Google Sheets"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {sheetsUrl && (
              <>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  syncStatus === "syncing" ? "bg-blue-100 text-blue-700 animate-pulse" :
                  syncStatus === "ok"      ? "bg-green-100 text-green-700" :
                  syncStatus === "error"   ? "bg-red-100 text-red-600" :
                  "bg-emerald-100 text-emerald-700"
                }`}>
                  {syncStatus === "syncing" ? "⏳ Syncing..." :
                   syncStatus === "ok"      ? "✓ Synced" :
                   syncStatus === "error"   ? "✗ Error" :
                   "🟢 Connected"}
                </span>
                <button
                  onClick={syncAll}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition"
                >
                  Sync All
                </button>
              </>
            )}
            <button
              onClick={() => setShowSheetsSetup((p) => !p)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition"
            >
              {sheetsUrl ? "Settings" : "Setup"} {showSheetsSetup ? "▲" : "▼"}
            </button>
          </div>
        </div>

        {showSheetsSetup && (
          <div className="border-t border-slate-100 p-5 space-y-4 bg-slate-50">
            {/* URL input */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Apps Script Web App URL</label>
              <div className="flex gap-2">
                <input
                  value={sheetsUrlInput}
                  onChange={(e) => setSheetsUrlInput(e.target.value)}
                  placeholder="https://script.google.com/macros/s/..."
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-emerald-400 focus:outline-none font-mono"
                />
                <button
                  onClick={saveSheetsUrl}
                  disabled={!sheetsUrlInput.trim()}
                  className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-40 transition"
                >
                  Connect
                </button>
                {sheetsUrl && (
                  <button
                    onClick={disconnectSheets}
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100 transition"
                  >
                    Disconnect
                  </button>
                )}
              </div>
              {urlError && (
                <div className="mt-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                  <p className="text-xs font-semibold text-red-700 mb-0.5">⚠ Invalid URL</p>
                  <p className="text-xs text-red-700">{urlError}</p>
                </div>
              )}
            </div>

            {/* Setup guide */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <button
                onClick={() => setShowScriptCode((p) => !p)}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition"
              >
                <p className="text-sm font-semibold text-slate-700">📋 Setup guide (one-time)</p>
                <span className="text-slate-400 text-xs">{showScriptCode ? "▲ Close" : "▼ View steps"}</span>
              </button>
              {showScriptCode && (
                <div className="border-t border-slate-100 p-4 space-y-3">
                  <ol className="space-y-2 text-sm text-slate-600">
                    <li className="flex gap-2">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">1</span>
                      <span>Open <a href="https://docs.google.com/spreadsheets/d/1vwJq-WBnVFcwPv8shRcHLoVcX7s2d05suKqfCTOpUMc/edit" target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline font-semibold">your spreadsheet ↗</a> → click the <strong>Extensions → Apps Script</strong> menu</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">2</span>
                      <span>Delete all existing code, then paste the code below</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">3</span>
                      <span>Click the <strong>Save</strong> button (floppy disk icon or Ctrl+S)</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">4</span>
                      <span>Click <strong>Deploy → New deployment</strong> → select type <strong>Web app</strong> → Execute as: <strong>Me</strong> → Who has access: <strong>Anyone</strong> → click <strong>Deploy</strong></span>
                    </li>
                    <li className="flex gap-2">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">5</span>
                      <span>Copy the URL that appears (starting with <code className="bg-slate-100 px-1 rounded text-xs">https://script.google.com/macros/s/...</code>), paste it in the field above → click <strong>Connect</strong></span>
                    </li>
                  </ol>

                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-slate-500">Apps Script Code</p>
                      <button
                        onClick={copyScript}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${codeCopied ? "bg-green-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                      >
                        {codeCopied ? "✓ Copied!" : "Copy code"}
                      </button>
                    </div>
                    <pre className="rounded-xl bg-slate-900 text-green-300 p-4 text-[11px] leading-5 overflow-x-auto font-mono whitespace-pre">
                      {APPS_SCRIPT_CODE}
                    </pre>
                  </div>

                  <div className="rounded-lg bg-amber-50 border border-amber-100 p-3">
                    <p className="text-xs text-amber-800">
                      <strong>Note:</strong> When deploying, Google will ask for permission to access the spreadsheet — click Allow. Data is only sent to your own spreadsheet. After connecting, every job add/update/delete will automatically sync to a new sheet named "Jobs".
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── CV Panel ── */}
      <div className="mt-4 rounded-2xl border border-blue-200 bg-white shadow-sm overflow-hidden">
        <button
          onClick={() => setShowCvPanel((p) => !p)}
          className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <span className="text-lg">📄</span>
            <div>
              <p className="font-semibold text-slate-800">Your CV</p>
              <p className="text-xs text-slate-400">
                {cv.trim() ? `${cv.trim().split(/\s+/).length} words saved — ready for keyword matching` : "No CV yet — paste here to unlock keyword matching"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {cv.trim() && <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">✓ Saved</span>}
            <span className="text-slate-400">{showCvPanel ? "▲" : "▼"}</span>
          </div>
        </button>
        {showCvPanel && (
          <div className="border-t border-slate-100 p-5">
            <p className="text-xs text-slate-500 mb-3">Paste your CV content (copy from Word/PDF). Used to check keyword match against job requirements.</p>
            <textarea
              value={cv}
              onChange={(e) => setCv(e.target.value)}
              placeholder="Paste your CV here..."
              rows={10}
              className="w-full rounded-xl border border-slate-200 p-4 text-sm text-slate-700 placeholder:text-slate-300 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-200 resize-y font-mono leading-6"
            />
            <div className="mt-3 flex items-center gap-3">
              <button
                onClick={saveCv}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-all ${cvSaved ? "bg-green-500 text-white" : "bg-indigo-600 text-white hover:bg-indigo-700"}`}
              >
                {cvSaved ? "✓ Saved!" : "Save CV"}
              </button>
              {cv.trim() && <p className="text-xs text-slate-400">{cv.trim().split(/\s+/).length} words</p>}
            </div>
          </div>
        )}
      </div>

      {/* ── Actions & Filter ── */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["all", "wishlist", "applied", "interview", "offer", "rejected"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-all ${
                filterStatus === s ? "bg-indigo-600 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              }`}
            >
              {s === "all" ? `All (${jobs.length})` : `${STATUS_CONFIG[s].label} (${jobs.filter(j => j.status === s).length})`}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowForm((p) => !p)}
          className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
        >
          {showForm ? "✕ Cancel" : "+ Add Job"}
        </button>
      </div>

      {/* ── Add Job Form ── */}
      {showForm && (
        <div className="mt-4 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 shadow-sm">
          <p className="font-semibold text-indigo-800 mb-4">📌 Add New Application</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Company *</label>
              <input value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                placeholder="Company name" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Position *</label>
              <input value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                placeholder="IT Auditor, GRC Analyst, ..." className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Job Link</label>
              <input value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
                placeholder="https://linkedin.com/jobs/..." className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Location</label>
              <input value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="Jakarta / Remote / Hybrid" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as Status }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none">
                {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Salary Estimate</label>
              <input value={form.salary} onChange={(e) => setForm((f) => ({ ...f, salary: e.target.value }))}
                placeholder="Rp 8–12 million / month" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
            </div>
          </div>
          <div className="mt-3">
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Requirements / Job Description
              <span className="ml-1 text-indigo-500">(paste from job posting — for keyword matching & generating questions)</span>
            </label>
            <textarea value={form.requirements} onChange={(e) => setForm((f) => ({ ...f, requirements: e.target.value }))}
              placeholder="Paste requirements or job description from the posting..." rows={5}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:border-indigo-400 focus:outline-none resize-y" />
          </div>
          <div className="mt-3">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Personal Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Why you're interested, contacts there, things to prepare, etc." rows={3}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:border-indigo-400 focus:outline-none resize-y" />
          </div>
          <div className="mt-4 flex gap-3">
            <button onClick={addJob} disabled={!form.company || !form.role}
              className="rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition">
              Save Job
            </button>
            <button onClick={() => { setShowForm(false); setForm(EMPTY_JOB); }}
              className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-50 transition">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Job List ── */}
      <div className="mt-5 space-y-3">
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-blue-200 p-12 text-center">
            <p className="text-3xl mb-3">🔍</p>
            <p className="text-sm font-semibold text-slate-600">No applications here</p>
            <p className="text-xs text-slate-400 mt-1">
              {jobs.length === 0 ? "Click '+ Add Job' to start tracking." : "Try a different filter."}
            </p>
          </div>
        )}

        {filtered.map((job) => {
          const isOpen = expanded === job.id;
          const st = STATUS_CONFIG[job.status];
          const match = matchResult?.jobId === job.id ? matchResult : null;
          const questions = questionResult?.jobId === job.id ? questionResult.groups : null;
          const totalQs = questions ? questions.reduce((acc, g) => acc + g.questions.length, 0) : 0;
          const doneQs = questions ? questions.flatMap((g) => g.questions).filter((q) => practicedQuestions.includes(q)).length : 0;

          return (
            <div key={job.id} className={`rounded-2xl border bg-white shadow-sm overflow-hidden transition-all ${isOpen ? "border-indigo-300 ring-1 ring-indigo-100" : "border-blue-200"}`}>
              {/* Job Header */}
              <div className="flex items-center gap-4 p-5">
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setExpanded(isOpen ? null : job.id)}>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.bg} ${st.color}`}>{st.label}</span>
                    {job.location && <span className="text-xs text-slate-400">📍 {job.location}</span>}
                    {job.salary && <span className="text-xs text-slate-400">💰 {job.salary}</span>}
                    <span className="text-xs text-slate-300">{job.dateAdded}</span>
                  </div>
                  <p className="font-bold text-slate-800">{job.role}</p>
                  <p className="text-sm text-slate-500">{job.company}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                  {job.url && (
                    <a href={job.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
                      className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition">
                      Open Job ↗
                    </a>
                  )}
                  <button onClick={() => runMatch(job)}
                    className="rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-200 transition">
                    🔍 Check CV
                  </button>
                  <button onClick={() => runQuestions(job)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${questions ? "bg-amber-500 text-white hover:bg-amber-600" : "bg-amber-100 text-amber-700 hover:bg-amber-200"}`}>
                    💬 Prep Questions
                  </button>
                  <button onClick={() => setExpanded(isOpen ? null : job.id)} className="text-slate-400 px-1">
                    {isOpen ? "▲" : "▼"}
                  </button>
                </div>
              </div>

              {/* Expanded Detail */}
              {isOpen && (
                <div className="border-t border-slate-100 p-5 bg-slate-50 space-y-5">
                  {/* Status updater */}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Update Status</p>
                    <div className="flex flex-wrap gap-2">
                      {(Object.entries(STATUS_CONFIG) as [Status, typeof STATUS_CONFIG[Status]][]).map(([k, v]) => (
                        <button key={k} onClick={() => updateStatus(job.id, k)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${job.status === k ? `${v.bg} ${v.color}` : "border-slate-200 bg-white text-slate-500 hover:bg-slate-100"}`}>
                          {v.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* CV Match Result */}
                  {match && (
                    <div className="rounded-xl border border-indigo-200 bg-white p-4">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-bold text-slate-800">🔍 Keyword Match Results</p>
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                          match.total === 0 ? "bg-slate-100 text-slate-500" :
                          (match.found.length / match.total) >= 0.6 ? "bg-green-100 text-green-700" :
                          (match.found.length / match.total) >= 0.4 ? "bg-yellow-100 text-yellow-700" :
                          "bg-red-100 text-red-700"
                        }`}>
                          {match.total === 0 ? "N/A" : `${Math.round((match.found.length / match.total) * 100)}% match`}
                        </span>
                      </div>
                      {match.total === 0 ? (
                        <p className="text-xs text-slate-400">Requirements not filled in for this job.</p>
                      ) : (
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <p className="text-xs font-semibold text-green-600 mb-2">✅ Found in CV ({match.found.length})</p>
                            <div className="flex flex-wrap gap-1.5">
                              {match.found.length > 0
                                ? match.found.map((kw) => <span key={kw} className="rounded-full bg-green-50 border border-green-200 px-2.5 py-0.5 text-xs text-green-700">{kw}</span>)
                                : <span className="text-xs text-slate-400">No matching keywords</span>}
                            </div>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-red-600 mb-2">❌ Missing from CV ({match.missing.length})</p>
                            <div className="flex flex-wrap gap-1.5">
                              {match.missing.length > 0
                                ? match.missing.map((kw) => <span key={kw} className="rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-xs text-red-700">{kw}</span>)
                                : <span className="text-xs text-green-600 font-semibold">All keywords found ✓</span>}
                            </div>
                          </div>
                        </div>
                      )}
                      {match.missing.length > 0 && (
                        <div className="mt-3 rounded-lg bg-amber-50 border border-amber-100 p-3">
                          <p className="text-xs font-semibold text-amber-700 mb-1">💡 Tip</p>
                          <p className="text-xs text-amber-800">
                            Keywords not in your CV but found in the requirements — if you have relevant experience, try adding them to your CV. Don't add things you don't genuinely know.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Interview Questions */}
                  {questions && (
                    <div className="rounded-xl border border-amber-200 bg-white p-4">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-bold text-slate-800">💬 Likely Interview Questions</p>
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${doneQs === totalQs && totalQs > 0 ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                          {doneQs}/{totalQs} practiced
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mb-4">Generated based on this job's requirements. Check off after you've practiced answering.</p>
                      <div className="space-y-5">
                        {questions.map((group) => (
                          <div key={group.category}>
                            <p className="text-xs font-bold uppercase tracking-wider text-amber-600 mb-2 flex items-center gap-2">
                              <span className="h-px flex-1 bg-amber-100" />{group.category}<span className="h-px flex-1 bg-amber-100" />
                            </p>
                            <div className="space-y-2">
                              {group.questions.map((q) => {
                                const done = practicedQuestions.includes(q);
                                return (
                                  <label key={q} className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-all ${done ? "border-green-200 bg-green-50" : "border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-200"}`}>
                                    <input type="checkbox" checked={done} onChange={() => togglePracticed(q)}
                                      className="mt-0.5 h-4 w-4 accent-green-600 shrink-0" />
                                    <span className={`text-sm leading-6 ${done ? "text-green-700 line-through decoration-green-400" : "text-slate-700"}`}>{q}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 rounded-lg bg-indigo-50 border border-indigo-100 p-3 flex items-center justify-between gap-3">
                        <p className="text-xs text-indigo-700">Want to practice answers in more depth? Open Interview Lab for 30+ complete Q&As with model answers.</p>
                        <a href="/interview-lab" className="shrink-0 rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition">Interview Lab →</a>
                      </div>
                    </div>
                  )}

                  {/* Requirements */}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Requirements / Job Description</p>
                    <textarea value={job.requirements} onChange={(e) => updateJobField(job.id, "requirements", e.target.value)}
                      placeholder="Paste requirements from the job posting..." rows={5}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 placeholder:text-slate-300 focus:border-indigo-400 focus:outline-none resize-y" />
                    {job.requirements && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button onClick={() => runMatch(job)} className="rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition">🔍 Check CV match</button>
                        <button onClick={() => runQuestions(job)} className="rounded-full bg-amber-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-600 transition">💬 Generate interview questions</button>
                      </div>
                    )}
                  </div>

                  {/* Notes */}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Personal Notes</p>
                    <textarea value={job.notes} onChange={(e) => updateJobField(job.id, "notes", e.target.value)}
                      placeholder="Why you're interested, who to contact, what to prepare..." rows={3}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 placeholder:text-slate-300 focus:border-indigo-400 focus:outline-none resize-y" />
                  </div>

                  {/* Date Applied + Delete */}
                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">Date Applied</label>
                      <input type="date" value={job.dateApplied} onChange={(e) => updateJobField(job.id, "dateApplied", e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 focus:border-indigo-400 focus:outline-none" />
                    </div>
                    <div className="flex-1" />
                    <button onClick={() => deleteJob(job.id)}
                      className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 transition">
                      Delete Job
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Bottom encouragement ── */}
      {jobs.length > 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
          <p className="text-sm text-slate-500">
            {stats.offer > 0
              ? `🎉 You have ${stats.offer} offer${stats.offer > 1 ? "s" : ""}! Congratulations — your hard work is paying off.`
              : stats.interview > 0
              ? `💪 ${stats.interview} interview${stats.interview > 1 ? "s" : ""} — you're on the right track. Stay focused.`
              : `🌱 ${stats.applied} application${stats.applied > 1 ? "s" : ""} sent. One step at a time — His timing is perfect.`
            }
          </p>
        </div>
      )}
    </KnowledgeShell>
  );
}
