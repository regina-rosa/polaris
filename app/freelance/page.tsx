"use client";

import { useState, useEffect } from "react";
import KnowledgeShell from "@/components/KnowledgeShell";

// ─── TYPES ───────────────────────────────────────────────────────────────────

type Gig = {
  id: string;
  title: string;
  category: string;
  tags: string;
  url: string;
  basicPrice: string;
  standardPrice: string;
  premiumPrice: string;
  basicDelivery: string;
  standardDelivery: string;
  premiumDelivery: string;
  hasVideo: boolean;
  isActive: boolean;
};

type PerfEntry = {
  id: string;
  period: string;
  views: number;
  clicks: number;
  orders: number;
  revenue: number;
  rating: number;
  notes: string;
};

type Order = {
  id: string;
  gigTitle: string;
  buyer: string;
  price: number;
  deadline: string;
  status: "active" | "revision" | "delivered" | "completed" | "cancelled";
  notes: string;
  dateReceived: string;
};

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

const CHECKLIST_ITEMS: { id: string; category: string; text: string; tip: string }[] = [
  { id: "profile_photo",    category: "Profile",     text: "Professional profile photo (clear face, good lighting)", tip: "Avoid selfies or group photos. Neutral background works best." },
  { id: "profile_bio",      category: "Profile",     text: "Bio includes relevant keywords and your specialization", tip: "Mention your niche and tools. Buyers search by skill keywords." },
  { id: "profile_skills",   category: "Profile",     text: "Skills section fully filled out", tip: "Add all relevant skills — this affects Fiverr's internal search ranking." },
  { id: "profile_cert",     category: "Profile",     text: "Certifications / education listed in profile", tip: "Adds credibility, especially for tech and audit-related services." },
  { id: "response_rate",    category: "Performance", text: "Response rate above 90% (reply within 1 hour)", tip: "Fiverr demotes sellers with slow response. Enable mobile notifications." },
  { id: "on_time",          category: "Performance", text: "On-time delivery rate above 90%", tip: "Late deliveries hurt your ranking more than bad reviews." },
  { id: "order_completion", category: "Performance", text: "Order completion rate above 90%", tip: "Never cancel — ask buyers to extend deadline instead." },
  { id: "gig_3_packages",   category: "Gig SEO",     text: "Every gig has 3 pricing tiers (Basic / Standard / Premium)", tip: "3-tier gigs get more exposure in Fiverr's algorithm." },
  { id: "gig_video",        category: "Gig SEO",     text: "Gig video uploaded (boosts visibility significantly)", tip: "Gigs with video get ~40% more impressions. Even a simple screen recording works." },
  { id: "gig_description",  category: "Gig SEO",     text: "Gig description is at least 1,200 characters", tip: "Include keywords naturally. Cover: what you deliver, how, and what the buyer needs to provide." },
  { id: "gig_5_tags",       category: "Gig SEO",     text: "All 5 tags used per gig (with keyword research)", tip: "Research what buyers search for. Use Fiverr's autocomplete to find popular terms." },
  { id: "gig_faq",          category: "Gig SEO",     text: "FAQ section filled (minimum 3–5 Q&As)", tip: "Reduces back-and-forth messages and reassures hesitant buyers." },
  { id: "gig_gallery",      category: "Gig SEO",     text: "3 portfolio images/samples per gig", tip: "Showcase the actual deliverable. Show before/after if relevant." },
  { id: "gig_title",        category: "Gig SEO",     text: "Gig title starts with a verb and includes main keyword", tip: "E.g. 'I will audit your IT security documentation for ISO 27001'. Clear + keyword-rich." },
  { id: "gig_requirements", category: "Delivery",    text: "Buyer requirements form set up to collect all info upfront", tip: "Prevents unnecessary back-and-forth and sets clear expectations." },
  { id: "review_respond",   category: "Delivery",    text: "Respond to all public reviews (good and bad)", tip: "Responding to reviews shows professionalism to future buyers." },
  { id: "portfolio_sample", category: "Delivery",    text: "Portfolio / work samples section populated", tip: "Buyers want proof before ordering. Upload your best real work." },
];

