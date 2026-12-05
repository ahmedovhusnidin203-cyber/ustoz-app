// Firebase ulanishi: talaba anonim kiradi va natijasini yozadi; admin email bilan kirib, hammasini koʻradi.
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp } from "firebase/firestore";

let app = null, auth = null, db = null;

function ready() { return !!db; }

function init(cfg) {
  if (!cfg || !cfg.apiKey) return false;
  try {
    app = initializeApp(cfg);
    auth = getAuth(app);
    db = getFirestore(app);
    return true;
  } catch (e) { console.warn("Firebase init", e); return false; }
}

function waitUser() {
  return new Promise(res => { const u = onAuthStateChanged(auth, x => { u(); res(x); }); });
}

async function ensureStudent() {
  const u = auth.currentUser || await waitUser();
  if (u) return u;
  return (await signInAnonymously(auth)).user;
}

async function saveResult(r) {
  if (!ready()) throw new Error("offline");
  const u = await ensureStudent();
  await addDoc(collection(db, "results"), { ...r, uid: u.uid, ts: serverTimestamp() });
}

async function adminLogin(email, pass) {
  if (!ready()) throw new Error("Server sozlanmagan");
  const c = await signInWithEmailAndPassword(auth, email, pass);
  return c.user.email;
}

async function adminLogout() { if (auth) await signOut(auth); }

async function loadResults() {
  const q = query(collection(db, "results"), orderBy("ts", "desc"), limit(5000));
  const s = await getDocs(q);
  return s.docs.map(d => { const x = d.data(); return { ...x, id: d.id, ts: x.ts && x.ts.toMillis ? x.ts.toMillis() : 0 }; });
}

function currentEmail() { return auth && auth.currentUser ? auth.currentUser.email : null; }

window.FB = { init, ready, saveResult, adminLogin, adminLogout, loadResults, currentEmail };
