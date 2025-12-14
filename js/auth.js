document.addEventListener('DOMContentLoaded', () => {
    const loginBox = document.getElementById('student-login');
    const contentBox = document.getElementById('student-content');
    const loginBtn = document.getElementById('student-login-btn');
    const loginMsg = document.getElementById('student-login-msg');
    const usernameInput = document.getElementById('student-username');
    const passwordInput = document.getElementById('student-password');
    const nameEl = document.getElementById('student-name');
    const logoutBtn = document.getElementById('student-logout');
    const newsEl = document.getElementById('student-news');
    const signupName = document.getElementById('signup-name');
    const signupEmail = document.getElementById('signup-email');
    const signupPassword = document.getElementById('signup-password');
    const signupBtn = document.getElementById('student-signup-btn');
    const resetBtn = document.getElementById('student-reset-btn');
    const signupMsg = document.getElementById('student-signup-msg');

    function hasFirebase() {
        return !!(window.FirebaseServices && window.FirebaseServices.auth && window.FirebaseServices.db);
    }

    function isStudentLoggedIn() {
        if (hasFirebase()) {
            return !!window.FirebaseServices.auth.currentUser;
        }
        const u = localStorage.getItem('currentUser');
        if (!u) return false;
        try {
            const parsed = JSON.parse(u);
            return parsed.role === 'student';
        } catch {
            return false;
        }
    }

    function showStudent() {
        loginBox.style.display = 'none';
        contentBox.style.display = 'block';
        const u = JSON.parse(localStorage.getItem('currentUser'));
        nameEl.textContent = u.username;
        renderNews();
    }

    loginBtn.addEventListener('click', () => {
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();
        if (hasFirebase()) {
            window.FirebaseServices.auth.signInWithEmailAndPassword(username, password)
                .then(() => {
                    loginBox.style.display = 'none';
                    contentBox.style.display = 'block';
                    const u = window.FirebaseServices.auth.currentUser;
                    nameEl.textContent = u && (u.displayName || u.email || 'Student');
                    renderNews();
                })
                .catch(() => loginMsg.textContent = 'Enter valid credentials');
            return;
        }
        if (username && password) {
            localStorage.setItem('currentUser', JSON.stringify({ username, role: 'student' }));
            showStudent();
        } else {
            loginMsg.textContent = 'Enter valid credentials';
        }
    });

    logoutBtn.addEventListener('click', () => {
        if (hasFirebase()) {
            window.FirebaseServices.auth.signOut().then(() => {
                contentBox.style.display = 'none';
                loginBox.style.display = 'block';
            });
            return;
        }
        localStorage.removeItem('currentUser');
        contentBox.style.display = 'none';
        loginBox.style.display = 'block';
    });

    if (isStudentLoggedIn()) {
        showStudent();
    }

    function loadJSON(path) {
        return fetch(path).then(r => r.json());
    }

    const DEFAULT_NEWS = [
        {"src":"https://placehold.co/640x360?text=News+1","title":"Academic Excellence Awards","text":"Students achieved remarkable success in regional competitions.","date":"Mar 15, 2024"},
        {"src":"https://placehold.co/640x360?text=News+2","title":"Science Fair Innovation","text":"Groundbreaking projects showcased at the annual Science Fair.","date":"Mar 10, 2024"},
        {"src":"https://placehold.co/640x360?text=News+3","title":"Sports Tournament Victory","text":"Varsity team brings home the championship trophy.","date":"Mar 5, 2024"},
        {"src":"https://placehold.co/640x360?text=News+4","title":"Community Outreach Program","text":"Environmental awareness campaign led by students.","date":"Mar 1, 2024"},
        {"src":"https://placehold.co/640x360?text=News+5","title":"Cultural Festival Success","text":"Showcase of cultural performances celebrating diversity.","date":"Feb 25, 2024"},
        {"src":"https://placehold.co/640x360?text=News+6","title":"Robotics Team Achievement","text":"Top position secured in national robotics competition.","date":"Feb 20, 2024"},
        {"src":"https://placehold.co/640x360?text=News+7","title":"Art Exhibition Opening","text":"Creative talents highlighted in annual art exhibition.","date":"Feb 15, 2024"},
        {"src":"https://placehold.co/640x360?text=News+8","title":"Math Olympics Success","text":"Multiple medals from Regional Math Olympics.","date":"Feb 10, 2024"}
    ];

    function isHttp() {
        return location.protocol.startsWith('http');
    }

    function getNewsData() {
        const saved = localStorage.getItem('newsItems');
        if (saved) {
            try { return Promise.resolve(JSON.parse(saved)); } catch {}
        }
        if (hasFirebase()) {
            const db = window.FirebaseServices.db;
            return db.collection('content').doc('news').get()
                .then(doc => {
                    const data = doc.exists ? doc.data().items : null;
                    return Array.isArray(data) ? data : DEFAULT_NEWS;
                })
                .catch(() => DEFAULT_NEWS);
        }
        if (isHttp()) {
            return loadJSON('data/news.json').catch(() => DEFAULT_NEWS);
        }
        return Promise.resolve(DEFAULT_NEWS);
    }

    function renderNews() {
        getNewsData()
            .then(items => {
                if (!Array.isArray(items)) return;
                newsEl.innerHTML = items.map(item => `
                    <div class="news-item">
                        <img src="${item.src}" alt="${item.title || 'News'}">
                        <div class="news-content">
                            <h3>${item.title || ''}</h3>
                            <p>${item.text || ''}</p>
                            <span class="news-date">${item.date || ''}</span>
                        </div>
                    </div>
                `).join('');
            })
            .catch(() => {});
    }

    if (signupBtn) {
        signupBtn.addEventListener('click', () => {
            const name = (signupName && signupName.value.trim()) || '';
            const email = (signupEmail && signupEmail.value.trim()) || '';
            const pass = (signupPassword && signupPassword.value.trim()) || '';
            if (!hasFirebase()) {
                signupMsg.textContent = 'Firebase not configured';
                return;
            }
            if (!email || !pass) {
                signupMsg.textContent = 'Email and password required';
                return;
            }
            window.FirebaseServices.auth.createUserWithEmailAndPassword(email, pass)
                .then(async cred => {
                    if (name) {
                        await cred.user.updateProfile({ displayName: name });
                    }
                    signupMsg.textContent = 'Account created. You can now log in.';
                })
                .catch(err => {
                    signupMsg.textContent = 'Sign up failed';
                });
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            const email = (signupEmail && signupEmail.value.trim()) || usernameInput.value.trim();
            if (!hasFirebase()) {
                signupMsg.textContent = 'Firebase not configured';
                return;
            }
            if (!email) {
                signupMsg.textContent = 'Enter your email above';
                return;
            }
            window.FirebaseServices.auth.sendPasswordResetEmail(email)
                .then(() => {
                    signupMsg.textContent = 'Password reset email sent';
                })
                .catch(() => {
                    signupMsg.textContent = 'Reset failed';
                });
        });
    }
});