const GIG_CHECKLIST: { id: string; text: string }[] = [
  { id: "has_video",     text: "Gig video uploaded" },
  { id: "has_5_tags",    text: "All 5 tags filled" },
  { id: "has_faq",       text: "FAQ section has ≥ 3 entries" },
  { id: "has_3_images",  text: "3 portfolio images uploaded" },
  { id: "long_desc",     text: "Description ≥ 1,200 characters" },
  { id: "three_tiers",   text: "3 pricing tiers configured" },
  { id: "requirements",  text: "Buyer requirements form filled" },
  { id: "keyword_title", text: "Title contains main keyword" },
];

const ORDER_STATUS_CONFIG = {
  active:    { label: "Active",    color: "text-blue-700",   bg: "bg-blue-100 border-blue-200" },
  revision:  { label: "Revision",  color: "text-amber-700",  bg: "bg-amber-100 border-amber-200" },
  delivered: { label: "Delivered", color: "text-indigo-700", bg: "bg-indigo-100 border-indigo-200" },
  completed: { label: "Completed", color: "text-green-700",  bg: "bg-green-100 border-green-200" },
  cancelled: { label: "Cancelled", color: "text-red-600",    bg: "bg-red-100 border-red-200" },
};

const EMPTY_GIG: Omit<Gig, "id"> = {
  title: "", category: "", tags: "", url: "",
  basicPrice: "", standardPrice: "", premiumPrice: "",
  basicDelivery: "1", standardDelivery: "3", premiumDelivery: "5",
  hasVideo: false, isActive: true,
};

const EMPTY_ORDER: Omit<Order, "id" | "dateReceived"> = {
  gigTitle: "", buyer: "", price: 0, deadline: "", status: "active", notes: "",
};

const TABS = ["📊 Performance", "🎯 Gig Optimizer", "📦 Orders", "✅ Checklist"] as const;
type Tab = typeof TABS[number];

// ─── PAGE ────────────────────────────────────────────────────────────────────

