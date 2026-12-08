import { useEffect, useMemo, useState } from "react";
import { USERS, PAYOUT_LIMIT, seed, signals, can, aed, ago } from "./ops";

const KEY = "ziina-ops-demo-v1";
const BASE = Date.UTC(2026, 11, 8, 10, 0); // fixed clock for the prerender; replaced by the real time in the browser
const STATUS = {
  pending: ["Waiting", "text-mute"], approved: ["Approved", "text-green"], info: ["Asked for info", "text-amber"],
  rejected: ["Rejected", "text-red"], escalated: ["With compliance", "text-violet"], released: ["Released", "text-green"], held: ["On hold", "text-amber"],
};
const Pill = ({ s }) => <span className={`text-[12px] font-semibold ${STATUS[s][1]}`}>{STATUS[s][0]}</span>;

export default function Console() {
  const [now, setNow] = useState(BASE);
  const [db, setDb] = useState(() => seed(BASE));
  const [me, setMe] = useState("sara");
  const [tab, setTab] = useState("onboarding");
  const [sel, setSel] = useState({ onboarding: 0, payouts: 0 });
  const [note, setNote] = useState("");
  const [flash, setFlash] = useState(null);
  const user = USERS.find((u) => u.id === me);

  useEffect(() => {
    const t = Date.now(); setNow(t);
    try { const saved = JSON.parse(localStorage.getItem(KEY)); setDb(saved && saved.v === 1 ? saved.db : seed(t)); } catch { setDb(seed(t)); }
  }, []);
  useEffect(() => { if (now !== BASE) localStorage.setItem(KEY, JSON.stringify({ v: 1, db })); }, [db, now]);

  const list = tab === "onboarding" ? db.merchants : tab === "payouts" ? db.payouts : db.log;
  const i = Math.min(sel[tab] ?? 0, Math.max(0, list.length - 1));
  const item = list[i];
  const open = { onboarding: db.merchants.filter((m) => m.status === "pending" || m.status === "escalated").length, payouts: db.payouts.filter((p) => p.status === "pending").length };

  function act(action, label, status, needNote) {
    const [ok, why] = can(user, action, item, now);
    if (!ok) { setFlash({ bad: true, text: why }); return; }
    if (needNote && !note.trim()) { setFlash({ bad: true, text: "Add a short note first. It goes into the audit log." }); return; }
    const t = Date.now();
    setDb((d) => {
      const key = tab === "onboarding" ? "merchants" : "payouts";
      return { ...d, [key]: d[key].map((x) => (x.id === item.id ? { ...x, status } : x)),
        log: [{ t, actor: user.name, role: user.title, action: label, target: `${item.id} ${item.name || item.merchant}`, note: note.trim() }, ...d.log] };
    });
    setFlash({ bad: false, text: `${label}: ${item.name || item.merchant}. Logged.` }); setNote("");
  }

  useEffect(() => {
    const onKey = (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName) || !e.target.closest?.("[data-console]")) return;
      if (e.key === "j" || e.key === "k") { e.preventDefault(); setSel((s) => ({ ...s, [tab]: Math.max(0, Math.min(list.length - 1, (s[tab] ?? 0) + (e.key === "j" ? 1 : -1))) })); }
    };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [tab, list.length]);

  function exportCsv() {
    const rows = [["time", "actor", "role", "action", "target", "note"], ...db.log.map((l) => [new Date(l.t).toISOString(), l.actor, l.role, l.action, l.target, l.note])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "ops-audit-log-demo.csv"; a.click();
  }

  return (
    <div data-console tabIndex={-1} className="overflow-hidden rounded-[14px] border border-rule bg-panel text-[14px] shadow-[0_30px_80px_-30px_rgba(206,84,255,.35)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-ink px-4 py-3">
        <div className="flex items-center gap-3"><span className="h-2.5 w-2.5 rounded-full bg-violet" aria-hidden="true" /><span className="font-semibold">Ops console</span><span className="text-mute">demo data</span></div>
        <label className="flex items-center gap-2 text-mute">Signed in as
          <select value={me} onChange={(e) => { setMe(e.target.value); setFlash(null); }} className="rounded-[6px] border border-rule bg-raise px-2 py-1 font-semibold text-paper">
            {USERS.map((u) => <option key={u.id} value={u.id}>{u.name}, {u.title}</option>)}
          </select>
        </label>
      </div>
      <div className="flex gap-1 overflow-x-auto border-b border-rule px-3 pt-2" role="tablist">
        {[["onboarding", `New merchants`, open.onboarding], ["payouts", "Cash-outs", open.payouts], ["log", "Audit log", db.log.length]].map(([k, t, n]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setFlash(null); }}
            className={`-mb-px shrink-0 whitespace-nowrap rounded-t-[8px] border px-3 py-2 font-semibold sm:px-4 ${tab === k ? "border-rule border-b-panel bg-panel text-paper" : "border-transparent text-mute hover:text-paper"}`}>
            {t} <span className={`num ml-1 ${tab === k ? "text-violet" : ""}`}>{n}</span>
          </button>
        ))}
        <button type="button" onClick={() => { const t = Date.now(); setDb(seed(t)); setNow(t); setFlash({ bad: false, text: "Demo reset." }); }} className="ml-auto shrink-0 self-center whitespace-nowrap pb-2 pl-3 text-[13px] text-mute underline-offset-4 hover:text-paper hover:underline">Reset demo</button>
      </div>

      {tab === "log" ? (
        <div className="min-h-[460px] p-4">
          <div className="mb-3 flex items-center justify-between"><p className="text-mute">Every decision, who made it, and why. Nothing here can be edited.</p>
            <button type="button" onClick={exportCsv} disabled={!db.log.length} className="rounded-[6px] bg-raise px-3 py-2 font-semibold hover:bg-rule disabled:opacity-40">Export CSV</button></div>
          {db.log.length === 0 ? <p className="py-16 text-center text-mute">No decisions yet. Approve or hold something in the other tabs and it shows up here.</p> : (
            <ol className="divide-y divide-rule">{db.log.map((l, k) => (
              <li key={k} className="grid grid-cols-[88px_1fr] gap-3 py-2.5 sm:grid-cols-[88px_150px_1fr]">
                <span className="num font-mono text-[12px] text-mute">{new Date(l.t).toLocaleTimeString("en-GB")}</span>
                <span className="font-semibold">{l.actor} <span className="block text-[12px] font-normal text-mute">{l.role}</span></span>
                <span className="col-span-2 sm:col-span-1">{l.action} <span className="text-mute">{l.target}</span>{l.note && <span className="mt-0.5 block text-[13px] text-mute">“{l.note}”</span>}</span>
              </li>))}</ol>)}
        </div>
      ) : (
        <div className="grid min-h-[460px] grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <ul className="max-h-[520px] overflow-y-auto border-b border-rule md:border-b-0 md:border-r" aria-label={tab === "onboarding" ? "New merchants" : "Cash-outs"}>
            {list.map((x, k) => {
              const flags = tab === "onboarding" ? signals(x, now) : [];
              return (
                <li key={x.id}><button type="button" onClick={() => { setSel((s) => ({ ...s, [tab]: k })); setFlash(null); }}
                  className={`flex w-full items-start justify-between gap-3 border-l-2 px-4 py-3 text-left ${k === i ? "border-violet bg-raise" : "border-transparent hover:bg-raise/60"}`}>
                  <span><span className="block font-semibold">{x.name || x.merchant}</span>
                    <span className="block text-[13px] text-mute">{tab === "onboarding" ? `${x.category}, ${x.emirate} · ${ago(x.applied, now)}` : `${x.id} · ${ago(x.at, now)}`}</span></span>
                  <span className="text-right">{tab === "payouts" ? <span className={`num block font-semibold ${x.amount >= PAYOUT_LIMIT ? "text-amber" : ""}`}>{aed(x.amount)}</span>
                    : flags.length > 0 && <span className={`block text-[12px] font-semibold ${flags.some((f) => f.level === "high") ? "text-red" : "text-amber"}`}>{flags.length} flag{flags.length > 1 ? "s" : ""}</span>}
                    <Pill s={x.status} /></span>
                </button></li>
              );
            })}
          </ul>
          {item && (
            <div className="p-5">
              {tab === "onboarding" ? <MerchantDetail m={item} now={now} /> : <PayoutDetail p={item} />}
              {(tab === "onboarding" ? ["pending", "escalated"] : ["pending", "held"]).includes(item.status) ? (
                <div className="mt-5 border-t border-rule pt-4">
                  <label className="block text-[13px] text-mute" htmlFor="note">Note for the audit log</label>
                  <input id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. licence checked against the DED register" className="mt-1.5 w-full rounded-[6px] border border-rule bg-ink px-3 py-2 placeholder:text-mute/60" />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tab === "onboarding" ? (<>
                      <button type="button" onClick={() => act("approveMerchant", "Approved merchant", "approved", signals(item, now).length > 0)} className="rounded-[6px] bg-violet px-4 py-2 font-semibold text-ink hover:bg-paper">Approve</button>
                      <button type="button" onClick={() => act("info", "Asked for documents", "info", true)} className="rounded-[6px] bg-raise px-4 py-2 font-semibold hover:bg-rule">Ask for documents</button>
                      {user.role === "agent" && item.status !== "escalated" && <button type="button" onClick={() => act("escalate", "Escalated to compliance", "escalated", true)} className="rounded-[6px] bg-raise px-4 py-2 font-semibold hover:bg-rule">Escalate</button>}
                      <button type="button" onClick={() => act("reject", "Rejected merchant", "rejected", true)} className="rounded-[6px] px-4 py-2 font-semibold text-red hover:bg-raise">Reject</button>
                    </>) : (<>
                      <button type="button" onClick={() => act("releasePayout", "Released cash-out", "released")} className="rounded-[6px] bg-violet px-4 py-2 font-semibold text-ink hover:bg-paper">Release</button>
                      {item.status !== "held" && <button type="button" onClick={() => act("hold", "Put cash-out on hold", "held", true)} className="rounded-[6px] bg-raise px-4 py-2 font-semibold hover:bg-rule">Hold</button>}
                    </>)}
                  </div>
                </div>
              ) : <p className="mt-5 border-t border-rule pt-4 text-mute">Decided. See the audit log for who did it and why.</p>}
              {flash && <p role="status" className={`mt-3 text-[13px] font-semibold ${flash.bad ? "text-red" : "text-green"}`}>{flash.text}</p>}
            </div>
          )}
        </div>
      )}
      <p className="border-t border-rule px-4 py-2 text-[12px] text-mute">Keys: J / K to move through the list. Switch “Signed in as” to see what each role is allowed to do. All merchants, people and amounts are made up.</p>
    </div>
  );
}

