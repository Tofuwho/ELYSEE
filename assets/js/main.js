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

    // ============================================================
    // PRODUCT VIEWER ΓÇö DATA
    // ============================================================
    const PRODUCT_DATA = {
        watch: {
            label: 'Precision Timepiece',
            name: 'Chronos Sovereign',
            src: 'assets/images/watch.jpg',
            alt: 'Chronos Sovereign luxury chronograph watch',
            defaultDesc: 'Drag left or right to explore every angle of this 312-component masterpiece.',
            components: [
                {
                    id: 'sapphire', name: 'Sapphire Crystal',
                    shortDesc: '10├ù harder than mineral glass',
                    fullDesc: 'Double-domed anti-reflective sapphire with inner & outer multi-layer coatings. Virtually unscratchable at 9H Mohs hardness.',
                    pos: { x: 50, y: 12 }, color: '#A8D8EA'
                },
                {
                    id: 'movement', name: 'Swiss Movement',
                    shortDesc: 'Cal. EL-1 ΓÇö 312 components',
                    fullDesc: 'Self-winding COSC-certified caliber with 72-hour power reserve, 28,800 vph, and Geneva-stripe finishing on every bridge and plate.',
                    pos: { x: 82, y: 22 }, color: '#F7DC6F'
                },
                {
                    id: 'rotor', name: '22K Gold Rotor',
                    shortDesc: 'Bilateral automatic winding',
                    fullDesc: 'Solid 22-karat gold bidirectional rotor, hand-engraved with the ├ëLYS├ëE crest and oscillating on ceramic ball bearings.',
                    pos: { x: 82, y: 76 }, color: '#D4AC0D'
                },
                {
                    id: 'case', name: '18K Gold Case',
                    shortDesc: 'Grade-5 titanium composite',
                    fullDesc: '42mm case forged from 18-karat rose gold and grade-5 titanium. Each requires 200+ hours of hand-finishing in our Geneva atelier.',
                    pos: { x: 18, y: 76 }, color: '#C8956C'
                },
                {
                    id: 'bracelet', name: 'Artisan Bracelet',
                    shortDesc: 'Hand-linked gold bracelet',
                    fullDesc: 'Interlocking polished and brushed gold links, each individually chamfered by hand. Features a concealed double-deployment clasp.',
                    pos: { x: 18, y: 22 }, color: '#E8C880'
                }
            ]
        },
        perfume: {
            label: 'Designer Fragrance',
            name: 'Aura Noire',
            src: 'assets/images/perfume.jpg',
            alt: 'Aura Noire luxury designer perfume',
            defaultDesc: 'Drag left or right to discover the architecture of this olfactory masterpiece.',
            components: [
                {
                    id: 'cap', name: 'Obsidian Cap',
                    shortDesc: 'Machined black crystal glass',
                    fullDesc: 'Solid black crystal glass machined to a perfect hemisphere, engraved with the Aura Noire constellation motif in 24K gold ink.',
                    pos: { x: 50, y: 12 }, color: '#9090B8'
                },
                {
                    id: 'atomizer', name: 'Gold Atomizer',
                    shortDesc: '18K gold-plated mechanism',
                    fullDesc: 'Swiss-engineered pump atomizer plated in 18-karat gold, producing a consistent 0.1ml mist per actuation for optimal fragrance dispersal.',
                    pos: { x: 82, y: 22 }, color: '#D4AC0D'
                },
                {
                    id: 'bottle', name: 'Hand-Blown Bottle',
                    shortDesc: 'Venetian Murano glass',
                    fullDesc: 'Each bottle is individually hand-blown by Murano artisans in Venice. Minor shape variations make every piece uniquely yours.',
                    pos: { x: 82, y: 76 }, color: '#9E8AC8'
                },
                {
                    id: 'liquid', name: 'Fragrance Composition',
                    shortDesc: '30% concentration EDP',
                    fullDesc: 'Calabrian bergamot & black pepper open into Turkish rose absolute and Laotian oud. Base: aged Indian sandalwood and Venezuelan tonka bean.',
                    pos: { x: 18, y: 76 }, color: '#C8956C'
                },
                {
                    id: 'box', name: 'Lacquered Box',
                    shortDesc: 'Hand-lacquered paulownia wood',
                    fullDesc: 'Japanese paulownia wood hand-lacquered in 12 layers and lined with black suede silk. Each presentation box takes 3 weeks to complete.',
                    pos: { x: 18, y: 22 }, color: '#8B6048'
                }
            ]
        },
        headphones: {
            label: 'Premium Audio',
            name: 'Sonix Elara',
            src: 'assets/images/headphones.jpg',
            alt: 'Sonix Elara premium wireless headphones',
            defaultDesc: 'Drag left or right to reveal the engineering behind sonic perfection.',
            components: [
                {
                    id: 'headband', name: 'Titanium Headband',
                    shortDesc: 'Aerospace-grade titanium alloy',
                    fullDesc: 'Single-arc aerospace titanium that flexes to any head shape and returns to original form. Wrapped in hand-stitched Italian leather.',
                    pos: { x: 50, y: 12 }, color: '#C0C0C8'
                },
                {
                    id: 'driver', name: 'Beryllium Driver',
                    shortDesc: '50mm ΓÇö 5Hz to 52kHz',
                    fullDesc: 'Custom 50mm beryllium-diaphragm dynamic driver ΓÇö the same material used in concert hall speakers. Breathtaking clarity across the full spectrum.',
                    pos: { x: 82, y: 22 }, color: '#88C8E8'
                },
                {
                    id: 'anc', name: 'Hybrid ANC Module',
                    shortDesc: '11 microphones, ΓêÆ42dB',
                    fullDesc: 'Adaptive Hybrid ANC with 6 feedforward + 5 feedback microphones achieving ΓêÆ42dB reduction from 20HzΓÇô8kHz. Includes Transparency Mode.',
                    pos: { x: 82, y: 76 }, color: '#78C898'
                },
                {
                    id: 'cushion', name: 'Lambskin Cushion',
                    shortDesc: 'Italian lambskin + memory foam',
                    fullDesc: 'Ear cushions in Italian lambskin over a 3-layer memory foam system: hard outer support, medium transition, and ultra-soft inner contact layer.',
                    pos: { x: 18, y: 76 }, color: '#D4A090'
                },
                {
                    id: 'battery', name: 'Battery & Charging',
                    shortDesc: '40hr wireless, quick charge',
                    fullDesc: '2,000mAh lithium-polymer with Qualcomm Quick Charge 3.0. Just 10 minutes of charge delivers 3 hours of playback. Wireless charging compatible.',
                    pos: { x: 18, y: 22 }, color: '#E8D048'
                }
            ]
        }
    };

    // ============================================================
    // PRODUCT VIEWER ΓÇö LOGIC
    // ============================================================
    function initProductViewer() {
        const modal       = document.getElementById('viewerModal');
        if (!modal) return;

        const overlay      = document.getElementById('viewerOverlay');
        const closeBtn     = document.getElementById('viewerClose');
        const tab360El     = document.getElementById('tab360');
        const tabExplEl    = document.getElementById('tabExploded');
        const section360   = document.getElementById('section360');
        const sectionExpl  = document.getElementById('sectionExploded');
        const img360front  = document.getElementById('img360front');
        const img360back   = document.getElementById('img360back');
        const imgExploded  = document.getElementById('imgExploded');
        const card360      = document.getElementById('card360');
        const glare360     = document.getElementById('glare360');
        const arc360       = document.getElementById('arc360');
        const dragHint     = document.getElementById('dragHint');
        const angleLbl     = document.getElementById('angleDisplay');
        const stage360     = document.getElementById('stage360');
        const viewerCat    = document.getElementById('viewerCategory');
        const viewerTtl    = document.getElementById('viewerTitle');
        const viewerDesc   = document.getElementById('viewerDesc');
        const explArena    = document.getElementById('explodedArena');
        const explParts    = document.getElementById('explodedParts');
        const explSvg      = document.getElementById('explodedSvg');

        // ΓöÇΓöÇ Internal state ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
        let product      = null;
        let view         = '360';
        let rotAngle     = 0;
        let rotVel       = 0;
        let dragging     = false;
        let dragX0       = 0;
        let dragA0       = 0;
        let prevX        = 0;
        let prevT        = 0;
        let autoSpin     = true;
        let autoTimer    = null;
        let hintGone     = false;
        let rafId        = null;
        let activeChip   = null;

        // ΓöÇΓöÇ Helpers ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
        function norm(a) { return ((a % 360) + 360) % 360; }

        // ΓöÇΓöÇ Open / Close ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
        function open(key) {
            const d = PRODUCT_DATA[key];
            if (!d) return;
            product = key; view = '360';
            rotAngle = 0; rotVel = 0;
            autoSpin = true; hintGone = false; activeChip = null;

            viewerCat.textContent = d.label;
            viewerTtl.textContent = d.name;
            viewerDesc.textContent = d.defaultDesc;

            img360front.src  = img360back.src  = d.src;
            img360front.alt  = img360back.alt  = d.alt;
            imgExploded.src  = d.src;
            imgExploded.alt  = d.alt;

            tab360El.classList.add('viewer-tab--active');
            tabExplEl.classList.remove('viewer-tab--active');
            section360.style.display  = '';
            sectionExpl.style.display = 'none';

            if (dragHint) dragHint.classList.remove('hidden');
            modal.classList.add('open');
            document.body.style.overflow = 'hidden';
            startLoop();
        }

        function close() {
            modal.classList.remove('open');
            document.body.style.overflow = '';
            stopLoop();
            if (explParts) explParts.innerHTML = '';
            if (explSvg)   explSvg.innerHTML   = '';
            activeChip = null;
        }

        // ΓöÇΓöÇ Tab switching ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
        function switchView(v) {
            view = v;
            if (v === '360') {
                section360.style.display  = '';
                sectionExpl.style.display = 'none';
                viewerDesc.textContent = PRODUCT_DATA[product]?.defaultDesc || '';
                startLoop();
            } else {
                section360.style.display  = 'none';
                sectionExpl.style.display = '';
                viewerDesc.textContent = 'Hover a component to discover its specifications.';
                stopLoop();
                requestAnimationFrame(buildExploded);
            }
        }

        tab360El.addEventListener('click', () => {
            if (view === '360') return;
            tab360El.classList.add('viewer-tab--active');
            tabExplEl.classList.remove('viewer-tab--active');
            switchView('360');
        });

        tabExplEl.addEventListener('click', () => {
            if (view === 'exploded') return;
            tabExplEl.classList.add('viewer-tab--active');
            tab360El.classList.remove('viewer-tab--active');
            switchView('exploded');
        });

        // ΓöÇΓöÇ 360┬░ rotation loop ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
        function startLoop() {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(loop);
        }

        function stopLoop() {
            if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
            clearTimeout(autoTimer);
        }

        function loop() {
            if (!dragging) {
                if (autoSpin) {
                    rotAngle += 0.22;
                } else {
                    rotVel   *= 0.92;
                    rotAngle += rotVel;
                    if (Math.abs(rotVel) < 0.06) scheduleResume();
                }
            }
            rotAngle = norm(rotAngle);

            if (card360) card360.style.transform = `rotateY(${rotAngle}deg)`;

            // Dynamic glare ΓÇö peaks at ~40-140┬░ cycle
            if (glare360) {
                const t   = (rotAngle % 180) / 180;
                const g   = Math.sin(t * Math.PI);
                const deg = 80 + t * 70;
                glare360.style.background =
                    `linear-gradient(${deg}deg, rgba(255,255,255,${(g*0.22).toFixed(2)}) 0%, transparent 55%)`;
            }

            if (angleLbl) angleLbl.textContent = `${Math.round(rotAngle)}┬░`;
            drawArc(rotAngle);
            rafId = requestAnimationFrame(loop);
        }

        function scheduleResume() {
            clearTimeout(autoTimer);
            autoTimer = setTimeout(() => { if (!dragging) autoSpin = true; }, 2800);
        }

        // ΓöÇΓöÇ Drag ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
        if (stage360) {
            stage360.addEventListener('mousedown', onStart);
            document.addEventListener('mousemove',  onMove);
            document.addEventListener('mouseup',    onEnd);
            stage360.addEventListener('touchstart',  e => onStart({ clientX: e.touches[0].clientX }), { passive: true });
            document.addEventListener('touchmove',   e => { if (dragging) onMove({ clientX: e.touches[0].clientX }); }, { passive: true });
            document.addEventListener('touchend',    onEnd);
        }

        function onStart(e) {
            if (!modal.classList.contains('open') || view !== '360') return;
            dragging = true;
            dragX0   = e.clientX;
            dragA0   = rotAngle;
            prevX    = e.clientX;
            prevT    = performance.now();
            rotVel   = 0;
            autoSpin = false;
            clearTimeout(autoTimer);
            if (!hintGone && dragHint) { hintGone = true; dragHint.classList.add('hidden'); }
        }

        function onMove(e) {
            if (!dragging) return;
            const dx  = e.clientX - dragX0;
            rotAngle  = dragA0 + dx * 0.44;
            const now = performance.now();
            const dt  = now - prevT;
            if (dt > 0) rotVel = lerp(rotVel, (e.clientX - prevX) * 0.44 / (dt / 16), 0.35);
            prevX = e.clientX;
            prevT = now;
        }

        function onEnd() {
            if (!dragging) return;
            dragging = false;
            scheduleResume();
        }

        // ΓöÇΓöÇ Arc canvas ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
        function drawArc(angle) {
            if (!arc360) return;
            const ctx = arc360.getContext('2d');
            const W = arc360.width;
            const H = arc360.height;
            ctx.clearRect(0, 0, W, H);

            const cx = W / 2, cy = H * 0.75, rx = W * 0.43, ry = H * 0.52;
            const start = -Math.PI / 2;
            const end   = start + (angle / 360) * Math.PI * 2;

            // Track
            ctx.beginPath();
            ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255,255,255,0.07)';
            ctx.lineWidth   = 1.5;
            ctx.stroke();

            // Progress
            ctx.beginPath();
            ctx.ellipse(cx, cy, rx, ry, 0, start, end);
            const grad = ctx.createLinearGradient(0, 0, W, 0);
            grad.addColorStop(0, 'rgba(212,175,55,0.15)');
            grad.addColorStop(1, 'rgba(212,175,55,0.8)');
            ctx.strokeStyle = grad;
            ctx.lineWidth   = 2.5;
            ctx.stroke();

            // Dot
            const dx = cx + rx * Math.cos(end);
            const dy = cy + ry * Math.sin(end);
            ctx.beginPath(); ctx.arc(dx, dy, 8, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(212,175,55,0.18)'; ctx.fill();
            ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(212,175,55,0.95)'; ctx.fill();
        }

        // ΓöÇΓöÇ Exploded view builder ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
        function buildExploded() {
            if (!product || !explParts || !explSvg || !explArena) return;
            const d = PRODUCT_DATA[product];
            if (!d) return;

            explParts.innerHTML = '';
            explSvg.innerHTML   = '';
            activeChip = null;

            const W  = explArena.offsetWidth  || 800;
            const H  = explArena.offsetHeight || 420;
            const cx = W / 2;
            const cy = H / 2;
            const IR = 90; // image radius for line endpoint

            const meta = [];

            d.components.forEach((comp, i) => {
                const chipX = (comp.pos.x / 100) * W;
                const chipY = (comp.pos.y / 100) * H;

                const chip = document.createElement('div');
                chip.className = 'exploded-chip';
                chip.dataset.compId = comp.id;
                chip.style.left = `${chipX}px`;
                chip.style.top  = `${chipY}px`;
                chip.style.setProperty('--chip-color', comp.color);
                chip.innerHTML = `
                    <div class="chip-accent" style="background:${comp.color}"></div>
                    <div class="chip-name">${comp.name}</div>
                    <div class="chip-short">${comp.shortDesc}</div>
                    <div class="chip-full">${comp.fullDesc}</div>
                `;

                chip.addEventListener('mouseenter', () => activateChip(chip, comp, false));
                chip.addEventListener('mouseleave', () => {
                    if (activeChip === chip && !chip.classList.contains('pinned')) {
                        chip.classList.remove('active');
                        setSvgLine(comp.id, false);
                        activeChip = null;
                        viewerDesc.textContent = 'Hover a component to discover its specifications.';
                    }
                });
                chip.addEventListener('click', () => {
                    if (chip.classList.contains('pinned')) {
                        chip.classList.remove('active', 'pinned');
                        setSvgLine(comp.id, false);
                        activeChip = null;
                        viewerDesc.textContent = 'Hover a component to discover its specifications.';
                    } else {
                        if (activeChip && activeChip !== chip) {
                            activeChip.classList.remove('active', 'pinned');
                            setSvgLine(activeChip.dataset.compId, false);
                        }
                        chip.classList.add('active', 'pinned');
                        activeChip = chip;
                        viewerDesc.textContent = comp.fullDesc;
                        setSvgLine(comp.id, true);
                    }
                });

                explParts.appendChild(chip);
                setTimeout(() => chip.classList.add('visible'), i * 130 + 80);
                meta.push({ comp, chipX, chipY });
            });

            // Draw SVG lines
            meta.forEach(({ comp, chipX, chipY }) => {
                const dx   = chipX - cx;
                const dy   = chipY - cy;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const ex   = cx + (dx / dist) * IR;
                const ey   = cy + (dy / dist) * IR;

                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', chipX.toFixed(1));
                line.setAttribute('y1', chipY.toFixed(1));
                line.setAttribute('x2', ex.toFixed(1));
                line.setAttribute('y2', ey.toFixed(1));
                line.setAttribute('data-comp', comp.id);
                line.classList.add('exploded-line');
                explSvg.appendChild(line);

                const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                dot.setAttribute('cx', ex.toFixed(1));
                dot.setAttribute('cy', ey.toFixed(1));
                dot.setAttribute('r', '3.5');
                dot.setAttribute('data-comp-dot', comp.id);
                dot.classList.add('exploded-dot');
                dot.style.fill    = comp.color;
                dot.style.opacity = '0.45';
                explSvg.appendChild(dot);
            });
        }

        function activateChip(chip, comp, pin) {
            if (activeChip && activeChip !== chip) {
                activeChip.classList.remove('active', 'pinned');
                setSvgLine(activeChip.dataset.compId, false);
            }
            chip.classList.add('active');
            if (pin) chip.classList.add('pinned');
            activeChip = chip;
            viewerDesc.textContent = comp.fullDesc;
            setSvgLine(comp.id, true);
        }

        function setSvgLine(id, on) {
            const l = explSvg?.querySelector(`[data-comp="${id}"]`);
            if (l) l.classList.toggle('active', on);
            const dot = explSvg?.querySelector(`[data-comp-dot="${id}"]`);
            if (dot) dot.style.opacity = on ? '1' : '0.45';
        }

        // ΓöÇΓöÇ Close handlers ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
        closeBtn?.addEventListener('click', close);
        overlay?.addEventListener('click',  close);
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && modal.classList.contains('open')) close();
        });

        // ΓöÇΓöÇ Wire product buttons & image wraps ΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇΓöÇ
        document.querySelectorAll('[data-product-view]').forEach(btn => {
            btn.addEventListener('click', e => {
                e.preventDefault();
                e.stopPropagation();
                open(btn.dataset.productView);
            });
        });

        document.querySelectorAll('[data-product-wrap]').forEach(wrap => {
            wrap.addEventListener('click', () => open(wrap.dataset.productWrap));
        });
    }

    // ============================================================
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
        initProductViewer();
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
