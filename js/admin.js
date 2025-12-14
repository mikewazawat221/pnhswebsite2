document.addEventListener('DOMContentLoaded', () => {
    const loginBox = document.getElementById('admin-login');
    const contentBox = document.getElementById('admin-content');
    const loginBtn = document.getElementById('admin-login-btn');
    const loginMsg = document.getElementById('admin-login-msg');
    const usernameInput = document.getElementById('admin-username');
    const passwordInput = document.getElementById('admin-password');

    function hasFirebase() {
        return !!(window.FirebaseServices && window.FirebaseServices.db && window.FirebaseServices.auth);
    }

    function isLoggedIn() {
        if (hasFirebase()) {
            return !!window.FirebaseServices.auth.currentUser;
        }
        const u = localStorage.getItem('currentUser');
        if (!u) return false;
        try {
            const parsed = JSON.parse(u);
            return parsed.role === 'admin';
        } catch {
            return false;
        }
    }

    function showContent() {
        loginBox.style.display = 'none';
        contentBox.style.display = 'block';
        const statusEl = document.getElementById('admin-status');
        if (statusEl) {
            if (hasFirebase()) {
                statusEl.textContent = 'Mode: Firebase (changes saved to Firestore/Storage)';
            } else {
                statusEl.textContent = 'Mode: Local (changes saved in your browser only)';
            }
        }
        initManagers();
    }

    loginBtn.addEventListener('click', () => {
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();
        if (hasFirebase()) {
            window.FirebaseServices.auth.signInWithEmailAndPassword(username, password)
                .then(() => showContent())
                .catch(() => loginMsg.textContent = 'Invalid credentials');
            return;
        }
        if (username === '123456' && password === '12345') {
            localStorage.setItem('currentUser', JSON.stringify({ username, role: 'admin' }));
            showContent();
        } else {
            loginMsg.textContent = 'Invalid credentials';
        }
    });

    if (isLoggedIn()) {
        showContent();
    }

    function download(filename, text) {
        const a = document.createElement('a');
        a.setAttribute('href', 'data:application/json;charset=utf-8,' + encodeURIComponent(text));
        a.setAttribute('download', filename);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    function initManagers() {
        const galleryList = document.getElementById('gallery-list');
        const newsScroll = document.querySelector('#news-list .news-scroll');

        const DEFAULT_GALLERY = [
            {"src":"https://placehold.co/800x600?text=Gallery+Image+1","caption":"Gallery highlight 1","alt":"Gallery Image"},
            {"src":"https://placehold.co/800x600?text=Gallery+Image+2","caption":"Gallery highlight 2","alt":"Gallery Image"},
            {"src":"https://placehold.co/800x600?text=Gallery+Image+3","caption":"Gallery highlight 3","alt":"Gallery Image"},
            {"src":"https://placehold.co/800x600?text=Gallery+Image+4","caption":"Gallery highlight 4","alt":"Gallery Image"},
            {"src":"https://placehold.co/800x600?text=Gallery+Image+5","caption":"Gallery highlight 5","alt":"Gallery Image"},
            {"src":"https://placehold.co/800x600?text=Gallery+Image+6","caption":"Gallery highlight 6","alt":"Gallery Image"},
            {"src":"https://placehold.co/800x600?text=Gallery+Image+7","caption":"Gallery highlight 7","alt":"Gallery Image"},
            {"src":"https://placehold.co/800x600?text=Gallery+Image+8","caption":"Gallery highlight 8","alt":"Gallery Image"}
        ];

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
        function hasFirebase() {
            return !!(window.FirebaseServices && window.FirebaseServices.db);
        }

        function renderGalleryEditor(items) {
            galleryList.innerHTML = items.map((item, idx) => `
                <div class="gallery-item" data-index="${idx}">
                    <img src="${item.src}" alt="${item.alt || ''}">
                    <p class="photo-caption">${item.caption || ''}</p>
                    <div style="margin-top:8px">
                        <input type="text" value="${item.src}" data-field="src" style="width:60%">
                        <input type="text" value="${item.caption || ''}" data-field="caption" style="width:35%">
                        <button class="btn" data-action="remove">Remove</button>
                    </div>
                </div>
            `).join('');
        }

        function renderNewsEditor(items) {
            newsScroll.innerHTML = items.map((item, idx) => `
                <div class="news-item" data-index="${idx}" style="padding:10px;border:1px solid #eee;border-radius:8px;background:#fff">
                    <img src="${item.src}" alt="${item.title || ''}">
                    <div class="news-content">
                        <h3>${item.title || ''}</h3>
                        <p>${item.text || ''}</p>
                        <span class="news-date">${item.date || ''}</span>
                    </div>
                    <div style="margin-top:8px">
                        <input type="text" value="${item.src}" data-field="src" style="width:24%">
                        <input type="text" value="${item.title || ''}" data-field="title" style="width:24%">
                        <input type="text" value="${item.text || ''}" data-field="text" style="width:24%">
                        <input type="text" value="${item.date || ''}" data-field="date" style="width:20%">
                        <button class="btn" data-action="remove">Remove</button>
                    </div>
                </div>
            `).join('');
        }

        function loadJSON(path) {
            return fetch(path).then(r => r.json());
        }

        function getGalleryData() {
            const saved = localStorage.getItem('galleryItems');
            if (saved) {
                try { return Promise.resolve(JSON.parse(saved)); } catch {}
            }
            if (hasFirebase()) {
                const db = window.FirebaseServices.db;
                return db.collection('content').doc('gallery').get()
                    .then(doc => {
                        const data = doc.exists ? doc.data().items : null;
                        return Array.isArray(data) ? data : DEFAULT_GALLERY;
                    })
                    .catch(() => DEFAULT_GALLERY);
            }
            if (isHttp()) {
                return loadJSON('data/gallery.json').catch(() => DEFAULT_GALLERY);
            }
            return Promise.resolve(DEFAULT_GALLERY);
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

        getGalleryData()
            .then(items => {
                renderGalleryEditor(items);
                galleryItems = items;
            });

        getNewsData()
            .then(items => {
                renderNewsEditor(items);
                newsItems = items;
            });

        let galleryItems = [];
        let newsItems = [];

        document.getElementById('add-gallery-item').addEventListener('click', () => {
            const src = document.getElementById('new-gallery-src').value.trim();
            const caption = document.getElementById('new-gallery-caption').value.trim();
            if (!src) return;
            galleryItems.push({ src, caption, alt: 'Gallery Image' });
            renderGalleryEditor(galleryItems);
        });

        galleryList.addEventListener('click', (e) => {
            const itemEl = e.target.closest('.gallery-item');
            if (!itemEl) return;
            const idx = parseInt(itemEl.dataset.index, 10);
            if (e.target.dataset.action === 'remove') {
                galleryItems.splice(idx, 1);
                renderGalleryEditor(galleryItems);
                return;
            }
        });

        galleryList.addEventListener('input', (e) => {
            const itemEl = e.target.closest('.gallery-item');
            if (!itemEl) return;
            const idx = parseInt(itemEl.dataset.index, 10);
            const field = e.target.dataset.field;
            galleryItems[idx][field] = e.target.value;
        });

        document.getElementById('save-gallery').addEventListener('click', () => {
            if (!validateGallery(galleryItems)) {
                alert('Please fix gallery items before saving');
                return;
            }
            if (hasFirebase()) {
                const db = window.FirebaseServices.db;
                db.collection('content').doc('gallery').set({ items: galleryItems })
                    .then(() => alert('Gallery saved to Firebase'))
                    .catch(() => alert('Failed to save to Firebase'));
                return;
            }
            localStorage.setItem('galleryItems', JSON.stringify(galleryItems));
            alert('Gallery saved');
        });

        document.getElementById('export-gallery').addEventListener('click', () => {
            download('gallery.json', JSON.stringify(galleryItems, null, 2));
        });

        document.getElementById('import-gallery').addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const text = await file.text();
            try {
                const data = JSON.parse(text);
                if (Array.isArray(data)) {
                    galleryItems = data;
                    renderGalleryEditor(galleryItems);
                }
            } catch {}
        });

        document.getElementById('add-news-item').addEventListener('click', () => {
            const src = document.getElementById('new-news-src').value.trim();
            const title = document.getElementById('new-news-title').value.trim();
            const text = document.getElementById('new-news-text').value.trim();
            const date = document.getElementById('new-news-date').value.trim();
            if (!title) return;
            newsItems.push({ src, title, text, date });
            renderNewsEditor(newsItems);
        });

        newsScroll.addEventListener('click', (e) => {
            const itemEl = e.target.closest('.news-item');
            if (!itemEl) return;
            const idx = parseInt(itemEl.dataset.index, 10);
            if (e.target.dataset.action === 'remove') {
                newsItems.splice(idx, 1);
                renderNewsEditor(newsItems);
                return;
            }
        });

        newsScroll.addEventListener('input', (e) => {
            const itemEl = e.target.closest('.news-item');
            if (!itemEl) return;
            const idx = parseInt(itemEl.dataset.index, 10);
            const field = e.target.dataset.field;
            newsItems[idx][field] = e.target.value;
        });

        document.getElementById('save-news').addEventListener('click', () => {
            if (!validateNews(newsItems)) {
                alert('Please fix news items before saving');
                return;
            }
            if (hasFirebase()) {
                const db = window.FirebaseServices.db;
                db.collection('content').doc('news').set({ items: newsItems })
                    .then(() => alert('News saved to Firebase'))
                    .catch(() => alert('Failed to save to Firebase'));
                return;
            }
            localStorage.setItem('newsItems', JSON.stringify(newsItems));
            alert('News saved');
        });

        function validUrl(u) {
            return /^(https?:\/\/.+|data:.+)/.test(u);
        }
        function validateGallery(items) {
            if (!Array.isArray(items)) return false;
            for (const it of items) {
                if (!it.src || !validUrl(it.src)) return false;
                if ((it.caption || '').length > 200) return false;
            }
            return true;
        }
        function validateNews(items) {
            if (!Array.isArray(items)) return false;
            for (const it of items) {
                if (!it.title || !it.text) return false;
                if (it.src && !validUrl(it.src)) return false;
                if ((it.title || '').length > 120) return false;
                if ((it.text || '').length > 1000) return false;
            }
            return true;
        }

        document.getElementById('upload-gallery-btn').addEventListener('click', async () => {
            const fileInput = document.getElementById('upload-gallery-file');
            const file = fileInput.files && fileInput.files[0];
            if (!file) return;
            if (hasFirebase() && window.FirebaseServices.storage) {
                const storage = window.FirebaseServices.storage;
                const ref = storage.ref().child('uploads/gallery/' + Date.now() + '-' + file.name);
                const snap = await ref.put(file);
                const url = await snap.ref.getDownloadURL();
                galleryItems.push({ src: url, caption: 'Uploaded image', alt: 'Gallery Image' });
                renderGalleryEditor(galleryItems);
                fileInput.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                const url = reader.result;
                galleryItems.push({ src: url, caption: 'Uploaded image', alt: 'Gallery Image' });
                renderGalleryEditor(galleryItems);
                fileInput.value = '';
            };
            reader.readAsDataURL(file);
        });

        document.getElementById('upload-news-btn').addEventListener('click', async () => {
            const fileInput = document.getElementById('upload-news-file');
            const file = fileInput.files && fileInput.files[0];
            if (!file) return;
            const title = document.getElementById('new-news-title').value.trim();
            const text = document.getElementById('new-news-text').value.trim();
            const date = document.getElementById('new-news-date').value.trim();
            if (hasFirebase() && window.FirebaseServices.storage) {
                const storage = window.FirebaseServices.storage;
                const ref = storage.ref().child('uploads/news/' + Date.now() + '-' + file.name);
                const snap = await ref.put(file);
                const url = await snap.ref.getDownloadURL();
                newsItems.push({ src: url, title, text, date });
                renderNewsEditor(newsItems);
                fileInput.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                const url = reader.result;
                newsItems.push({ src: url, title, text, date });
                renderNewsEditor(newsItems);
                fileInput.value = '';
            };
            reader.readAsDataURL(file);
        });

        document.getElementById('export-news').addEventListener('click', () => {
            download('news.json', JSON.stringify(newsItems, null, 2));
        });

        document.getElementById('import-news').addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const text = await file.text();
            try {
                const data = JSON.parse(text);
                if (Array.isArray(data)) {
                    newsItems = data;
                    renderNewsEditor(newsItems);
                }
            } catch {}
        });
        const libraryList = document.getElementById('library-list');
        if (libraryList) {
            const DEFAULT_LIBRARY = [];
            async function persistLibrary(items, silent = true) {
                if (hasFirebase()) {
                    try {
                        const db = window.FirebaseServices.db;
                        await db.collection('content').doc('library').set({ items });
                        if (!silent) alert('Library saved to Firebase');
                        return;
                    } catch {}
                }
                localStorage.setItem('libraryItems', JSON.stringify(items));
                if (!silent) alert('Library saved');
            }
            function getLibraryData() {
                const saved = localStorage.getItem('libraryItems');
                if (saved) {
                    try { return Promise.resolve(JSON.parse(saved)); } catch {}
                }
                if (hasFirebase()) {
                    const db = window.FirebaseServices.db;
                    return db.collection('content').doc('library').get()
                        .then(doc => {
                            const data = doc.exists ? doc.data().items : null;
                            return Array.isArray(data) ? data : DEFAULT_LIBRARY;
                        })
                        .catch(() => DEFAULT_LIBRARY);
                }
                if (isHttp()) {
                    return loadJSON('data/library.json').catch(() => DEFAULT_LIBRARY);
                }
                return Promise.resolve(DEFAULT_LIBRARY);
            }
            function iconForKind(kind) {
                if (kind === 'image') return 'ri-image-line';
                if (kind === 'pdf') return 'ri-file-pdf-line';
                if (kind === 'word') return 'ri-file-word-line';
                if (kind === 'excel') return 'ri-file-excel-line';
                if (kind === 'ppt') return 'ri-file-ppt-line';
                if (kind === 'text') return 'ri-file-text-line';
                if (kind === 'zip') return 'ri-file-zip-line';
                return 'ri-file-line';
            }
            function detectKind(mime, name) {
                const ext = (name || '').toLowerCase();
                if ((mime || '').startsWith('image/') || /\.(png|jpg|jpeg|gif|webp)$/.test(ext)) return 'image';
                if (mime === 'application/pdf' || /\.pdf$/.test(ext)) return 'pdf';
                if (/(msword|officedocument\.wordprocessingml\.document)/.test(mime) || /\.(doc|docx)$/.test(ext)) return 'word';
                if (/(sheet|officedocument\.spreadsheetml\.sheet)/.test(mime) || /\.(xls|xlsx)$/.test(ext)) return 'excel';
                if (/(powerpoint|officedocument\.presentationml\.presentation)/.test(mime) || /\.(ppt|pptx)$/.test(ext)) return 'ppt';
                if (/text\//.test(mime) || /\.(txt|md|csv)$/.test(ext)) return 'text';
                if (/zip|compressed/.test(mime) || /\.(zip|rar|7z)$/.test(ext)) return 'zip';
                return 'other';
            }
            function renderLibraryEditor(items) {
                libraryList.innerHTML = items.map((item, idx) => {
                    const kind = item.kind || detectKind(item.type || '', item.name || '');
                    const icon = iconForKind(kind);
                    const thumb = kind === 'image' ? `<img src="${item.url}" alt="${item.title || ''}" style="width:100%;height:160px;object-fit:cover;border-radius:6px">`
                        : `<div class="pdf-thumbnail"><i class="${icon}"></i></div>`;
                    return `
                        <div class="pdf-card" data-index="${idx}">
                            ${thumb}
                            <h3 class="pdf-title">${item.title || item.name || ''}</h3>
                            <p class="pdf-description">${item.description || ''}</p>
                            <div style="margin-top:8px">
                                <input type="text" value="${item.url || ''}" data-field="url" style="width:48%">
                                <input type="text" value="${item.title || ''}" data-field="title" style="width:24%">
                                <input type="text" value="${item.description || ''}" data-field="description" style="width:24%">
                                <button class="btn" data-action="remove">Remove</button>
                            </div>
                            <a href="${item.url}" class="download-btn" download>
                                <i class="ri-download-line"></i> Download
                            </a>
                        </div>
                    `;
                }).join('');
            }
            let libraryItems = [];
            getLibraryData().then(items => {
                libraryItems = items;
                renderLibraryEditor(libraryItems);
            });
            libraryList.addEventListener('click', (e) => {
                const card = e.target.closest('.pdf-card');
                if (!card) return;
                const idx = parseInt(card.dataset.index, 10);
                if (e.target.dataset.action === 'remove') {
                    libraryItems.splice(idx, 1);
                    renderLibraryEditor(libraryItems);
                }
            });
            libraryList.addEventListener('input', (e) => {
                const card = e.target.closest('.pdf-card');
                if (!card) return;
                const idx = parseInt(card.dataset.index, 10);
                const field = e.target.dataset.field;
                libraryItems[idx][field] = e.target.value;
            });
            const uploadInput = document.getElementById('upload-library-file');
            const typeIndicator = document.getElementById('library-file-type');
            uploadInput.addEventListener('change', () => {
                const f = uploadInput.files && uploadInput.files[0];
                if (!f) { typeIndicator.textContent = 'No file selected'; return; }
                const kind = detectKind(f.type, f.name);
                typeIndicator.textContent = 'Detected: ' + kind.toUpperCase();
            });
            document.getElementById('upload-library-btn').addEventListener('click', async () => {
                const f = uploadInput.files && uploadInput.files[0];
                if (!f) return;
                const title = document.getElementById('new-library-title').value.trim() || f.name;
                const description = document.getElementById('new-library-description').value.trim();
                if (hasFirebase() && window.FirebaseServices.storage) {
                    const storage = window.FirebaseServices.storage;
                    const ref = storage.ref().child('uploads/library/' + Date.now() + '-' + f.name);
                    const snap = await ref.put(f);
                    const url = await snap.ref.getDownloadURL();
                    libraryItems.push({ url, name: f.name, title, description, type: f.type, kind: detectKind(f.type, f.name) });
                    renderLibraryEditor(libraryItems);
                    await persistLibrary(libraryItems);
                    uploadInput.value = '';
                    typeIndicator.textContent = 'No file selected';
                    return;
                }
                const reader = new FileReader();
                reader.onload = () => {
                    const url = reader.result;
                    libraryItems.push({ url, name: f.name, title, description, type: f.type, kind: detectKind(f.type, f.name) });
                    renderLibraryEditor(libraryItems);
                    persistLibrary(libraryItems);
                    uploadInput.value = '';
                    typeIndicator.textContent = 'No file selected';
                };
                reader.readAsDataURL(f);
            });
            document.getElementById('add-library-item').addEventListener('click', () => {
                const url = document.getElementById('new-library-url').value.trim();
                const title = document.getElementById('new-library-title').value.trim();
                const description = document.getElementById('new-library-description').value.trim();
                if (!url) return;
                libraryItems.push({ url, title, description, type: '', kind: 'other' });
                renderLibraryEditor(libraryItems);
                persistLibrary(libraryItems);
            });
            document.getElementById('save-library').addEventListener('click', () => {
                if (hasFirebase()) {
                    const db = window.FirebaseServices.db;
                    db.collection('content').doc('library').set({ items: libraryItems })
                        .then(() => alert('Library saved to Firebase'))
                        .catch(() => alert('Failed to save to Firebase'));
                    return;
                }
                localStorage.setItem('libraryItems', JSON.stringify(libraryItems));
                alert('Library saved');
            });
            document.getElementById('export-library').addEventListener('click', () => {
                download('library.json', JSON.stringify(libraryItems, null, 2));
            });
            document.getElementById('import-library').addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const text = await file.text();
                try {
                    const data = JSON.parse(text);
                    if (Array.isArray(data)) {
                        libraryItems = data;
                        renderLibraryEditor(libraryItems);
                    }
                } catch {}
            });
        }
    }
});
