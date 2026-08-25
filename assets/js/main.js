/**
 * ├ëLYS├ëE ΓÇö Luxury Landing Page
 * Interactive motion, scroll animations, parallax, and camera effects
 */

(function () {
    'use strict';

    // ============================================================
    // CONFIGURATION
    // ============================================================
    const CONFIG = {
        parallaxSpeed: 0.5,
        cursorSmoothing: 0.15,
        tiltMaxAngle: 12,
        revealThreshold: 0.15,
        particleCount: 35,
        preloaderMinDuration: 1800,
    };

    // ============================================================
    // UTILITY FUNCTIONS
    // ============================================================
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
    const lerp = (a, b, t) => a + (b - a) * t;
    const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
    const mapRange = (val, inMin, inMax, outMin, outMax) =>
        ((val - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;

    // ============================================================
    // STATE
    // ============================================================
    const state = {
        mouse: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
        cursor: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
        scrollY: 0,
        vh: window.innerHeight,
        vw: window.innerWidth,
        isTouch: 'ontouchstart' in window,
        raf: null,
    };

    // ============================================================
    // PRELOADER
    // ============================================================
    function initPreloader() {
        const preloader = $('#preloader');
        if (!preloader) return;

        const start = Date.now();

        window.addEventListener('load', () => {
            const elapsed = Date.now() - start;
            const remaining = Math.max(0, CONFIG.preloaderMinDuration - elapsed);

            setTimeout(() => {
                preloader.classList.add('loaded');
                document.body.classList.add('loaded');

                setTimeout(() => {
                    preloader.style.display = 'none';
                    // Trigger hero animations
                    triggerHeroReveal();
                }, 800);
            }, remaining);
        });
    }

    function triggerHeroReveal() {
        const heroReveals = $$('.hero .reveal');
        heroReveals.forEach((el, i) => {
            setTimeout(() => {
                el.classList.add('in-view');
            }, i * 200);
        });
    }

    // ============================================================
    // CUSTOM CURSOR
    // ============================================================
    function initCursor() {
        if (state.isTouch) {
            const cursor = $('#cursor');
            const trail = $('#cursorTrail');
            if (cursor) cursor.style.display = 'none';
            if (trail) trail.style.display = 'none';
            return;
        }

        const cursor = $('#cursor');
        const trail = $('#cursorTrail');
        if (!cursor || !trail) return;

        document.addEventListener('mousemove', (e) => {
            state.mouse.x = e.clientX;
            state.mouse.y = e.clientY;
        });

        // Hover effects for interactive elements
        const interactiveEls = $$('a, button, .gallery__card, .product-section__image, input');
        interactiveEls.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.classList.add('cursor--hover');
                trail.classList.add('trail--hover');
            });
            el.addEventListener('mouseleave', () => {
                cursor.classList.remove('cursor--hover');
                trail.classList.remove('trail--hover');
            });
        });
    }

    function updateCursor() {
        const cursor = $('#cursor');
        const trail = $('#cursorTrail');
        if (!cursor || !trail || state.isTouch) return;

        state.cursor.x = lerp(state.cursor.x, state.mouse.x, CONFIG.cursorSmoothing);
        state.cursor.y = lerp(state.cursor.y, state.mouse.y, CONFIG.cursorSmoothing);

        cursor.style.transform = `translate(${state.mouse.x}px, ${state.mouse.y}px)`;
        trail.style.transform = `translate(${state.cursor.x}px, ${state.cursor.y}px)`;
    }

    // ============================================================
    // NAVIGATION
    // ============================================================
    function initNavigation() {
        const navbar = $('#navbar');
        const hamburger = $('#hamburger');
        const mobileMenu = $('#mobileMenu');
        const mobileLinks = $$('.mobile-menu__link');
        const navLinks = $$('.nav__link');

        // Scroll-based nav styling
        window.addEventListener('scroll', () => {
            state.scrollY = window.scrollY;
            if (state.scrollY > 80) {
                navbar.classList.add('nav-scrolled');
            } else {
                navbar.classList.remove('nav-scrolled');
            }

            // Active link tracking
            const sections = ['hero', 'product-watch', 'product-perfume', 'product-headphones', 'gallery', 'contact'];
            let current = '';
            sections.forEach(id => {
                const section = document.getElementById(id);
                if (section && section.offsetTop - state.vh / 2 <= state.scrollY) {
                    current = id;
                }
            });

            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                }
            });
        });

        // Hamburger toggle
        if (hamburger && mobileMenu) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                mobileMenu.classList.toggle('active');
                document.body.classList.toggle('menu-open');
            });

            mobileLinks.forEach(link => {
                link.addEventListener('click', () => {
                    hamburger.classList.remove('active');
                    mobileMenu.classList.remove('active');
                    document.body.classList.remove('menu-open');
                });
            });
        }

        // Smooth scroll for anchor links
        $$('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const targetId = anchor.getAttribute('href');
                if (targetId === '#') return;
                const target = $(targetId);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    }

    // ============================================================
    // PARTICLE SYSTEM
    // ============================================================
    function initParticles() {
        const container = $('#particles');
        if (!container) return;

        for (let i = 0; i < CONFIG.particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';

            const size = Math.random() * 4 + 1;
            const x = Math.random() * 100;
            const y = Math.random() * 100;
            const delay = Math.random() * 8;
            const duration = Math.random() * 10 + 8;
            const opacity = Math.random() * 0.5 + 0.1;

            particle.style.cssText = `
                width: ${size}px;
                height: ${size}px;
                left: ${x}%;
                top: ${y}%;
                animation-delay: ${delay}s;
                animation-duration: ${duration}s;
                opacity: ${opacity};
            `;

            container.appendChild(particle);
        }
    }

    // ============================================================
    // SCROLL REVEAL (INTERSECTION OBSERVER)
    // ============================================================
    function initScrollReveal() {
        const revealElements = $$('.reveal, .reveal-left, .reveal-right');

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in-view');
                    }
                });
            },
            {
                threshold: CONFIG.revealThreshold,
                rootMargin: '0px 0px -60px 0px',
            }
        );

        revealElements.forEach(el => {
            // Skip hero elements ΓÇö they're triggered after preloader
            if (el.closest('.hero')) return;
            observer.observe(el);
        });
    }

    // ============================================================
    // PARALLAX EFFECTS
    // ============================================================
    function initParallax() {
        const layers = $$('.parallax-layer');
        const bgTexts = $$('.product-section__bg-text');

        function updateParallax() {
            const scrollY = window.scrollY;

            layers.forEach(layer => {
                const speed = parseFloat(layer.dataset.speed) || CONFIG.parallaxSpeed;
                const rect = layer.getBoundingClientRect();
                const offset = (rect.top + rect.height / 2 - state.vh / 2) * speed;
                layer.style.transform = `translateY(${offset * 0.3}px)`;
            });

            bgTexts.forEach(text => {
                const rect = text.parentElement.getBoundingClientRect();
                const progress = (state.vh - rect.top) / (state.vh + rect.height);
                const x = mapRange(clamp(progress, 0, 1), 0, 1, -15, 15);
                text.style.transform = `translateX(${x}%)`;
            });
        }

        window.addEventListener('scroll', updateParallax, { passive: true });
    }

    // ============================================================
    // PRODUCT IMAGE 3D TILT EFFECT (Camera Movement)
    // ============================================================
    function initProductTilt() {
        const imageContainers = $$('.product-section__image');

        imageContainers.forEach(container => {
            container.addEventListener('mousemove', (e) => {
                if (state.isTouch) return;
                const rect = container.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;

                const rotateX = y * -CONFIG.tiltMaxAngle;
                const rotateY = x * CONFIG.tiltMaxAngle;

                container.style.transform = `
                    perspective(1000px)
                    rotateX(${rotateX}deg)
                    rotateY(${rotateY}deg)
                    scale3d(1.03, 1.03, 1.03)
                `;

                // Move glow with cursor
                const glow = container.parentElement.querySelector('.product-section__glow');
                if (glow) {
                    glow.style.transform = `translate(${x * 40}px, ${y * 40}px)`;
                }
            });

            container.addEventListener('mouseleave', () => {
                container.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`;
                const glow = container.parentElement.querySelector('.product-section__glow');
                if (glow) {
                    glow.style.transform = 'translate(0, 0)';
                }
            });
        });
    }

    // ============================================================
    // GALLERY HORIZONTAL SCROLL
    // ============================================================
    function initGallery() {
        const track = $('#galleryTrack');
        const leftBtn = $('#galleryLeft');
        const rightBtn = $('#galleryRight');
        const dotsContainer = $('#galleryDots');

        if (!track) return;

        const cards = $$('.gallery__card', track);
        let currentIndex = 0;

        // Create dots
        if (dotsContainer) {
            cards.forEach((_, i) => {
                const dot = document.createElement('button');
                dot.className = `gallery__dot${i === 0 ? ' active' : ''}`;
                dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
                dot.addEventListener('click', () => scrollToCard(i));
                dotsContainer.appendChild(dot);
            });
        }

        function scrollToCard(index) {
            currentIndex = clamp(index, 0, cards.length - 1);
            const card = cards[currentIndex];
            if (!card) return;

            track.scrollTo({
                left: card.offsetLeft - track.offsetLeft - 24,
                behavior: 'smooth',
            });

            updateDots();
        }

        function updateDots() {
            if (!dotsContainer) return;
            const dots = $$('.gallery__dot', dotsContainer);
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentIndex);
            });
        }

        if (leftBtn) leftBtn.addEventListener('click', () => scrollToCard(currentIndex - 1));
        if (rightBtn) rightBtn.addEventListener('click', () => scrollToCard(currentIndex + 1));

        // Update current index on scroll
        track.addEventListener('scroll', () => {
            const scrollLeft = track.scrollLeft;
            let closest = 0;
            let closestDist = Infinity;

            cards.forEach((card, i) => {
                const dist = Math.abs(card.offsetLeft - track.offsetLeft - scrollLeft);
                if (dist < closestDist) {
                    closestDist = dist;
                    closest = i;
                }
            });

            if (closest !== currentIndex) {
                currentIndex = closest;
                updateDots();
            }
        }, { passive: true });

        // Tilt effect on gallery cards
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                if (state.isTouch) return;
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                const rotateX = y * -8;
                const rotateY = x * 8;

                card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateZ(0)';
            });
        });
    }

    // ============================================================
    // CTA FORM
    // ============================================================
    function initForm() {
        const form = $('#ctaForm');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = $('#ctaEmail');
            const btn = form.querySelector('.cta__submit');

            if (input && input.value) {
                btn.innerHTML = `<span>Subscribed Γ£ô</span>`;
                btn.classList.add('success');
                input.value = '';

                setTimeout(() => {
                    btn.innerHTML = `<span>Subscribe</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
                    btn.classList.remove('success');
                }, 3000);
            }
        });
    }

    // ============================================================
    // SCROLL-TRIGGERED PRODUCT IMAGE SCALE & ROTATION
    // ============================================================
    function initScrollCamera() {
        const productImages = $$('.product-section__image-wrap');

        function updateCamera() {
            productImages.forEach(wrap => {
                const rect = wrap.getBoundingClientRect();
                const progress = clamp(
                    (state.vh - rect.top) / (state.vh + rect.height),
                    0, 1
                );

                // Scale from 0.85 to 1 as it enters view
                const scale = mapRange(progress, 0, 0.6, 0.85, 1);
                // Slight rotation
                const rotate = mapRange(progress, 0, 1, -3, 0);
                // Opacity
                const opacity = mapRange(clamp(progress, 0, 0.4), 0, 0.4, 0, 1);

                wrap.style.transform = `scale(${clamp(scale, 0.85, 1)}) rotate(${rotate}deg)`;
                wrap.style.opacity = clamp(opacity, 0, 1);
            });
        }

        window.addEventListener('scroll', updateCamera, { passive: true });
    }

    // ============================================================
    // SCROLL INDICATOR HIDE
    // ============================================================
    function initScrollIndicator() {
        const indicator = $('#scrollIndicator');
        if (!indicator) return;

        window.addEventListener('scroll', () => {
            if (window.scrollY > 150) {
                indicator.classList.add('hidden');
            } else {
                indicator.classList.remove('hidden');
            }
        }, { passive: true });
    }

    // ============================================================
    // SMOOTH FLOAT ANIMATION FOR PRODUCT IMAGES
    // ============================================================
    function initFloatingImages() {
        const images = $$('.product-section__image img');
        images.forEach((img, index) => {
            img.style.animation = `float ${6 + index * 0.5}s ease-in-out infinite`;
            img.style.animationDelay = `${index * 0.3}s`;
        });
    }

    // ============================================================
    // ANIMATED COUNTER FOR PRICE (on scroll into view)
    // ============================================================
    function initPriceAnimation() {
        const prices = $$('.product-section__price');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const text = el.textContent;
                    const match = text.match(/([\$┬úΓé¼])?([\d,]+)/);

                    if (match) {
                        const symbol = match[1] || '';
                        const target = parseInt(match[2].replace(/,/g, ''));
                        animateValue(el, 0, target, 1500, symbol);
                    }

                    observer.unobserve(el);
                }
            });
        }, { threshold: 0.5 });

        prices.forEach(p => observer.observe(p));
    }

    function animateValue(el, start, end, duration, prefix = '') {
        const startTime = performance.now();

        function tick(now) {
            const elapsed = now - startTime;
            const progress = clamp(elapsed / duration, 0, 1);
            // Ease out cubic
            const ease = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + (end - start) * ease);

            el.textContent = `${prefix}${current.toLocaleString()}`;

            if (progress < 1) {
                requestAnimationFrame(tick);
            }
        }

        requestAnimationFrame(tick);
    }

    // ============================================================
    // MAGNETIC BUTTON EFFECT
    // ============================================================
    function initMagneticButtons() {
        if (state.isTouch) return;

        const buttons = $$('.btn--gold, .btn--primary');

        buttons.forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
            });

            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translate(0, 0)';
            });
        });
    }

    // ANIMATION FRAME LOOP
    // ============================================================
    function animationLoop() {
        updateCursor();
        state.raf = requestAnimationFrame(animationLoop);
    }

    // ============================================================
    // RESIZE HANDLER
    // ============================================================
    function initResize() {
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                state.vh = window.innerHeight;
                state.vw = window.innerWidth;
            }, 200);
        });
    }

    // ============================================================
    // INITIALIZE ALL
    // ============================================================
    function init() {
        initPreloader();
        initCursor();
        initNavigation();
        initParticles();
        initScrollReveal();
        initParallax();
        initProductTilt();
        initGallery();
        initForm();
        initScrollCamera();
        initScrollIndicator();
        initFloatingImages();
        initPriceAnimation();
        initMagneticButtons();

        initResize();

        // Start animation loop
        animationLoop();
    }

    // Wait for DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
