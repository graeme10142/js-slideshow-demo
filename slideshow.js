/**
 * Accessible JavaScript Slideshow
 * Supports autoplay, keyboard navigation, and ARIA attributes
 */

class Slideshow {
    constructor(selector, options = {}) {
        this.container = document.querySelector(selector);
        if (!this.container) {
            console.error(`Slideshow: Container "${selector}" not found`);
            return;
        }

        // Merge options with defaults
        this.options = {
            autoplay: true,
            autoplayDelay: 5000,
            loop: true,
            keyboard: true,
            pauseOnHover: true,
            ...options
        };

        // State
        this.slides = [];
        this.currentIndex = 0;
        this.autoplayTimer = null;
        this.isPaused = false;

        // Initialize
        this.init();
    }

    /**
     * Initialize the slideshow
     */
    init() {
        // Get slide elements
        this.slides = Array.from(this.container.querySelectorAll('.slide'));
        if (this.slides.length === 0) {
            console.error('Slideshow: No slides found');
            return;
        }

        // Get control elements
        this.prevBtn = this.container.querySelector('.nav-btn.prev');
        this.nextBtn = this.container.querySelector('.nav-btn.next');
        this.dotsContainer = this.container.querySelector('.dots');
        this.statusIndicator = this.container.querySelector('.autoplay-indicator .status');

        // Set up
        this.createDots();
        this.updateAriaLabels();
        this.bindEvents();

        // Start autoplay if enabled
        if (this.options.autoplay) {
            this.startAutoplay();
        }
    }

    /**
     * Go to a specific slide
     */
    goTo(index) {
        // Handle bounds with optional looping
        if (index < 0) {
            index = this.options.loop ? this.slides.length - 1 : 0;
        } else if (index >= this.slides.length) {
            index = this.options.loop ? 0 : this.slides.length - 1;
        }

        // Skip if already on this slide
        if (index === this.currentIndex) return;

        // Update active states
        this.slides[this.currentIndex].classList.remove('active');
        this.slides[index].classList.add('active');
        this.currentIndex = index;

        // Update UI
        this.updateDots();
        this.updateAriaLabels();

        // Reset autoplay timer
        if (this.options.autoplay && !this.isPaused) {
            this.resetAutoplay();
        }
    }

    /**
     * Go to next slide
     */
    next() {
        this.goTo(this.currentIndex + 1);
    }

    /**
     * Go to previous slide
     */
    prev() {
        this.goTo(this.currentIndex - 1);
    }

    /**
     * Create dot indicators
     */
    createDots() {
        if (!this.dotsContainer) return;

        this.dotsContainer.innerHTML = '';
        this.dots = [];

        this.slides.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.className = 'dot' + (index === 0 ? ' active' : '');
            dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
            dot.addEventListener('click', () => this.goTo(index));
            this.dotsContainer.appendChild(dot);
            this.dots.push(dot);
        });
    }

    /**
     * Update dot indicator states
     */
    updateDots() {
        if (!this.dots) return;

        this.dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === this.currentIndex);
        });
    }

    /**
     * Update ARIA labels for accessibility
     */
    updateAriaLabels() {
        this.slides.forEach((slide, index) => {
            const isActive = index === this.currentIndex;
            slide.setAttribute('aria-hidden', !isActive);
            slide.setAttribute('aria-label', `Slide ${index + 1} of ${this.slides.length}`);
        });
    }

    /**
     * Start autoplay
     */
    startAutoplay() {
        this.stopAutoplay(); // Clear any existing timer
        this.autoplayTimer = setInterval(() => this.next(), this.options.autoplayDelay);
        this.isPaused = false;
        this.updateStatusIndicator();
    }

    /**
     * Stop autoplay
     */
    stopAutoplay() {
        if (this.autoplayTimer) {
            clearInterval(this.autoplayTimer);
            this.autoplayTimer = null;
        }
    }

    /**
     * Pause autoplay (user-initiated)
     */
    pause() {
        this.stopAutoplay();
        this.isPaused = true;
        this.updateStatusIndicator();
    }

    /**
     * Resume autoplay
     */
    resume() {
        if (this.options.autoplay) {
            this.startAutoplay();
        }
    }

    /**
     * Toggle pause/play
     */
    togglePause() {
        if (this.isPaused) {
            this.resume();
        } else {
            this.pause();
        }
    }

    /**
     * Reset autoplay timer (after manual navigation)
     */
    resetAutoplay() {
        this.stopAutoplay();
        this.startAutoplay();
    }

    /**
     * Update the autoplay status indicator
     */
    updateStatusIndicator() {
        if (!this.statusIndicator) return;

        if (this.isPaused) {
            this.statusIndicator.textContent = 'Paused';
            this.statusIndicator.classList.add('paused');
        } else {
            this.statusIndicator.textContent = 'Playing';
            this.statusIndicator.classList.remove('paused');
        }
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Navigation buttons
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prev());
        }
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.next());
        }

        // Pause on hover
        if (this.options.pauseOnHover && this.options.autoplay) {
            this.container.addEventListener('mouseenter', () => {
                if (!this.isPaused) {
                    this.stopAutoplay();
                    this.updateStatusIndicator();
                    // Mark as hover-paused, not user-paused
                    this._hoverPaused = true;
                }
            });

            this.container.addEventListener('mouseleave', () => {
                if (this._hoverPaused && !this.isPaused) {
                    this.startAutoplay();
                    this._hoverPaused = false;
                }
            });
        }

        // Keyboard navigation
        if (this.options.keyboard) {
            document.addEventListener('keydown', (e) => {
                // Only respond if this slideshow is visible
                if (!this.isVisible()) return;

                switch (e.key) {
                    case 'ArrowRight':
                        this.next();
                        e.preventDefault();
                        break;
                    case 'ArrowLeft':
                        this.prev();
                        e.preventDefault();
                        break;
                    case ' ': // Spacebar
                        this.togglePause();
                        e.preventDefault();
                        break;
                }
            });
        }

        // Touch swipe support
        let touchStartX = 0;
        let touchEndX = 0;

        this.container.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        this.container.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            const threshold = 50;

            if (Math.abs(diff) > threshold) {
                if (diff > 0) {
                    this.next();
                } else {
                    this.prev();
                }
            }
        }, { passive: true });
    }

    /**
     * Check if slideshow is visible in viewport
     */
    isVisible() {
        const rect = this.container.getBoundingClientRect();
        return (
            rect.top < window.innerHeight &&
            rect.bottom > 0 &&
            rect.left < window.innerWidth &&
            rect.right > 0
        );
    }

    /**
     * Clean up
     */
    destroy() {
        this.stopAutoplay();
    }
}

// ==========================================
// Cloudinary URL Helpers
// ==========================================

/**
 * Build a Cloudinary URL for slideshow images
 */
function cloudinarySlideUrl(cloudName, publicId, width, height) {
    return `https://res.cloudinary.com/${cloudName}/image/upload/` +
           `w_${width},h_${height},c_fill,g_auto,q_auto,f_auto/${publicId}`;
}

/**
 * Build a responsive srcset for slideshow images
 */
function cloudinarySrcset(cloudName, publicId, aspectRatio = 16/9) {
    const widths = [500, 800, 1200, 1600];
    return widths.map(w => {
        const h = Math.round(w / aspectRatio);
        return `${cloudinarySlideUrl(cloudName, publicId, w, h)} ${w}w`;
    }).join(', ');
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Slideshow, cloudinarySlideUrl, cloudinarySrcset };
}