export default function FiverrPage() {
  const [tab, setTab] = useState<Tab>("📊 Performance");

  const [perfEntries, setPerfEntries] = useState<PerfEntry[]>([]);
  const [showPerfForm, setShowPerfForm] = useState(false);
  const [perfForm, setPerfForm] = useState<Omit<PerfEntry, "id">>({ period: "", views: 0, clicks: 0, orders: 0, revenue: 0, rating: 0, notes: "" });

  const [gigs, setGigs] = useState<Gig[]>([]);
  const [showGigForm, setShowGigForm] = useState(false);
  const [gigForm, setGigForm] = useState(EMPTY_GIG);
  const [gigChecks, setGigChecks] = useState<Record<string, string[]>>({});
  const [expandedGig, setExpandedGig] = useState<string | null>(null);

  const [orders, setOrders] = useState<Order[]>([]);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderForm, setOrderForm] = useState(EMPTY_ORDER);
  const [orderFilter, setOrderFilter] = useState<Order["status"] | "all">("all");

  const [checkedItems, setCheckedItems] = useState<string[]>([]);

  useEffect(() => {
    try {
      const p = localStorage.getItem("fiverr-perf");    if (p) setPerfEntries(JSON.parse(p));
      const g = localStorage.getItem("fiverr-gigs");    if (g) setGigs(JSON.parse(g));
      const gc = localStorage.getItem("fiverr-gchecks"); if (gc) setGigChecks(JSON.parse(gc));
      const o = localStorage.getItem("fiverr-orders");  if (o) setOrders(JSON.parse(o));
      const c = localStorage.getItem("fiverr-check");   if (c) setCheckedItems(JSON.parse(c));
    } catch { /* ignore */ }
  }, []);

  function savePerf(d: PerfEntry[])              { setPerfEntries(d); localStorage.setItem("fiverr-perf",    JSON.stringify(d)); }
  function saveGigs(d: Gig[])                    { setGigs(d);        localStorage.setItem("fiverr-gigs",    JSON.stringify(d)); }
  function saveGigChecks(d: Record<string, string[]>) { setGigChecks(d); localStorage.setItem("fiverr-gchecks", JSON.stringify(d)); }
  function saveOrders(d: Order[])                { setOrders(d);      localStorage.setItem("fiverr-orders",  JSON.stringify(d)); }
  function saveChecklist(d: string[])            { setCheckedItems(d); localStorage.setItem("fiverr-check",  JSON.stringify(d)); }

  // Performance
  function addPerf() {
    if (!perfForm.period) return;
    savePerf([{ ...perfForm, id: crypto.randomUUID() }, ...perfEntries]);
    setPerfForm({ period: "", views: 0, clicks: 0, orders: 0, revenue: 0, rating: 0, notes: "" });
    setShowPerfForm(false);
  }

  // Gigs
  function addGig() {
    if (!gigForm.title) return;
    saveGigs([{ ...gigForm, id: crypto.randomUUID() }, ...gigs]);
    setGigForm(EMPTY_GIG);
    setShowGigForm(false);
  }
  function deleteGig(id: string) {
    saveGigs(gigs.filter((g) => g.id !== id));
    const u = { ...gigChecks }; delete u[id]; saveGigChecks(u);
    if (expandedGig === id) setExpandedGig(null);
  }
  function toggleGigCheck(gigId: string, checkId: string) {
    const cur = gigChecks[gigId] || [];
    saveGigChecks({ ...gigChecks, [gigId]: cur.includes(checkId) ? cur.filter((c) => c !== checkId) : [...cur, checkId] });
  }
  function gigScore(gigId: string) {
    return Math.round(((gigChecks[gigId] || []).length / GIG_CHECKLIST.length) * 100);
  }

  // Orders
  function addOrder() {
    if (!orderForm.gigTitle || !orderForm.buyer) return;
    saveOrders([{ ...orderForm, id: crypto.randomUUID(), dateReceived: new Date().toISOString().split("T")[0] }, ...orders]);
    setOrderForm(EMPTY_ORDER);
    setShowOrderForm(false);
  }
  function updateOrderStatus(id: string, status: Order["status"]) {
    saveOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)));
  }

  // Checklist
  function toggleCheck(id: string) {
    const u = checkedItems.includes(id) ? checkedItems.filter((c) => c !== id) : [...checkedItems, id];
    saveChecklist(u);
  }

  const completedRevenue = orders.filter((o) => o.status === "completed").reduce((s, o) => s + o.price, 0);
  const checklistPct = Math.round((checkedItems.length / CHECKLIST_ITEMS.length) * 100);
  const filteredOrders = orderFilter === "all" ? orders : orders.filter((o) => o.status === orderFilter);
  const byCategory = CHECKLIST_ITEMS.reduce((acc, item) => {
    (acc[item.category] ||= []).push(item); return acc;
  }, {} as Record<string, typeof CHECKLIST_ITEMS>);

  return (
    <KnowledgeShell
      title="Fiverr Dashboard"
      subtitle="Track performance, optimize your gigs, manage orders, and level up your Fiverr account."
      titleClassName="text-4xl"
    >
      {/* ── Quick Stats ── */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Active Orders",  value: orders.filter((o) => o.status === "active" || o.status === "revision").length, color: "text-blue-600",   sub: "in progress" },
          { label: "Total Earned",   value: `$${completedRevenue}`,                                                         color: "text-green-600",  sub: "completed" },
          { label: "Active Gigs",    value: gigs.filter((g) => g.isActive).length,                                          color: "text-indigo-600", sub: "listed" },
          { label: "Profile Health", value: `${checklistPct}%`, color: checklistPct >= 80 ? "text-green-600" : checklistPct >= 50 ? "text-amber-600" : "text-red-500", sub: "checklist done" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-blue-200 bg-white p-4 text-center shadow-sm">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs font-semibold text-slate-600 mt-0.5">{s.label}</p>
            <p className="text-[10px] text-slate-400">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Fiverr link ── */}
      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3">
        <span className="text-lg">🎨</span>
        <p className="text-sm text-emerald-800 flex-1">Your Fiverr seller account — jennathasia</p>
        <a href="https://www.fiverr.com/users/jennathasia/seller_dashboard" target="_blank" rel="noopener noreferrer"
          className="rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition">
          Open Dashboard ↗
        </a>
      </div>

      {/* ── Tabs ── */}
      <div className="mt-6 flex gap-2 flex-wrap">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${tab === t ? "bg-indigo-600 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"}`}>
            {t}
          </button>
        ))}
      </div>

      {/* ══ PERFORMANCE ══ */}
      {tab === "📊 Performance" && (
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-600">Log your Fiverr stats each week or month to track growth.</p>
            <button onClick={() => setShowPerfForm((p) => !p)} className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition">
              {showPerfForm ? "✕ Cancel" : "+ Log Period"}
            </button>
          </div>

          {showPerfForm && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 space-y-3">
              <p className="font-semibold text-indigo-800">📊 New Performance Entry</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Period *</label>
                  <input value={perfForm.period} onChange={(e) => setPerfForm((f) => ({ ...f, period: e.target.value }))}
                    placeholder="e.g. July 2026 / Week 1 July" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Rating (out of 5)</label>
                  <input type="number" step="0.1" min="0" max="5" value={perfForm.rating || ""} onChange={(e) => setPerfForm((f) => ({ ...f, rating: parseFloat(e.target.value) || 0 }))}
                    placeholder="4.8" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
                </div>
                {[
                  { key: "views",   label: "Impressions / Views" },
                  { key: "clicks",  label: "Clicks" },
                  { key: "orders",  label: "Orders Received" },
                  { key: "revenue", label: "Revenue (USD)" },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">{label}</label>
                    <input type="number" min="0" value={(perfForm as Record<string, number>)[key] || ""}
                      onChange={(e) => setPerfForm((f) => ({ ...f, [key]: parseFloat(e.target.value) || 0 }))}
                      placeholder="0" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Notes / What to improve</label>
                <textarea value={perfForm.notes} onChange={(e) => setPerfForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="What worked, what didn't, experiments to try..." rows={2}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:border-indigo-400 focus:outline-none resize-none" />
              </div>
              <button onClick={addPerf} disabled={!perfForm.period} className="rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 transition">
                Save Entry
              </button>
            </div>
          )}

          {perfEntries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-blue-200 p-10 text-center">
              <p className="text-2xl mb-2">📈</p>
              <p className="text-sm font-semibold text-slate-600">No performance data yet</p>
              <p className="text-xs text-slate-400 mt-1">Log your first period to start tracking growth.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-blue-200 bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    {["Period", "Views", "Clicks", "CTR", "Orders", "Conv.", "Revenue", "Rating", ""].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {perfEntries.map((e) => {
                    const ctr  = e.views  > 0 ? ((e.clicks / e.views)  * 100).toFixed(1) : "—";
                    const conv = e.clicks > 0 ? ((e.orders / e.clicks) * 100).toFixed(1) : "—";
                    return (
                      <tr key={e.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                        <td className="px-4 py-3 font-semibold text-slate-800">{e.period}</td>
                        <td className="px-4 py-3 text-slate-600">{e.views.toLocaleString()}</td>
                        <td className="px-4 py-3 text-slate-600">{e.clicks.toLocaleString()}</td>
                        <td className="px-4 py-3 text-slate-500">{ctr}{ctr !== "—" ? "%" : ""}</td>
                        <td className="px-4 py-3 text-slate-600">{e.orders}</td>
                        <td className="px-4 py-3 text-slate-500">{conv}{conv !== "—" ? "%" : ""}</td>
                        <td className="px-4 py-3 font-semibold text-green-700">${e.revenue}</td>
                        <td className="px-4 py-3">
                          <span className={`font-semibold ${e.rating >= 4.5 ? "text-green-600" : e.rating >= 4 ? "text-amber-600" : "text-red-500"}`}>
                            {e.rating > 0 ? `★ ${e.rating}` : "—"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={() => savePerf(perfEntries.filter((x) => x.id !== e.id))} className="text-xs text-slate-300 hover:text-red-400 transition">✕</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {perfEntries[0]?.notes && (
                <div className="border-t border-slate-100 px-5 py-3">
                  <p className="text-xs text-slate-500"><span className="font-semibold">Latest notes:</span> {perfEntries[0].notes}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ══ GIG OPTIMIZER ══ */}
      {tab === "🎯 Gig Optimizer" && (
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-600">Add your gigs and track their optimization score.</p>
            <button onClick={() => setShowGigForm((p) => !p)} className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition">
              {showGigForm ? "✕ Cancel" : "+ Add Gig"}
            </button>
          </div>

          {showGigForm && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 space-y-3">
              <p className="font-semibold text-indigo-800">🎯 Add Gig</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Gig Title *</label>
                  <input value={gigForm.title} onChange={(e) => setGigForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="I will audit your IT security documentation for ISO 27001" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Category</label>
                  <input value={gigForm.category} onChange={(e) => setGigForm((f) => ({ ...f, category: e.target.value }))}
                    placeholder="IT & Networking, Writing, etc." className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Tags (comma-separated, up to 5)</label>
                  <input value={gigForm.tags} onChange={(e) => setGigForm((f) => ({ ...f, tags: e.target.value }))}
                    placeholder="iso 27001, it audit, cybersecurity, grc, compliance" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Gig URL</label>
                  <input value={gigForm.url} onChange={(e) => setGigForm((f) => ({ ...f, url: e.target.value }))}
                    placeholder="https://www.fiverr.com/jennathasia/..." className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
                </div>
                <div className="flex items-center gap-5">
                  <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                    <input type="checkbox" checked={gigForm.hasVideo} onChange={(e) => setGigForm((f) => ({ ...f, hasVideo: e.target.checked }))} className="accent-indigo-600 h-4 w-4" />
                    Has gig video
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                    <input type="checkbox" checked={gigForm.isActive} onChange={(e) => setGigForm((f) => ({ ...f, isActive: e.target.checked }))} className="accent-indigo-600 h-4 w-4" />
                    Active
                  </label>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {(["basic", "standard", "premium"] as const).map((tier) => (
                  <div key={tier} className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{tier}</p>
                    <input value={(gigForm as Record<string, string>)[`${tier}Price`]}
                      onChange={(e) => setGigForm((f) => ({ ...f, [`${tier}Price`]: e.target.value }))}
                      placeholder="Price (USD)" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none" />
                    <input value={(gigForm as Record<string, string>)[`${tier}Delivery`]}
                      onChange={(e) => setGigForm((f) => ({ ...f, [`${tier}Delivery`]: e.target.value }))}
                      placeholder="Delivery (days)" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none" />
                  </div>
                ))}
              </div>

              <button onClick={addGig} disabled={!gigForm.title} className="rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 transition">
                Save Gig
              </button>
            </div>
          )}

          {gigs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-blue-200 p-10 text-center">
              <p className="text-2xl mb-2">🎯</p>
              <p className="text-sm font-semibold text-slate-600">No gigs added yet</p>
              <p className="text-xs text-slate-400 mt-1">Add your Fiverr gigs to track and optimize them.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {gigs.map((gig) => {
                const score = gigScore(gig.id);
                const isOpen = expandedGig === gig.id;
                const checks = gigChecks[gig.id] || [];
                return (
                  <div key={gig.id} className={`rounded-2xl border bg-white shadow-sm overflow-hidden ${isOpen ? "border-indigo-300 ring-1 ring-indigo-100" : "border-blue-200"}`}>
                    <div className="flex items-center gap-4 p-5 cursor-pointer" onClick={() => setExpandedGig(isOpen ? null : gig.id)}>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${gig.isActive ? "bg-green-100 border-green-200 text-green-700" : "bg-slate-100 border-slate-200 text-slate-500"}`}>
                            {gig.isActive ? "Active" : "Paused"}
                          </span>
                          {gig.category && <span className="text-xs text-slate-400">{gig.category}</span>}
                          {gig.hasVideo && <span className="text-xs text-indigo-500">🎬 Video</span>}
                        </div>
                        <p className="font-bold text-slate-800 leading-snug">{gig.title}</p>
                        {gig.tags && <p className="text-xs text-slate-400 mt-0.5">{gig.tags}</p>}
                      </div>
                      <div className="shrink-0 flex flex-col items-center gap-1">
                        <div className="relative h-12 w-12">
                          <svg viewBox="0 0 36 36" className="h-12 w-12 -rotate-90">
                            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                            <circle cx="18" cy="18" r="15.9" fill="none"
                              stroke={score >= 80 ? "#16a34a" : score >= 50 ? "#d97706" : "#dc2626"}
                              strokeWidth="3" strokeDasharray={`${score} 100`} strokeLinecap="round" />
                          </svg>
                          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-700">{score}%</span>
                        </div>
                        <p className="text-[10px] text-slate-400">optimized</p>
                      </div>
                      <span className="text-slate-400 text-sm">{isOpen ? "▲" : "▼"}</span>
                    </div>

                    {isOpen && (
                      <div className="border-t border-slate-100 p-5 bg-slate-50 space-y-4">
                        {gig.basicPrice && (
                          <div className="grid grid-cols-3 gap-3">
                            {(["basic", "standard", "premium"] as const).map((tier) => (
                              <div key={tier} className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{tier}</p>
                                <p className="text-lg font-bold text-indigo-700 mt-1">${(gig as Record<string, string>)[`${tier}Price`] || "—"}</p>
                                <p className="text-xs text-slate-400">{(gig as Record<string, string>)[`${tier}Delivery`]}d</p>
                              </div>
                            ))}
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Optimization Checklist</p>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {GIG_CHECKLIST.map((item) => {
                              const done = checks.includes(item.id);
                              return (
                                <label key={item.id} className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition-all ${done ? "border-green-200 bg-green-50" : "border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-200"}`}>
                                  <input type="checkbox" checked={done} onChange={() => toggleGigCheck(gig.id, item.id)} className="h-4 w-4 accent-green-600 shrink-0" />
                                  <span className={`text-sm ${done ? "text-green-700 line-through decoration-green-400" : "text-slate-700"}`}>{item.text}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          {gig.url && (
                            <a href={gig.url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-blue-200 bg-white px-4 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition">
                              View Gig ↗
                            </a>
                          )}
                          <div className="flex-1" />
                          <button onClick={() => deleteGig(gig.id)} className="rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition">
                            Delete Gig
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ══ ORDERS ══ */}
      {tab === "📦 Orders" && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(["all", "active", "revision", "delivered", "completed", "cancelled"] as const).map((s) => (
                <button key={s} onClick={() => setOrderFilter(s)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition-all ${orderFilter === s ? "bg-indigo-600 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"}`}>
                  {s === "all" ? `All (${orders.length})` : `${ORDER_STATUS_CONFIG[s].label} (${orders.filter((o) => o.status === s).length})`}
                </button>
              ))}
            </div>
            <button onClick={() => setShowOrderForm((p) => !p)} className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition">
              {showOrderForm ? "✕ Cancel" : "+ New Order"}
            </button>
          </div>

          {showOrderForm && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 space-y-3">
              <p className="font-semibold text-indigo-800">📦 Add Order</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Gig Title *</label>
                  <input value={orderForm.gigTitle} onChange={(e) => setOrderForm((f) => ({ ...f, gigTitle: e.target.value }))}
                    placeholder="Which gig?" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Buyer Username *</label>
                  <input value={orderForm.buyer} onChange={(e) => setOrderForm((f) => ({ ...f, buyer: e.target.value }))}
                    placeholder="Fiverr username" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Price (USD)</label>
                  <input type="number" min="0" value={orderForm.price || ""} onChange={(e) => setOrderForm((f) => ({ ...f, price: parseFloat(e.target.value) || 0 }))}
                    placeholder="0" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Deadline</label>
                  <input type="date" value={orderForm.deadline} onChange={(e) => setOrderForm((f) => ({ ...f, deadline: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Notes</label>
                <textarea value={orderForm.notes} onChange={(e) => setOrderForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Requirements summary, buyer preferences..." rows={2}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:border-indigo-400 focus:outline-none resize-none" />
              </div>
              <button onClick={addOrder} disabled={!orderForm.gigTitle || !orderForm.buyer} className="rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 transition">
                Save Order
              </button>
            </div>
          )}

          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-blue-200 p-10 text-center">
              <p className="text-2xl mb-2">📦</p>
              <p className="text-sm font-semibold text-slate-600">No orders here</p>
              <p className="text-xs text-slate-400 mt-1">{orders.length === 0 ? "Add your first order to start tracking." : "Try a different filter."}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => {
                const st = ORDER_STATUS_CONFIG[order.status];
                const isLate = order.deadline && order.status === "active" && new Date(order.deadline) < new Date();
                return (
                  <div key={order.id} className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-start gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-800">{order.gigTitle}</p>
                        <p className="text-sm text-slate-500">@{order.buyer}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-base font-bold text-green-700">${order.price}</span>
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.bg} ${st.color}`}>{st.label}</span>
                        {isLate && <span className="rounded-full bg-red-100 border border-red-200 px-2.5 py-0.5 text-xs font-semibold text-red-600">⚠ Late</span>}
                      </div>
                    </div>
                    {order.deadline && <p className="text-xs text-slate-400 mb-3">📅 Due: {order.deadline}</p>}
                    {order.notes && <p className="text-xs text-slate-500 mb-3 italic">{order.notes}</p>}
                    <div className="flex flex-wrap items-center gap-2">
                      {(Object.entries(ORDER_STATUS_CONFIG) as [Order["status"], typeof ORDER_STATUS_CONFIG[Order["status"]]][]).map(([k, v]) => (
                        <button key={k} onClick={() => updateOrderStatus(order.id, k)}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all ${order.status === k ? `${v.bg} ${v.color}` : "border-slate-200 bg-white text-slate-500 hover:bg-slate-100"}`}>
                          {v.label}
                        </button>
                      ))}
                      <div className="flex-1" />
                      <button onClick={() => saveOrders(orders.filter((o) => o.id !== order.id))} className="text-xs text-slate-300 hover:text-red-400 transition">✕ Remove</button>
                    </div>
                  </div>
                );
              })}
              {orders.filter((o) => o.status === "completed").length > 0 && (
                <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-center">
                  <p className="text-sm font-semibold text-green-800">
                    💰 Total earned from completed orders: <span className="text-lg">${completedRevenue}</span>
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ══ CHECKLIST ══ */}
      {tab === "✅ Checklist" && (
        <div className="mt-5 space-y-5">
          <div className="flex items-center gap-4">
            <div className="flex-1 rounded-full bg-slate-200 h-2.5 overflow-hidden">
              <div className="h-full rounded-full bg-indigo-600 transition-all duration-500" style={{ width: `${checklistPct}%` }} />
            </div>
            <span className={`text-sm font-bold shrink-0 ${checklistPct >= 80 ? "text-green-600" : checklistPct >= 50 ? "text-amber-600" : "text-red-500"}`}>
              {checklistPct}% complete
            </span>
            {checkedItems.length > 0 && (
              <button onClick={() => saveChecklist([])} className="text-xs text-slate-400 hover:text-red-400 transition shrink-0">Reset</button>
            )}
          </div>

          {Object.entries(byCategory).map(([category, items]) => {
            const doneCat = items.filter((i) => checkedItems.includes(i.id)).length;
            return (
              <div key={category} className="rounded-2xl border border-blue-200 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
                  <p className="font-bold text-slate-800">{category}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${doneCat === items.length ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                    {doneCat}/{items.length}
                  </span>
                </div>
                <div className="p-4 space-y-2">
                  {items.map((item) => {
                    const done = checkedItems.includes(item.id);
                    return (
                      <label key={item.id} className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-all ${done ? "border-green-200 bg-green-50" : "border-slate-200 hover:bg-indigo-50 hover:border-indigo-200"}`}>
                        <input type="checkbox" checked={done} onChange={() => toggleCheck(item.id)} className="mt-0.5 h-4 w-4 accent-green-600 shrink-0" />
                        <div className="min-w-0">
                          <p className={`text-sm ${done ? "text-green-700 line-through decoration-green-400" : "text-slate-700"}`}>{item.text}</p>
                          {!done && <p className="text-xs text-slate-400 mt-0.5 leading-5">{item.tip}</p>}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </KnowledgeShell>
  );
}