function Row({ k, v }) { return <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-3 py-1.5"><dt className="text-mute">{k}</dt><dd className="break-words">{v}</dd></div>; }

function MerchantDetail({ m, now }) {
  const flags = signals(m, now);
  return (
    <div>
      <div className="flex items-start justify-between gap-3"><div><h3 className="text-[20px] font-bold">{m.name}</h3><p className="text-mute">{m.id} · {m.kind}</p></div><Pill s={m.status} /></div>
      <dl className="mt-3 text-[14px]">
        <Row k="Name on licence" v={m.legal} /><Row k="Category" v={m.category} /><Row k="Emirate" v={m.emirate} />
        <Row k="Licence valid to" v={new Date(m.licenceExpires).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} />
        <Row k="Online" v={m.web} /><Row k="Expected monthly" v={<span className="num">{aed(m.monthly)}</span>} />
      </dl>
      <div className="mt-4">
        <p className="text-[13px] font-semibold text-mute">Why a person should look</p>
        {flags.length === 0 ? <p className="mt-1.5 text-green">Nothing unusual. Safe to approve.</p> : (
          <ul className="mt-1.5 space-y-2">{flags.map((f, k) => (
            <li key={k} className={`border-l-2 pl-3 ${f.level === "high" ? "border-red" : "border-amber"}`}><span className="font-semibold">{f.text}</span><span className="block text-[12px] text-mute">Rule: {f.rule}</span></li>))}</ul>)}
      </div>
    </div>
  );
}

function PayoutDetail({ p }) {
  const by = USERS.find((u) => u.id === p.raisedBy);
  return (
    <div>
      <div className="flex items-start justify-between gap-3"><div><h3 className="num text-[26px] font-bold">{aed(p.amount)}</h3><p className="text-mute">{p.id} · to {p.merchant}</p></div><Pill s={p.status} /></div>
      <dl className="mt-3 text-[14px]"><Row k="Bank account" v={<span className="font-mono">{p.iban}</span>} /><Row k="Raised by" v={`${by.name}, ${by.title}`} />
        <Row k="Sign-off" v={p.amount >= PAYOUT_LIMIT ? `Needs a compliance lead who didn’t raise it` : "Any ops agent"} /></dl>
    </div>
  );
}
