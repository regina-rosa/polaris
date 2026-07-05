"use client";

import { useState, useEffect } from "react";
import KnowledgeShell from "@/components/KnowledgeShell";

// ─── TYPES ────────────────────────────────────────────────────────────────────

type ContactInfo = {
  name: string;
  tagline: string;
  email: string;
  whatsapp: string;
  linkedin: string;
  education: string;
  certifications: string;
};

type InquiryLog = {
  id: string;
  service: string;
  clientName: string;
  clientContact: string;
  notes: string;
  status: "new" | "in_progress" | "done" | "cancelled";
  date: string;
  rate: string;
};

// ─── SERVICES ────────────────────────────────────────────────────────────────

const SERVICES = [
  {
    id: "mentoring",
    icon: "🎯",
    title: "IT & Cybersecurity Mentoring",
    subtitle: "1-on-1 session untuk mahasiswa & fresh grad",
    color: "border-indigo-200 bg-indigo-50",
    tagColor: "bg-indigo-100 text-indigo-700",
    rate: "Rp 100.000 – 200.000 / sesi (1 jam)",
    description: "Cocok untuk kamu yang mau masuk dunia IT security, mau belajar pentest, atau bingung mulai dari mana karier di bidang ini.",
    includes: [
      "Roadmap karier custom berdasarkan latar belakang kamu",
      "Penjelasan konsep security yang bikin bingung",
      "Tips persiapan sertifikasi (CompTIA, CEH, dll.)",
      "Q&A bebas seputar IT & cybersecurity",
      "Rekap notes setelah sesi",
    ],
    forWho: "Mahasiswa IT, fresh grad, career switcher",
  },
  {
    id: "cv-review",
    icon: "📄",
    title: "CV & LinkedIn Review",
    subtitle: "Khusus untuk professional IT",
    color: "border-emerald-200 bg-emerald-50",
    tagColor: "bg-emerald-100 text-emerald-700",
    rate: "Rp 150.000 – 350.000 / paket",
    description: "CV kamu mungkin bagus di mata kamu, tapi apakah sudah ATS-friendly dan menarik di mata recruiter IT? Aku bantu reframe pengalaman kamu jadi cerita yang kuat.",
    includes: [
      "Review menyeluruh isi & format CV",
      "Reframe pengalaman dengan bahasa industry",
      "Keyword optimization (ATS-friendly)",
      "Review LinkedIn profile (summary & about)",
      "1x revisi setelah feedback",
    ],
    forWho: "IT professional, career switcher ke GRC/Audit/Security",
  },
  {
    id: "security-doc",
    icon: "📋",
    title: "IT Security Documentation",
    subtitle: "Policy, SOP, dan laporan keamanan untuk bisnis",
    color: "border-amber-200 bg-amber-50",
    tagColor: "bg-amber-100 text-amber-700",
    rate: "Rp 500.000 – 3.000.000 / dokumen",
    description: "Startup atau UKM kamu butuh dokumentasi keamanan tapi tidak punya tim IT khusus? Aku bantu tulis dari awal dengan bahasa yang bisa dimengerti semua pihak.",
    includes: [
      "Information Security Policy dasar",
      "Standard Operating Procedure (SOP) keamanan",
      "Basic Risk Assessment document",
      "Acceptable Use Policy (AUP)",
      "Revisi sampai sesuai kebutuhan",
    ],
    forWho: "Startup, UKM, perusahaan yang butuh dokumentasi untuk compliance",
  },
  {
    id: "audit-prep",
    icon: "🔍",
    title: "IT Audit Preparation Consulting",
    subtitle: "Bantu bisnis kamu siap sebelum diaudit",
    color: "border-rose-200 bg-rose-50",
    tagColor: "bg-rose-100 text-rose-700",
    rate: "Rp 1.000.000 – 5.000.000 / engagement",
    description: "Audit internal atau eksternal lagi mendekat? Jangan tunggu kewalahan. Aku bantu identifikasi gap, rapikan dokumentasi, dan pastikan tim kamu siap.",
    includes: [
      "Gap assessment terhadap framework (ISO 27001, NIST, dll.)",
      "Identifikasi dokumen yang perlu disiapkan",
      "Review kontrol yang sudah ada",
      "Rekomendasi perbaikan sebelum audit",
      "Konsultasi via chat/call selama proses",
    ],
    forWho: "Perusahaan yang akan menjalani IT audit untuk pertama kali",
  },
];

const STATUS_CONFIG: Record<InquiryLog["status"], { label: string; color: string; bg: string }> = {
  new:         { label: "Baru",         color: "text-blue-700",   bg: "bg-blue-100 border-blue-200" },
  in_progress: { label: "Proses",       color: "text-amber-700",  bg: "bg-amber-100 border-amber-200" },
  done:        { label: "Selesai ✓",    color: "text-green-700",  bg: "bg-green-100 border-green-200" },
  cancelled:   { label: "Batal",        color: "text-slate-500",  bg: "bg-slate-100 border-slate-200" },
};

