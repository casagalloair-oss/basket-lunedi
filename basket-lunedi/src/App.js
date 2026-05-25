import { useState, useEffect } from "react";
import {
  saveGiocatori, savePagamenti, addSessione, deleteSessione,
  subscribeSessioni, subscribeGiocatori, subscribePagamenti
} from "./firebase";

const COSTO_CAMPO = 37.5;
const QUOTA_OSPITE = 5;

function formatEuro(n) {
  return "€" + (parseFloat(n) || 0).toFixed(2).replace(".", ",");
}

function getNextMonday() {
  const oggi = new Date();
  const day = oggi.getDay();
  const diff = day === 1 ? 7 : (8 - day) % 7 || 7;
  const lun = new Date(oggi);
  lun.setDate(oggi.getDate() + diff);
  return lun.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function defaultPlayers() {
  return [
    { id: 1, nome: "Marco", fisso: true },
    { id: 2, nome: "Luca", fisso: true },
    { id: 3, nome: "Andrea", fisso: true },
    { id: 4, nome: "Stefano", fisso: true },
    { id: 5, nome: "Giorgio", fisso: true },
    { id: 6, nome: "Matteo", fisso: true },
    { id: 7, nome: "Davide", fisso: true },
    { id: 8, nome: "Francesco", fisso: true },
    { id: 9, nome: "Alberto", fisso: true },
    { id: 10, nome: "Riccardo", fisso: true },
  ];
}

function defaultPagamenti() {
  return { iban: "IT00 X000 0000 0000 0000 0000 000", intestatario: "Nome Cognome", satispay: "@tuonome", paypal: "tuoemail@email.com" };
}

const C = {
  bg: "#080808", surface: "#111", border: "#1d1d1d", border2: "#252525",
  orange: "#f97316", orangeD: "#ea6700", green: "#22c55e",
  text: "#e8e8e8", muted: "#555", dim: "#333",
};

const globalCss = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
html,body{background:${C.bg};color:${C.text};font-family:'DM Sans',sans-serif;min-height:100vh;}
::-webkit-scrollbar{width:3px;}::-webkit-scrollbar-thumb{background:${C.orange};}
input[type=number]::-webkit-inner-spin-button{opacity:.3;}
.bb{font-family:'Bebas Neue',sans-serif;letter-spacing:.06em;}

.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:none;
  cursor:pointer;font-family:'Bebas Neue',sans-serif;letter-spacing:.1em;font-size:.95rem;
  padding:11px 22px;transition:all .15s;outline:none;}
