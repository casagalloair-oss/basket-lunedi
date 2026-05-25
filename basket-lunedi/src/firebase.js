import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc, collection, getDocs, addDoc, deleteDoc, onSnapshot } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAmDB5kBZIJvUaJivZuKA_S-rRNMsOFc9A",
  authDomain: "basket-st-julie.firebaseapp.com",
  projectId: "basket-st-julie",
  storageBucket: "basket-st-julie.firebasestorage.app",
  messagingSenderId: "392290207232",
  appId: "1:392290207232:web:e797677b1a355146a67ae5"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// ── Giocatori ────────────────────────────────────────────────────────────────
export async function loadGiocatori() {
  const snap = await getDoc(doc(db, "config", "giocatori"));
  return snap.exists() ? snap.data().lista : null;
}
export async function saveGiocatori(lista) {
  await setDoc(doc(db, "config", "giocatori"), { lista });
}

// ── Pagamenti config ─────────────────────────────────────────────────────────
export async function loadPagamenti() {
  const snap = await getDoc(doc(db, "config", "pagamenti"));
  return snap.exists() ? snap.data() : null;
}
export async function savePagamenti(data) {
  await setDoc(doc(db, "config", "pagamenti"), data);
}

// ── Sessioni ─────────────────────────────────────────────────────────────────
export async function loadSessioni() {
  const snap = await getDocs(collection(db, "sessioni"));
  const lista = [];
  snap.forEach(d => lista.push({ firestoreId: d.id, ...d.data() }));
  lista.sort((a, b) => b.timestamp - a.timestamp);
  return lista;
}
export async function addSessione(sessione) {
  const ref = await addDoc(collection(db, "sessioni"), { ...sessione, timestamp: Date.now() });
  return ref.id;
}
export async function deleteSessione(firestoreId) {
  await deleteDoc(doc(db, "sessioni", firestoreId));
}

// ── Realtime listeners ───────────────────────────────────────────────────────
export function subscribeSessioni(callback) {
  return onSnapshot(collection(db, "sessioni"), snap => {
    const lista = [];
    snap.forEach(d => lista.push({ firestoreId: d.id, ...d.data() }));
    lista.sort((a, b) => b.timestamp - a.timestamp);
    callback(lista);
  });
}
export function subscribeGiocatori(callback) {
  return onSnapshot(doc(db, "config", "giocatori"), snap => {
    if (snap.exists()) callback(snap.data().lista);
  });
}
export function subscribePagamenti(callback) {
  return onSnapshot(doc(db, "config", "pagamenti"), snap => {
    if (snap.exists()) callback(snap.data());
  });
}