const DEFAULT_CONTACT: ContactInfo = {
  name: "Regina Rosa",
  tagline: "Cybersecurity Engineer · IT Audit Enthusiast · Mentoring & Consulting",
  email: "rgnrmsan@gmail.com",
  whatsapp: "",
  linkedin: "",
  education: "S1 Ilmu Komputer — Magna Cum Laude",
  certifications: "CompTIA Security+, CompTIA PenTest+",
};

// ─── PAGE ─────────────────────────────────────────────────────────────────────

export default function FreelancePage() {
  const [contact, setContact] = useState<ContactInfo>(DEFAULT_CONTACT);
  const [editingContact, setEditingContact] = useState(false);
  const [contactDraft, setContactDraft] = useState<ContactInfo>(DEFAULT_CONTACT);
  const [contactSaved, setContactSaved] = useState(false);

  const [inquiries, setInquiries] = useState<InquiryLog[]>([]);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [inquiryDraft, setInquiryDraft] = useState<Omit<InquiryLog, "id" | "date">>({
    service: "mentoring", clientName: "", clientContact: "", notes: "", status: "new", rate: "",
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem("polaris-freelance-contact");
      if (stored) { const c = JSON.parse(stored); setContact(c); setContactDraft(c); }
      const storedInq = localStorage.getItem("polaris-freelance-inquiries");
      if (storedInq) setInquiries(JSON.parse(storedInq));
      // try to pull name from profile
      const profile = localStorage.getItem("polaris-profile");
      if (profile) {
        const p = JSON.parse(profile);
        if (p.name) setContact((prev) => ({ ...prev, name: p.name }));
      }
    } catch { /* ignore */ }
  }, []);

  function saveContact() {
    localStorage.setItem("polaris-freelance-contact", JSON.stringify(contactDraft));
    setContact(contactDraft);
    setEditingContact(false);
    setContactSaved(true);
    setTimeout(() => setContactSaved(false), 2000);
  }

  function saveInquiry() {
    if (!inquiryDraft.clientName) return;
    const entry: InquiryLog = {
      ...inquiryDraft,
      id: crypto.randomUUID(),
      date: new Date().toISOString().split("T")[0],
    };
    const updated = [entry, ...inquiries];
    setInquiries(updated);
    localStorage.setItem("polaris-freelance-inquiries", JSON.stringify(updated));
    setShowInquiryForm(false);
    setInquiryDraft({ service: "mentoring", clientName: "", clientContact: "", notes: "", status: "new", rate: "" });
  }

  function updateInquiryStatus(id: string, status: InquiryLog["status"]) {
    const updated = inquiries.map((i) => i.id === id ? { ...i, status } : i);
    setInquiries(updated);
    localStorage.setItem("polaris-freelance-inquiries", JSON.stringify(updated));
  }

  function deleteInquiry(id: string) {
    const updated = inquiries.filter((i) => i.id !== id);
    setInquiries(updated);
    localStorage.setItem("polaris-freelance-inquiries", JSON.stringify(updated));
  }

  const earnings = inquiries
    .filter((i) => i.status === "done" && i.rate)
    .reduce((sum, i) => {
      const num = parseInt(i.rate.replace(/[^0-9]/g, ""), 10);
      return sum + (isNaN(num) ? 0 : num);
    }, 0);

  return (
    <KnowledgeShell
      title="Freelance Services"
      subtitle="Kelola jasa freelance kamu — dari profil, paket layanan, sampai tracking klien."
      titleClassName="text-4xl"
    >

      {/* ── Profile Card ── */}
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-600 to-blue-600 p-6 text-white shadow-md">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold">
                {contact.name.charAt(0) || "R"}
              </div>
              <div>
                <p className="text-xl font-bold">{contact.name || "Nama kamu"}</p>
                <p className="text-sm text-indigo-200">{contact.tagline}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {contact.education && (
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">🎓 {contact.education}</span>
              )}
              {contact.certifications && contact.certifications.split(",").map((c) => (
                <span key={c} className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">🏅 {c.trim()}</span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="flex items-center gap-1.5 text-xs text-indigo-100 hover:text-white transition">
                  ✉ {contact.email}
                </a>
              )}
              {contact.whatsapp && (
                <a href={`https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-indigo-100 hover:text-white transition">
                  💬 WhatsApp {contact.whatsapp}
                </a>
              )}
              {contact.linkedin && (
                <a href={contact.linkedin} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-indigo-100 hover:text-white transition">
                  🔗 LinkedIn
                </a>
              )}
            </div>
          </div>
          <button
            onClick={() => { setContactDraft(contact); setEditingContact(true); }}
            className="shrink-0 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25 transition"
          >
            Edit Profil
          </button>
        </div>
      </div>

      {/* ── Edit Contact Modal ── */}
      {editingContact && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 space-y-3">
          <p className="font-semibold text-indigo-800">✏️ Edit Profil</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["name", "tagline", "email", "whatsapp", "linkedin", "education", "certifications"] as const).map((field) => (
              <div key={field} className={field === "tagline" || field === "certifications" ? "sm:col-span-2" : ""}>
                <label className="block text-xs font-semibold text-slate-500 mb-1 capitalize">
                  {field === "whatsapp" ? "WhatsApp (nomor)" :
                   field === "certifications" ? "Sertifikasi (pisah koma)" : field}
                </label>
                <input
                  value={contactDraft[field]}
                  onChange={(e) => setContactDraft((d) => ({ ...d, [field]: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none"
                />
              </div>
            ))}
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={saveContact}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${contactSaved ? "bg-green-500 text-white" : "bg-indigo-600 text-white hover:bg-indigo-700"}`}>
              {contactSaved ? "✓ Tersimpan" : "Simpan"}
            </button>
            <button onClick={() => setEditingContact(false)}
              className="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 transition">
              Batal
            </button>
          </div>
        </div>
      )}

      {/* ── Services ── */}
      <div className="mt-8">
        <h2 className="text-lg font-bold text-slate-800 mb-4">💼 Paket Layanan</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {SERVICES.map((s) => (
            <div key={s.id} className={`rounded-2xl border p-5 ${s.color}`}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-2xl">{s.icon}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${s.tagColor}`}>
                  {s.forWho.split(",")[0].trim()}
                </span>
              </div>
              <p className="font-bold text-slate-800">{s.title}</p>
              <p className="text-xs text-slate-500 mb-2">{s.subtitle}</p>
              <p className="text-xs text-slate-600 leading-5 mb-3">{s.description}</p>
              <div className="space-y-1 mb-4">
                {s.includes.map((item) => (
                  <div key={item} className="flex items-start gap-2 text-xs text-slate-600">
                    <span className="text-green-500 mt-0.5 shrink-0">✓</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-800">{s.rate}</p>
                <button
                  onClick={() => {
                    setInquiryDraft((d) => ({ ...d, service: s.id }));
                    setShowInquiryForm(true);
                    document.getElementById("inquiry-form")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="rounded-full bg-white border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  + Catat Klien
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Why Me ── */}
      <div className="mt-8 rounded-2xl border border-blue-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-800 mb-4">✨ Kenapa pilih aku?</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: "🛡️", title: "Real experience", body: "Bukan teori doang — background security engineer yang sekarang terjun ke audit. Dua dunia, satu perspektif." },
            { icon: "🎓", title: "Akademis kuat", body: "Lulus Magna Cum Laude, bersertifikasi CompTIA Security+ dan PenTest+. Bisa jelasin hal teknis dengan bahasa yang mudah dimengerti." },
            { icon: "🤍", title: "Genuine care", body: "Aku serius bantu kamu berkembang, bukan sekadar transaksi. Kalau kamu nggak ngerti, kita ulang sampai ngerti." },
          ].map((p) => (
            <div key={p.title} className="rounded-xl bg-slate-50 border border-slate-100 p-4">
              <p className="text-xl mb-2">{p.icon}</p>
              <p className="text-sm font-semibold text-slate-800 mb-1">{p.title}</p>
              <p className="text-xs text-slate-500 leading-5">{p.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Contact CTA ── */}
      <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <p className="font-semibold text-emerald-800 mb-1">📬 Tertarik? Hubungi langsung</p>
        <p className="text-sm text-emerald-700 mb-4">
          Ceritakan kebutuhanmu — nggak ada komitmen dulu. Aku balas dalam 1×24 jam.
        </p>
        <div className="flex flex-wrap gap-3">
          {contact.email && (
            <a href={`mailto:${contact.email}?subject=Inquiry%20Freelance%20Service`}
              className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition">
              ✉ Email Sekarang
            </a>
          )}
          {contact.whatsapp && (
            <a href={`https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, "")}?text=Halo%20Regina%2C%20aku%20tertarik%20dengan%20layanan%20freelance%20kamu`}
              target="_blank" rel="noopener noreferrer"
              className="rounded-full bg-white border border-emerald-300 px-5 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 transition">
              💬 WhatsApp
            </a>
          )}
          {!contact.whatsapp && (
            <button onClick={() => { setContactDraft(contact); setEditingContact(true); }}
              className="rounded-full border border-dashed border-emerald-300 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-600 hover:bg-emerald-50 transition">
              + Tambahkan nomor WhatsApp
            </button>
          )}
        </div>
      </div>

      {/* ── Inquiry Tracker ── */}
      <div className="mt-10" id="inquiry-form">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">📊 Klien & Inquiry</h2>
            <p className="text-xs text-slate-400 mt-0.5">Track semua klien dan project kamu di sini</p>
          </div>
          <div className="flex items-center gap-3">
            {earnings > 0 && (
              <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-2 text-center">
                <p className="text-xs text-green-600 font-semibold">Total Earned</p>
                <p className="text-sm font-bold text-green-700">Rp {earnings.toLocaleString("id-ID")}</p>
              </div>
            )}
            <button
              onClick={() => setShowInquiryForm((p) => !p)}
              className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              {showInquiryForm ? "✕ Batal" : "+ Catat Klien"}
            </button>
          </div>
        </div>

        {/* Inquiry Form */}
        {showInquiryForm && (
          <div className="mb-4 rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
            <p className="font-semibold text-indigo-800 mb-4">📌 Catat Klien Baru</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Layanan</label>
                <select value={inquiryDraft.service} onChange={(e) => setInquiryDraft((d) => ({ ...d, service: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none">
                  {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Nama Klien *</label>
                <input value={inquiryDraft.clientName} onChange={(e) => setInquiryDraft((d) => ({ ...d, clientName: e.target.value }))}
                  placeholder="Nama orang / perusahaan"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Kontak Klien</label>
                <input value={inquiryDraft.clientContact} onChange={(e) => setInquiryDraft((d) => ({ ...d, clientContact: e.target.value }))}
                  placeholder="Email / WhatsApp / Instagram"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Rate yang Disepakati</label>
                <input value={inquiryDraft.rate} onChange={(e) => setInquiryDraft((d) => ({ ...d, rate: e.target.value }))}
                  placeholder="Rp 150.000"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
                <select value={inquiryDraft.status} onChange={(e) => setInquiryDraft((d) => ({ ...d, status: e.target.value as InquiryLog["status"] }))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-400 focus:outline-none">
                  {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1">Catatan</label>
                <textarea value={inquiryDraft.notes} onChange={(e) => setInquiryDraft((d) => ({ ...d, notes: e.target.value }))}
                  placeholder="Detail kebutuhan, deadline, hal yang perlu disiapkan, dll."
                  rows={3} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:border-indigo-400 focus:outline-none resize-y" />
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <button onClick={saveInquiry} disabled={!inquiryDraft.clientName}
                className="rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 transition">
                Simpan
              </button>
              <button onClick={() => setShowInquiryForm(false)}
                className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-50 transition">
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Inquiry List */}
        {inquiries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-blue-200 p-10 text-center">
            <p className="text-3xl mb-2">🤝</p>
            <p className="text-sm font-semibold text-slate-600">Belum ada klien tercatat</p>
            <p className="text-xs text-slate-400 mt-1">Catat setiap inquiry dan project agar mudah di-track.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {inquiries.map((inquiry) => {
              const svc = SERVICES.find((s) => s.id === inquiry.service);
              const st = STATUS_CONFIG[inquiry.status];
              return (
                <div key={inquiry.id} className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.bg} ${st.color}`}>{st.label}</span>
                        {svc && <span className="text-xs text-slate-400">{svc.icon} {svc.title}</span>}
                        <span className="text-xs text-slate-300">{inquiry.date}</span>
                        {inquiry.rate && <span className="text-xs font-semibold text-emerald-600">{inquiry.rate}</span>}
                      </div>
                      <p className="font-bold text-slate-800">{inquiry.clientName}</p>
                      {inquiry.clientContact && <p className="text-sm text-slate-500">{inquiry.clientContact}</p>}
                      {inquiry.notes && <p className="text-xs text-slate-400 mt-1 leading-5">{inquiry.notes}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={inquiry.status}
                        onChange={(e) => updateInquiryStatus(inquiry.id, e.target.value as InquiryLog["status"])}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 focus:outline-none"
                      >
                        {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                      </select>
                      <button onClick={() => deleteInquiry(inquiry.id)}
                        className="rounded-full border border-red-100 bg-red-50 px-2.5 py-1.5 text-xs text-red-500 hover:bg-red-100 transition">
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Motivational footer ── */}
      <div className="mt-8 rounded-2xl border border-indigo-100 bg-indigo-50 p-5 text-center">
        <p className="text-sm text-indigo-700 font-medium">
          "She is clothed with strength and dignity; she can laugh at the days to come." — Proverbs 31:25
        </p>
        <p className="text-xs text-indigo-400 mt-2">
          Skill kamu nyata, pengalaman kamu berharga. Orang di luar sana butuh apa yang kamu bisa. 🤍
        </p>
      </div>
    </KnowledgeShell>
  );
}
