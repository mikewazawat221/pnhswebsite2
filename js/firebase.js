;(function(){
  const cfg = window.FIREBASE_CONFIG;
  function valid(c) {
    return !!(c && typeof c.apiKey === 'string' && typeof c.projectId === 'string' && typeof c.authDomain === 'string');
  }
  if (!valid(cfg)) {
    return;
  }
  const app = firebase.initializeApp(cfg);
  const auth = firebase.auth();
  const db = firebase.firestore();
  const storage = firebase.storage();
  window.FirebaseServices = { app, auth, db, storage };
})();