.btn-primary{background:${C.orange};color:#000;}
.btn-primary:hover{background:${C.orangeD};}
.btn-ghost{background:transparent;color:${C.muted};border:1px solid ${C.border2};}
.btn-ghost:hover{color:${C.text};border-color:${C.muted};}
.btn-sm{padding:6px 14px;font-size:.8rem;}
.btn-danger{background:transparent;color:#ef4444;border:1px solid #ef444430;font-family:'Bebas Neue',sans-serif;
  letter-spacing:.08em;font-size:.8rem;padding:5px 12px;cursor:pointer;transition:all .15s;outline:none;white-space:nowrap;}
.btn-danger:hover{background:#ef444418;}
.btn-confirm{background:#ef4444;color:#fff;border:none;font-family:'Bebas Neue',sans-serif;
  letter-spacing:.08em;font-size:.8rem;padding:5px 12px;cursor:pointer;outline:none;white-space:nowrap;}

.card{background:${C.surface};border:1px solid ${C.border};padding:20px;}
.input{background:#0e0e0e;border:1px solid ${C.border2};color:${C.text};padding:10px 14px;
  font-family:'DM Sans',sans-serif;font-size:.9rem;width:100%;transition:border-color .15s;}
.input:focus{outline:none;border-color:${C.orange};}
.input-sm{padding:6px 10px;font-size:.85rem;width:80px;}

.tab{background:transparent;border:none;border-bottom:2px solid transparent;padding:10px 4px;
  font-family:'Bebas Neue',sans-serif;font-size:.9rem;letter-spacing:.12em;cursor:pointer;
  color:${C.muted};transition:all .2s;}
.tab.on{color:${C.orange};border-bottom-color:${C.orange};}
.tab:hover:not(.on){color:#aaa;}

.badge{display:inline-block;padding:2px 7px;font-family:'Bebas Neue',sans-serif;font-size:.7rem;letter-spacing:.1em;}
.badge-o{background:#f9731622;color:${C.orange};}
.badge-g{background:#22c55e22;color:${C.green};}
.badge-b{background:#3b82f622;color:#60a5fa;}

.row{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid ${C.border};}
.row:last-child{border-bottom:none;}
.chk{width:18px;height:18px;accent-color:${C.orange};cursor:pointer;flex-shrink:0;}

.stat{background:#0a0a0a;border:1px solid ${C.border};padding:14px 16px;text-align:center;}
.stat-label{color:${C.muted};font-size:.65rem;letter-spacing:.14em;font-family:'Bebas Neue',sans-serif;margin-bottom:4px;}
.stat-val{font-family:'Bebas Neue',sans-serif;font-size:1.6rem;}

.prog-bar{background:${C.border};height:5px;border-radius:3px;overflow:hidden;margin-top:8px;}
.prog-fill{height:100%;background:linear-gradient(90deg,${C.orange},#fb923c);border-radius:3px;transition:width .6s ease;}

.notif{position:fixed;top:16px;right:16px;background:${C.green};color:#000;padding:10px 18px;
  font-family:'Bebas Neue',sans-serif;letter-spacing:.1em;font-size:.9rem;z-index:999;
  animation:slideIn .25s ease;}
@keyframes slideIn{from{transform:translateX(120%);opacity:0}to{transform:translateX(0);opacity:1}}

.pay-btn{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#0a0a0a;
  border:1px solid ${C.border2};cursor:pointer;transition:all .2s;text-decoration:none;width:100%;margin-bottom:8px;}
.pay-btn:hover{border-color:${C.orange};background:#111;}
.pay-icon{font-size:1.4rem;flex-shrink:0;}
.pay-info{flex:1;text-align:left;}
.pay-label{font-family:'Bebas Neue',sans-serif;letter-spacing:.1em;font-size:.85rem;color:${C.muted};}
.pay-value{font-size:.9rem;color:${C.text};margin-top:2px;}
.edit-input{background:#0e0e0e;border:1px solid ${C.border2};color:${C.text};padding:8px 12px;
  font-family:'DM Sans',sans-serif;font-size:.9rem;border-radius:2px;transition:border-color .15s;width:100%;}
.edit-input:focus{outline:none;border-color:${C.orange};}

.sync-dot{width:7px;height:7px;border-radius:50%;background:${C.green};display:inline-block;margin-right:6px;
  box-shadow:0 0 6px ${C.green};}
`;

// ── Inline confirm button (no window.confirm) ─────────────────────────────────
function RemoveButton({ onRemove, label = "RIMUOVI" }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step === 1) { const t = setTimeout(() => setStep(0), 3000); return () => clearTimeout(t); }
  }, [step]);
  if (step === 0) return <button className="btn-danger" onClick={() => setStep(1)}>{label}</button>;
  return <button className="btn-confirm" onClick={() => { setStep(0); onRemove(); }}>CONFERMA ✕</button>;
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("home");
  const [sessioni, setSessioni] = useState([]);
  const [giocatori, setGiocatori] = useState(defaultPlayers());
  const [pagamenti, setPagamenti] = useState(defaultPagamenti());
  const [loading, setLoading] = useState(true);
  const [notif, setNotif] = useState("");
  const [saving, setSaving] = useState(false);

  // nuova sessione
  const [sess, setSess] = useState(null);
  const [presenti, setPresenti] = useState({});
  const [donazioni, setDonazioni] = useState({});
  const [ospiti, setOspiti] = useState([]);
  const [nuovoOspite, setNuovoOspite] = useState("");

  // giocatori tab
  const [nuovoNome, setNuovoNome] = useState("");
  const [nuovoFisso, setNuovoFisso] = useState(true);

  function showNotif(msg) { setNotif(msg); setTimeout(() => setNotif(""), 2500); }

  // Realtime subscriptions
  useEffect(() => {
    const unsubs = [
      subscribeSessioni(s => { setSessioni(s); setLoading(false); }),
      subscribeGiocatori(g => setGiocatori(g)),
      subscribePagamenti(p => setPagamenti(p)),
    ];
    // timeout fallback se Firebase non risponde
    const t = setTimeout(() => setLoading(false), 5000);
    return () => { unsubs.forEach(u => u && u()); clearTimeout(t); };
  }, []);

  // Calcoli sessione corrente
  const presentiList = giocatori.filter(g => presenti[g.id]);
  const ospitiPresenti = ospiti.filter(o => o.presente);
  const totPresenti = presentiList.length + ospitiPresenti.length;
  const totDonazioni = [...giocatori, ...ospiti].reduce((acc, g) => acc + (parseFloat(donazioni[g.id]) || 0), 0);
  const quotaOspiti = ospitiPresenti.length * QUOTA_OSPITE;
  const costoNetto = Math.max(0, COSTO_CAMPO - totDonazioni - quotaOspiti);
  const quotaPerFisso = presentiList.length > 0 ? costoNetto / presentiList.length : 0;

  function iniziaNuovaSessione() {
    const initP = {}, initD = {};
    giocatori.forEach(g => { initP[g.id] = g.fisso; initD[g.id] = 0; });
    setPresenti(initP); setDonazioni(initD); setOspiti([]); setNuovoOspite("");
    setSess({ data: getNextMonday() });
    setView("nuova");
  }

  function aggiungiOspite() {
    if (!nuovoOspite.trim()) return;
    const id = "ospite_" + Date.now();
    setOspiti(o => [...o, { id, nome: nuovoOspite.trim(), presente: true }]);
    setDonazioni(d => ({ ...d, [id]: 0 }));
    setNuovoOspite("");
  }

  async function salvaSessione() {
    setSaving(true);
    const pagamentiFissi = presentiList.map(g => ({
      id: g.id, nome: g.nome, tipo: "fisso",
      donazione: parseFloat(donazioni[g.id]) || 0,
      quota: quotaPerFisso,
      totale: quotaPerFisso + (parseFloat(donazioni[g.id]) || 0),
    }));
    const pagamentiOspiti = ospitiPresenti.map(o => ({
      id: o.id, nome: o.nome, tipo: "ospite",
      donazione: parseFloat(donazioni[o.id]) || 0,
      quota: QUOTA_OSPITE,
      totale: QUOTA_OSPITE + (parseFloat(donazioni[o.id]) || 0),
    }));
    const donatori = giocatori
      .filter(g => !presenti[g.id] && (parseFloat(donazioni[g.id]) || 0) > 0)
      .map(g => ({ id: g.id, nome: g.nome, tipo: "donatore", donazione: parseFloat(donazioni[g.id]) || 0, quota: 0, totale: parseFloat(donazioni[g.id]) || 0 }));

    await addSessione({
      data: sess.data,
      costoCampo: COSTO_CAMPO,
      presenti: totPresenti,
      ospiti: ospitiPresenti.length,
      totaleDonazioni: totDonazioni,
      quotaOspiti,
      costoNetto,
      quotaPerFisso,
      pagamenti: [...pagamentiFissi, ...pagamentiOspiti, ...donatori],
    });
    setSaving(false);
    showNotif("Sessione salvata!");
    setSess(null); setView("home");
  }

  async function handleSaveGiocatori(lista) {
    setGiocatori(lista);
    await saveGiocatori(lista);
  }

  async function aggiungiGiocatore() {
    if (!nuovoNome.trim()) return;
    const nuovo = { id: Date.now(), nome: nuovoNome.trim(), fisso: nuovoFisso };
    const nuovaLista = [...giocatori, nuovo];
    await handleSaveGiocatori(nuovaLista);
    setNuovoNome(""); showNotif("Giocatore aggiunto!");
  }

  async function rimuoviGiocatore(id) {
    await handleSaveGiocatori(giocatori.filter(g => g.id !== id));
    showNotif("Rimosso!");
  }

  async function eliminaSessione(firestoreId) {
    await deleteSessione(firestoreId);
    showNotif("Sessione eliminata");
  }

  const tabs = [
    { id: "home", label: "HOME" },
    { id: "storico", label: "STORICO" },
    { id: "giocatori", label: "GIOCATORI" },
    { id: "pagamenti", label: "PAGAMENTI" },
  ];

  if (loading) return (
    <>
      <style>{globalCss}</style>
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <div className="bb" style={{ fontSize: "2rem", color: C.orange }}>🏀 BASKET LUNEDÌ</div>
        <div style={{ color: C.muted, fontFamily: "Bebas Neue, sans-serif", letterSpacing: ".2em", fontSize: ".85rem" }}>CONNESSIONE IN CORSO...</div>
      </div>
    </>
  );

  return (
    <>
      <style>{globalCss}</style>
      {notif && <div className="notif">✓ {notif}</div>}

      {/* Header */}
      <div style={{ background: "#090909", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 700, margin: "0 auto", padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div className="bb" style={{ fontSize: "1.4rem", color: C.text }}>🏀 BASKET LUNEDÌ</div>
            <div style={{ color: C.muted, fontSize: ".65rem", fontFamily: "Bebas Neue, sans-serif", letterSpacing: ".14em" }}>
              <span className="sync-dot" />LIVE
            </div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {tabs.map(v => (
              <button key={v.id}
                className={`tab ${view === v.id || (view === "nuova" && v.id === "home") ? "on" : ""}`}
                onClick={() => { if (view === "nuova") { setSess(null); } setView(v.id); }}>
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 700, margin: "0 auto", padding: "24px 18px 60px" }}>

        {/* ── HOME ── */}
        {view === "home" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: C.surface, border: `1px solid ${C.border}`, padding: "24px 28px", marginBottom: 24 }}>
              <div>
                <div style={{ color: C.muted, fontSize: ".65rem", fontFamily: "Bebas Neue, sans-serif", letterSpacing: ".18em" }}>COSTO CAMPO</div>
                <div className="bb" style={{ fontSize: "3.2rem", color: C.orange, lineHeight: 1 }}>{formatEuro(COSTO_CAMPO)}</div>
                <div style={{ color: C.dim, fontSize: ".75rem", marginTop: 4 }}>Ospiti: {formatEuro(QUOTA_OSPITE)} fissi · {giocatori.filter(g => g.fisso).length} giocatori fissi</div>
              </div>
              <button className="btn btn-primary" style={{ fontSize: "1.05rem" }} onClick={iniziaNuovaSessione}>
                + NUOVA SESSIONE
              </button>
            </div>
            {sessioni.length === 0 && (
              <div style={{ textAlign: "center", color: C.dim, padding: "60px 0", fontFamily: "Bebas Neue, sans-serif", letterSpacing: ".2em" }}>
                NESSUNA SESSIONE ANCORA
              </div>
            )}
            {sessioni.slice(0, 1).map(s => (
              <div key={s.firestoreId}>
                <div style={{ color: C.muted, fontSize: ".7rem", fontFamily: "Bebas Neue, sans-serif", letterSpacing: ".16em", marginBottom: 10 }}>ULTIMA SESSIONE</div>
                <SessionCard s={s} onDelete={() => eliminaSessione(s.firestoreId)} pagamenti={pagamenti} />
              </div>
            ))}
          </div>
        )}

        {/* ── NUOVA SESSIONE ── */}
        {view === "nuova" && sess && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 22 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => { setSess(null); setView("home"); }}>← INDIETRO</button>
              <div>
                <div style={{ color: C.muted, fontSize: ".65rem", fontFamily: "Bebas Neue, sans-serif", letterSpacing: ".16em" }}>NUOVA SESSIONE</div>
                <div className="bb" style={{ color: C.orange, fontSize: "1rem" }}>{sess.data}</div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 18 }}>
              {[
                { label: "Campo", val: formatEuro(COSTO_CAMPO), col: C.text },
                { label: "Presenti", val: totPresenti, col: C.text },
                { label: "Donazioni", val: formatEuro(totDonazioni), col: totDonazioni > 0 ? C.green : C.text },
                { label: "A testa", val: formatEuro(quotaPerFisso), col: C.green },
              ].map(x => (
                <div key={x.label} className="stat">
                  <div className="stat-label">{x.label}</div>
                  <div className="stat-val" style={{ color: x.col }}>{x.val}</div>
                </div>
              ))}
            </div>

            {totDonazioni > 0 && (
              <div className="card" style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".75rem", fontFamily: "Bebas Neue, sans-serif", color: C.muted, letterSpacing: ".1em" }}>
                  <span>COPERTURA DONAZIONI</span>
                  <span style={{ color: C.green }}>{Math.min(100, Math.round(totDonazioni / COSTO_CAMPO * 100))}%</span>
                </div>
                <div className="prog-bar"><div className="prog-fill" style={{ width: `${Math.min(100, totDonazioni / COSTO_CAMPO * 100)}%` }} /></div>
                {ospitiPresenti.length > 0 && (
                  <div style={{ color: C.muted, fontSize: ".75rem", marginTop: 8 }}>
                    Ospiti coprono {formatEuro(quotaOspiti)} · Netto da dividere: {formatEuro(costoNetto)}
                  </div>
                )}
              </div>
            )}

            <div className="card" style={{ marginBottom: 14 }}>
              <div style={{ color: C.muted, fontFamily: "Bebas Neue, sans-serif", fontSize: ".72rem", letterSpacing: ".14em", marginBottom: 10 }}>GIOCATORI FISSI</div>
              {giocatori.map(g => {
                const don = parseFloat(donazioni[g.id]) || 0;
                const isP = !!presenti[g.id];
                return (
                  <div key={g.id} className="row">
                    <input type="checkbox" className="chk" checked={isP} onChange={() => setPresenti(p => ({ ...p, [g.id]: !p[g.id] }))} />
                    <div style={{ flex: 1, color: isP ? C.text : C.muted, fontSize: ".9rem" }}>{g.nome}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ color: C.dim, fontSize: ".72rem", fontFamily: "Bebas Neue, sans-serif" }}>DON €</span>
                      <input type="number" className="input input-sm" min="0" step="0.5"
                        value={donazioni[g.id] || ""} placeholder="0"
                        onChange={e => setDonazioni(d => ({ ...d, [g.id]: e.target.value }))} />
                    </div>
                    {(isP || don > 0) && (
                      <div className="bb" style={{ color: C.green, fontSize: ".95rem", minWidth: 54, textAlign: "right" }}>
                        {formatEuro(isP ? quotaPerFisso + don : don)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="card" style={{ marginBottom: 18 }}>
              <div style={{ color: C.muted, fontFamily: "Bebas Neue, sans-serif", fontSize: ".72rem", letterSpacing: ".14em", marginBottom: 10 }}>
                OSPITI — quota fissa {formatEuro(QUOTA_OSPITE)}
              </div>
              {ospiti.map(o => {
                const don = parseFloat(donazioni[o.id]) || 0;
                return (
                  <div key={o.id} className="row">
                    <input type="checkbox" className="chk" checked={o.presente}
                      onChange={() => setOspiti(os => os.map(x => x.id === o.id ? { ...x, presente: !x.presente } : x))} />
                    <div style={{ flex: 1, color: o.presente ? C.text : C.muted, fontSize: ".9rem" }}>
                      {o.nome} <span className="badge badge-b">Ospite</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ color: C.dim, fontSize: ".72rem", fontFamily: "Bebas Neue, sans-serif" }}>DON €</span>
                      <input type="number" className="input input-sm" min="0" step="0.5"
                        value={donazioni[o.id] || ""} placeholder="0"
                        onChange={e => setDonazioni(d => ({ ...d, [o.id]: e.target.value }))} />
                    </div>
                    {o.presente && (
                      <div className="bb" style={{ color: C.green, fontSize: ".95rem", minWidth: 54, textAlign: "right" }}>
                        {formatEuro(QUOTA_OSPITE + don)}
                      </div>
                    )}
                  </div>
                );
              })}
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <input className="input" style={{ flex: 1 }} placeholder="Nome ospite..."
                  value={nuovoOspite} onChange={e => setNuovoOspite(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && aggiungiOspite()} />
                <button className="btn btn-primary btn-sm" onClick={aggiungiOspite}>+ AGGIUNGI</button>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => { setSess(null); setView("home"); }}>ANNULLA</button>
              <button className="btn btn-primary" style={{ flex: 2, fontSize: "1rem", opacity: saving ? .6 : 1 }}
                onClick={salvaSessione} disabled={saving}>
                {saving ? "SALVATAGGIO..." : "SALVA SESSIONE"}
              </button>
            </div>
          </div>
        )}

        {/* ── STORICO ── */}
        {view === "storico" && (
          <div>
            <div style={{ color: C.muted, fontFamily: "Bebas Neue, sans-serif", fontSize: ".72rem", letterSpacing: ".16em", marginBottom: 16 }}>
              STORICO — {sessioni.length} SESSIONI
            </div>
            {sessioni.length === 0 && (
              <div style={{ textAlign: "center", color: C.dim, padding: "60px 0", fontFamily: "Bebas Neue, sans-serif", letterSpacing: ".2em" }}>NESSUNA SESSIONE</div>
            )}
            {sessioni.map(s => <SessionCard key={s.firestoreId} s={s} onDelete={() => eliminaSessione(s.firestoreId)} pagamenti={pagamenti} />)}
          </div>
        )}

        {/* ── GIOCATORI ── */}
        {view === "giocatori" && (
          <div>
            <div style={{ color: C.muted, fontFamily: "Bebas Neue, sans-serif", fontSize: ".72rem", letterSpacing: ".16em", marginBottom: 16 }}>GIOCATORI</div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ color: C.muted, fontFamily: "Bebas Neue, sans-serif", fontSize: ".72rem", letterSpacing: ".12em", marginBottom: 12 }}>AGGIUNGI</div>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <input className="input" style={{ flex: 1, minWidth: 140 }} placeholder="Nome giocatore"
                  value={nuovoNome} onChange={e => setNuovoNome(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && aggiungiGiocatore()} />
                <label style={{ display: "flex", alignItems: "center", gap: 6, color: C.muted, fontSize: ".85rem", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <input type="checkbox" className="chk" checked={nuovoFisso} onChange={e => setNuovoFisso(e.target.checked)} />
                  Fisso
                </label>
                <button className="btn btn-primary btn-sm" onClick={aggiungiGiocatore}>AGGIUNGI</button>
              </div>
            </div>
            <div className="card">
              {giocatori.length === 0 && (
                <div style={{ color: C.dim, textAlign: "center", padding: "20px 0", fontFamily: "Bebas Neue, sans-serif", letterSpacing: ".1em" }}>NESSUN GIOCATORE</div>
              )}
              {giocatori.map(g => (
                <div key={g.id} className="row">
                  <div style={{ flex: 1, color: C.text, fontSize: ".9rem" }}>{g.nome}</div>
                  <span className={`badge ${g.fisso ? "badge-o" : "badge-g"}`}>{g.fisso ? "FISSO" : "EXTRA"}</span>
                  <RemoveButton onRemove={() => rimuoviGiocatore(g.id)} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PAGAMENTI ── */}
        {view === "pagamenti" && (
          <PagamentiTab pagamenti={pagamenti} onSave={async (p) => { await savePagamenti(p); showNotif("Dati salvati!"); }} />
        )}
      </div>
    </>
  );
}

// ── Pagamenti Tab ─────────────────────────────────────────────────────────────
function PagamentiTab({ pagamenti, onSave }) {
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState(pagamenti);
  useEffect(() => { setForm(pagamenti); }, [pagamenti]);
  function upd(k, v) { setForm(f => ({ ...f, [k]: v })); }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ color: C.muted, fontFamily: "Bebas Neue, sans-serif", fontSize: ".72rem", letterSpacing: ".16em" }}>METODI DI PAGAMENTO</div>
        {!edit
          ? <button className="btn btn-ghost btn-sm" onClick={() => setEdit(true)}>✏ MODIFICA</button>
          : <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => { setForm(pagamenti); setEdit(false); }}>ANNULLA</button>
              <button className="btn btn-primary btn-sm" onClick={() => { onSave(form); setEdit(false); }}>SALVA</button>
            </div>
        }
      </div>

      {edit ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            { key: "intestatario", label: "🏦 INTESTATARIO BONIFICO", ph: "Nome Cognome" },
            { key: "iban", label: "🏦 IBAN", ph: "IT00 X000 ..." },
            { key: "satispay", label: "🟡 SATISPAY (tag o numero)", ph: "@tuonome" },
            { key: "paypal", label: "🔵 PAYPAL (email)", ph: "email@example.com" },
          ].map(f => (
            <div key={f.key} className="card" style={{ padding: 14 }}>
              <div style={{ color: C.muted, fontFamily: "Bebas Neue, sans-serif", fontSize: ".72rem", letterSpacing: ".12em", marginBottom: 8 }}>{f.label}</div>
              <input className="edit-input" value={form[f.key] || ""} onChange={e => upd(f.key, e.target.value)} placeholder={f.ph} />
            </div>
          ))}
        </div>
      ) : (
        <div>
          <button className="pay-btn" onClick={() => navigator.clipboard?.writeText(pagamenti.iban)}>
            <span className="pay-icon">🏦</span>
            <div className="pay-info">
              <div className="pay-label">BONIFICO — {pagamenti.intestatario}</div>
              <div className="pay-value" style={{ fontFamily: "monospace", fontSize: ".85rem", color: C.orange }}>{pagamenti.iban}</div>
              <div style={{ color: C.dim, fontSize: ".72rem", marginTop: 2 }}>Tocca per copiare l'IBAN</div>
            </div>
            <span style={{ color: C.muted }}>⧉</span>
          </button>

          <a className="pay-btn" href={`https://online.satispay.com/pay/${(pagamenti.satispay || "").replace("@", "")}`} target="_blank" rel="noreferrer">
            <span className="pay-icon">🟡</span>
            <div className="pay-info">
              <div className="pay-label">SATISPAY</div>
              <div className="pay-value">{pagamenti.satispay}</div>
              <div style={{ color: C.dim, fontSize: ".72rem", marginTop: 2 }}>Tocca per aprire Satispay</div>
            </div>
            <span style={{ color: C.muted }}>↗</span>
          </a>

          <a className="pay-btn" href={`https://paypal.me/${(pagamenti.paypal || "").split("@")[0]}`} target="_blank" rel="noreferrer">
            <span className="pay-icon">🔵</span>
            <div className="pay-info">
              <div className="pay-label">PAYPAL</div>
              <div className="pay-value">{pagamenti.paypal}</div>
              <div style={{ color: C.dim, fontSize: ".72rem", marginTop: 2 }}>Tocca per aprire PayPal</div>
            </div>
            <span style={{ color: C.muted }}>↗</span>
          </a>

          <div style={{ marginTop: 16, background: "#0a0a0a", border: `1px solid ${C.border}`, padding: "14px 16px" }}>
            <div style={{ color: C.muted, fontFamily: "Bebas Neue, sans-serif", fontSize: ".7rem", letterSpacing: ".14em", marginBottom: 6 }}>💡 COME FUNZIONA</div>
            <div style={{ color: C.muted, fontSize: ".82rem", lineHeight: 1.6 }}>
              Dopo ogni sessione, ogni giocatore vede la sua quota nello storico e può pagare toccando Satispay o PayPal con la cifra già precompilata.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── SessionCard ───────────────────────────────────────────────────────────────
function SessionCard({ s, onDelete, pagamenti }) {
  const [open, setOpen] = useState(false);

  function satispayLink(imp) {
    const tag = (pagamenti?.satispay || "").replace("@", "");
    return `https://online.satispay.com/pay/${tag}?amount=${Math.round(imp * 100)}`;
  }
  function paypalLink(imp) {
    const h = (pagamenti?.paypal || "").split("@")[0];
    return `https://paypal.me/${h}/${imp.toFixed(2)}EUR`;
  }

  return (
    <div className="card" style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => setOpen(o => !o)}>
        <div>
          <div className="bb" style={{ color: C.orange, fontSize: "1rem" }}>{s.data}</div>
          <div style={{ color: C.muted, fontSize: ".78rem", marginTop: 2 }}>
            {s.presenti} presenti{s.ospiti > 0 ? ` (${s.ospiti} ospiti)` : ""} · quota <span style={{ color: C.green }}>{formatEuro(s.quotaPerFisso)}</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ color: C.muted, fontFamily: "Bebas Neue, sans-serif", fontSize: ".8rem" }}>{open ? "▲" : "▼"}</span>
          <RemoveButton onRemove={onDelete} label="✕" />
        </div>
      </div>
      {open && (
        <div style={{ marginTop: 14, borderTop: `1px solid ${C.border}`, paddingTop: 14 }}>
          {(s.pagamenti || []).map(p => (
            <div key={p.id} style={{ padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: ".88rem", color: C.text }}>{p.nome}</span>
                  {p.tipo === "ospite" && <span className="badge badge-b">OSPITE</span>}
                  {p.tipo === "donatore" && <span className="badge badge-g">DONATORE</span>}
                </div>
                <div style={{ display: "flex", gap: 10, fontFamily: "Bebas Neue, sans-serif", fontSize: ".85rem" }}>
                  {p.donazione > 0 && <span style={{ color: C.orange }}>+{formatEuro(p.donazione)}</span>}
                  <span style={{ color: C.green }}>TOT {formatEuro(p.totale)}</span>
                </div>
              </div>
              {p.totale > 0 && (
                <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                  <a href={satispayLink(p.totale)} target="_blank" rel="noreferrer"
                    style={{ fontSize: ".72rem", color: "#ca8a04", textDecoration: "none", background: "#ca8a0415", border: "1px solid #ca8a0430", padding: "3px 10px", fontFamily: "Bebas Neue, sans-serif", letterSpacing: ".08em" }}>
                    🟡 SATISPAY {formatEuro(p.totale)}
                  </a>
                  <a href={paypalLink(p.totale)} target="_blank" rel="noreferrer"
                    style={{ fontSize: ".72rem", color: "#60a5fa", textDecoration: "none", background: "#3b82f615", border: "1px solid #3b82f630", padding: "3px 10px", fontFamily: "Bebas Neue, sans-serif", letterSpacing: ".08em" }}>
                    🔵 PAYPAL {formatEuro(p.totale)}
                  </a>
                </div>
              )}
            </div>
          ))}
          <div style={{ marginTop: 8, fontSize: ".75rem", color: C.dim }}>
            Campo: {formatEuro(s.costoCampo)} · Donazioni: {formatEuro(s.totaleDonazioni)} · Ospiti: {formatEuro(s.quotaOspiti || 0)} · Netto: {formatEuro(s.costoNetto)}
          </div>
        </div>
      )}
    </div>
  );
}
