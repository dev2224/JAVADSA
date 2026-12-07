import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore, doc, onSnapshot, setDoc } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

// STEP 1: replace this object with the Firebase web app configuration.
const firebaseConfig = {
  apiKey: 'AIzaSyDbFrfgdoriwVdWzOq_jZBCHV9XjBVnY_Y',
  authDomain: 'code-together-dd9b6.firebaseapp.com',
  projectId: 'code-together-dd9b6',
  storageBucket: 'code-together-dd9b6.firebasestorage.app',
  messagingSenderId: '848041531214',
  appId: '1:848041531214:web:36591585e85af98be7f01f'
};
// STEP 2: paste the UIDs from Authentication > Users. Also update firestore.rules.
const STUDENT_UID = 'odE9jTXLtbOIVMAYWCQawoXDZpB2';
const MENTOR_UID = 'hWJFNPX5GTV20TRxM47Udpa4H7Y2';
const login = document.getElementById('loginScreen');
const layout = document.querySelector('.layout');
const error = document.getElementById('loginError');
const status = document.getElementById('cloudStatus');
const loginBtn = document.getElementById('loginBtn');
let unsub = [], ready = false, activeUid = null, pending = 0, generation = 0;
function setPermissions() {
  for (const f of jFields) $(f).readOnly = role !== 'student';
  for (const f of mFields) $(f).readOnly = role !== 'mentor';
  $('journalForm').querySelector('[type=submit]').disabled = role !== 'student';
  $('mentorForm').querySelector('[type=submit]').disabled = role !== 'mentor';
}
function refresh() { renderHome(); renderRoadmap(); renderPractice(); renderHistory(); if(currentView==='activity')renderActivity(); }
function reset() {
  unsub.forEach(fn=>fn()); unsub=[]; ready=false; activeUid=null; pending=0; generation++;
  role=null; state=empty(); resetFocus(); layout.hidden=true; login.hidden=false;
}
if (firebaseConfig.apiKey.startsWith('YOUR_') || STUDENT_UID.startsWith('YOUR_') || MENTOR_UID.startsWith('YOUR_') || STUDENT_UID===MENTOR_UID) {
  error.textContent='Setup required: enter your Firebase configuration and both distinct user UIDs in firebase-sync.js.';
} else {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app), db = getFirestore(app);
  const progress = doc(db,'workspaces','december-2026','data','progress');
  const guidance = doc(db,'workspaces','december-2026','data','guidance');
  loginBtn.disabled=false; error.textContent='';
  $('loginForm').onsubmit=async e=>{
    e.preventDefault(); loginBtn.disabled=true; error.textContent='Signing in…';
    try { await signInWithEmailAndPassword(auth,$('loginEmail').value.trim(),$('loginPassword').value); $('loginPassword').value=''; }
    catch(e) { error.textContent='Sign-in failed. Check your email, password and Firebase setup.'; }
    finally { loginBtn.disabled=false; }
  };
  $('logoutBtn').onclick=async()=>{ if(pending && !confirm('Cloud saves are pending. Sign out anyway?'))return; try{await signOut(auth)}catch(e){toast('Sign-out failed. Try again.')} };
  onAuthStateChanged(auth, user=>{
    reset();
    if(!user){ if(error.textContent==='Signing in…')error.textContent=''; return; }
    role=user.uid===STUDENT_UID?'student':user.uid===MENTOR_UID?'mentor':null;
    if(!role){error.textContent='This account is not authorized for this workspace.';signOut(auth).catch(()=>{});return;}
    activeUid=user.uid; error.textContent='Loading your private workspace…';
    const received=new Set(); const g=generation;
    const listen=(ref,kind)=>onSnapshot(ref,{includeMetadataChanges:true},snap=>{
      if(g!==generation)return;
      const data=snap.data()||{};
      if(kind==='progress') {
        const normalized=normalize({version:1,tasks:data.tasks||{},solved:data.solved||{},journal:data.journal||{},mentor:{},activity:data.activity||{}});
        state.tasks=normalized.tasks;state.solved=normalized.solved;state.journal=normalized.journal;state.activity=normalized.activity;
        if(role==='mentor') { loadJournal(); $('mentorReport').textContent=report($('mentorDate').value); }
      } else {
        state.mentor=normalize({version:1,tasks:{},solved:{},journal:{},mentor:data.mentor||{}}).mentor;
        if(role==='student')loadMentor();
      }
      if(!snap.metadata.fromCache)received.add(kind);
      if(received.size===2 && !ready){ready=true;setPermissions();loadJournal();loadMentor();login.hidden=true;layout.hidden=false;error.textContent='';}
      refresh(); if(ready && !pending)status.textContent=`${role==='student'?'Student':'Mentor'} · ${snap.metadata.fromCache?'Offline cache':'Synced'}`;
    },e=>{if(g!==generation)return;ready=false;layout.hidden=true;login.hidden=false;error.textContent='Cannot access Firestore: '+e.code+'. Check your published rules and UIDs.'; signOut(auth).catch(()=>{});});
    unsub=[listen(progress,'progress'),listen(guidance,'guidance')];
  });
  window.cloudSave=async (kind,id)=>{
    if(!ready||!activeUid){toast('Not connected to Firebase. Sign in and try again.');return;}
    if(role==='student'?!['tasks','solved','journal','activity','import'].includes(kind):!['mentor','import'].includes(kind))return;
    const g=generation;pending++;status.textContent='Saving to cloud…';
    const ref=role==='student'?progress:guidance;
    try {
      if(kind==='import') {
        const data=role==='student'?{tasks:state.tasks,solved:state.solved,journal:state.journal,activity:state.activity}:{mentor:state.mentor};
        await setDoc(ref,data);
      } else {
        const patch={[kind]:{[id]:state[kind][id]}}; if(kind==='tasks'||kind==='solved'){const key=(kind==='tasks'?'task:':'lc:')+id;patch.activity={[key]:state.activity[key]??null};} await setDoc(ref,patch,{merge:true});
      }
      if(g===generation){toast('Saved to shared workspace.');}
    } catch(e) {if(g===generation){toast('Cloud save failed: '+e.code+'. Please retry.');status.textContent='Save failed';}}
    finally {if(g===generation){pending--;if(!pending&&status.textContent!=='Save failed')status.textContent=`${role==='student'?'Student':'Mentor'} · Synced`;}}
  };
}
