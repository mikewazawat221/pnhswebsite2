
document.addEventListener('DOMContentLoaded', function() {
    const galleryContainer = document.getElementById('gallery-container');
    const newsScroll = document.getElementById('news-scroll');
    const prevBtn = document.querySelector('.news-nav-btn.prev');
    const nextBtn = document.querySelector('.news-nav-btn.next');
    const scrollAmount = 300;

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

    function renderGallery(items) {
        if (!Array.isArray(items)) return;
        galleryContainer.innerHTML = items.map(item => `
            <div class="gallery-item">
                <img src="${item.src}" alt="${item.alt || ''}">
                <p class="photo-caption">${item.caption || ''}</p>
            </div>
        `).join('');
    }

    function renderNews(items) {
        if (!Array.isArray(items)) return;
        newsScroll.innerHTML = items.map(item => `
            <div class="news-item">
                <img src="${item.src}" alt="${item.title || 'News'}">
                <div class="news-content">
                    <h3>${item.title || ''}</h3>
                    <p>${item.text || ''}</p>
                    <span class="news-date">${item.date || ''}</span>
                </div>
            </div>
        `).join('');
    }

    getGalleryData()
        .then(data => renderGallery(data))
        .catch(() => renderGallery(DEFAULT_GALLERY));

    getNewsData()
        .then(data => {
            renderNews(data);

            if (prevBtn && nextBtn && newsScroll) {
                prevBtn.addEventListener('click', () => {
                    newsScroll.scrollBy({
                        left: -scrollAmount,
                        behavior: 'smooth'
                    });
                });

                nextBtn.addEventListener('click', () => {
                    newsScroll.scrollBy({
                        left: scrollAmount,
                        behavior: 'smooth'
                    });
                });
            }

            let isDown = false;
            let startX;
            let scrollLeft;

            newsScroll.addEventListener('mousedown', (e) => {
                isDown = true;
                newsScroll.style.cursor = 'grabbing';
                startX = e.pageX - newsScroll.offsetLeft;
                scrollLeft = newsScroll.scrollLeft;
            });

            newsScroll.addEventListener('mouseleave', () => {
                isDown = false;
                newsScroll.style.cursor = 'grab';
            });

            newsScroll.addEventListener('mouseup', () => {
                isDown = false;
                newsScroll.style.cursor = 'grab';
            });

            newsScroll.addEventListener('mousemove', (e) => {
                if (!isDown) return;
                e.preventDefault();
                const x = e.pageX - newsScroll.offsetLeft;
                const walk = (x - startX) * 2;
                newsScroll.scrollLeft = scrollLeft - walk;
            });

            newsScroll.addEventListener('scroll', () => {
                const isAtStart = newsScroll.scrollLeft <= 0;
                const isAtEnd = newsScroll.scrollLeft >= (newsScroll.scrollWidth - newsScroll.clientWidth);

                if (prevBtn && nextBtn) {
                    prevBtn.style.opacity = isAtStart ? '0.5' : '1';
                    nextBtn.style.opacity = isAtEnd ? '0.5' : '1';
                    prevBtn.style.pointerEvents = isAtStart ? 'none' : 'auto';
                    nextBtn.style.pointerEvents = isAtEnd ? 'none' : 'auto';
                }
            });
        })
        .catch(() => renderNews(DEFAULT_NEWS));
});
