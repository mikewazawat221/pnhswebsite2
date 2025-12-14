document.addEventListener('DOMContentLoaded', () => {
    let currentImageIndex = 0;

    // Get existing lightbox elements
    const lightbox = document.querySelector('.lightbox-overlay');
    const lightboxImage = lightbox.querySelector('.lightbox-image');
    const lightboxCaption = lightbox.querySelector('.lightbox-caption');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');

    // Add keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (lightbox.style.display === 'flex') {
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') showPrevImage();
            if (e.key === 'ArrowRight') showNextImage();
        }
    });

    // Add zoom effect on image click
    lightboxImage.addEventListener('click', () => {
        if (lightboxImage.style.transform === 'scale(1.5)') {
            lightboxImage.style.transform = 'scale(1)';
        } else {
            lightboxImage.style.transform = 'scale(1.5)';
        }
    });
    


    function getGalleryItems() {
        return Array.from(document.querySelectorAll('.gallery-item'));
    }

    document.body.addEventListener('click', (e) => {
        const item = e.target.closest('.gallery-item');
        if (!item) return;
        const items = getGalleryItems();
        currentImageIndex = items.indexOf(item);
        const imgSrc = item.querySelector('img').src;
        const caption = item.querySelector('.photo-caption') ? item.querySelector('.photo-caption').textContent : '';
        openLightbox(imgSrc, caption);
    });

    // Lightbox controls
    function openLightbox(src, caption) {
        lightboxImage.src = src;
        if (caption) {
            lightboxCaption.textContent = caption;
        }
        lightbox.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        requestAnimationFrame(() => {
            lightbox.style.opacity = '1';
            lightboxImage.style.transform = 'scale(1)';
        });
    }

    function closeLightbox() {
        lightbox.style.opacity = '0';
        lightboxImage.style.transform = 'scale(0.9)';
        setTimeout(() => {
            lightbox.style.display = 'none';
            document.body.style.overflow = 'auto';
        }, 300);
    }

    function showPrevImage() {
        lightboxImage.style.opacity = '0';
        setTimeout(() => {
            const items = getGalleryItems();
            currentImageIndex = (currentImageIndex - 1 + items.length) % items.length;
            const prevImgSrc = items[currentImageIndex].querySelector('img').src;
            const prevCaption = items[currentImageIndex].querySelector('.photo-caption') ? items[currentImageIndex].querySelector('.photo-caption').textContent : '';
            lightboxImage.src = prevImgSrc;
            lightboxCaption.textContent = prevCaption;
            setTimeout(() => {
                lightboxImage.style.opacity = '1';
            }, 50);
        }, 150);
    }

    function showNextImage() {
        lightboxImage.style.opacity = '0';
        setTimeout(() => {
            const items = getGalleryItems();
            currentImageIndex = (currentImageIndex + 1) % items.length;
            const nextImgSrc = items[currentImageIndex].querySelector('img').src;
            const nextCaption = items[currentImageIndex].querySelector('.photo-caption') ? items[currentImageIndex].querySelector('.photo-caption').textContent : '';
            lightboxImage.src = nextImgSrc;
            lightboxCaption.textContent = nextCaption;
            setTimeout(() => {
                lightboxImage.style.opacity = '1';
            }, 50);
        }, 150);
    }

    // Event listeners with visual feedback
    closeBtn.addEventListener('click', () => {
        closeBtn.style.transform = 'scale(0.9)';
        setTimeout(() => {
            closeBtn.style.transform = 'scale(1)';
            closeLightbox();
        }, 100);
    });

    prevBtn.addEventListener('click', () => {
        prevBtn.style.transform = 'translateY(-50%) scale(0.9)';
        setTimeout(() => {
            prevBtn.style.transform = 'translateY(-50%) scale(1)';
            showPrevImage();
        }, 100);
    });

    nextBtn.addEventListener('click', () => {
        nextBtn.style.transform = 'translateY(-50%) scale(0.9)';
        setTimeout(() => {
            nextBtn.style.transform = 'translateY(-50%) scale(1)';
            showNextImage();
        }, 100);
    });

    lightbox.addEventListener('click', (e) => {
        if (e.target.classList.contains('lightbox-overlay')) {
            closeLightbox();
        }
    });

    // Prevent button hover issues
    [prevBtn, nextBtn, closeBtn].forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            btn.style.transition = 'all 0.2s ease-in-out';
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transition = 'all 0.2s ease-in-out';
            if (btn === closeBtn) {
                btn.style.transform = 'scale(1)';
            } else {
                btn.style.transform = 'translateY(-50%) scale(1)';
            }
        });
    });

    // Keyboard navigation with focus management
    document.addEventListener('keydown', (e) => {
        if (lightbox.style.display === 'flex') {
            if (e.key === 'Escape') {
                closeLightbox();
                e.preventDefault();
            }
            if (e.key === 'ArrowLeft') {
                showPrevImage();
                prevBtn.focus();
                e.preventDefault();
            }
            if (e.key === 'ArrowRight') {
                showNextImage();
                nextBtn.focus();
                e.preventDefault();
            }
            if (e.key === 'Tab') {
                const focusableElements = [prevBtn, nextBtn, closeBtn];
                const currentIndex = focusableElements.indexOf(document.activeElement);
                if (e.shiftKey && currentIndex === 0) {
                    focusableElements[focusableElements.length - 1].focus();
                    e.preventDefault();
                } else if (!e.shiftKey && currentIndex === focusableElements.length - 1) {
                    focusableElements[0].focus();
                    e.preventDefault();
                }
            }
        }
    });

    // Focus trap and initial focus management
    function trapFocus() {
        setTimeout(() => {
            prevBtn.focus();
        }, 100);
    }

    lightbox.addEventListener('transitionend', (e) => {
        if (e.propertyName === 'opacity' && lightbox.classList.contains('active')) {
            trapFocus();
        }

    });
});

