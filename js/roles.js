document.addEventListener('DOMContentLoaded', () => {
  const adminLinks = Array.from(document.querySelectorAll('#admin-link'));
  function showAdminLinks(show) {
    adminLinks.forEach(a => {
      if (!a) return;
      a.style.display = show ? '' : 'none';
    });
  }
  function hasFirebase() {
    return !!(window.FirebaseServices && window.FirebaseServices.auth && window.FirebaseServices.db);
  }
  function localAdmin() {
    const u = localStorage.getItem('currentUser');
    if (!u) return false;
    try {
      const parsed = JSON.parse(u);
      return parsed.role === 'admin';
    } catch {
      return false;
    }
  }
  function checkFirebaseAdmin(user) {
    const db = window.FirebaseServices.db;
    if (!db || !user || !user.email) return false;
    return db.collection('settings').doc('admins').get()
      .then(doc => {
        const emails = doc.exists ? doc.data().emails || [] : [];
        return Array.isArray(emails) && emails.includes(user.email);
      })
      .catch(() => false);
  }
  showAdminLinks(false);
  if (hasFirebase()) {
    window.FirebaseServices.auth.onAuthStateChanged(async user => {
      const isAdmin = await checkFirebaseAdmin(user);
      showAdminLinks(!!isAdmin);
    });
  } else {
    showAdminLinks(localAdmin());
  }
});
