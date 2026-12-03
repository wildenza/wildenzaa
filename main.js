const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const navLinks = document.querySelectorAll('.site-nav a');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function closeMenu() {
    if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
    if (siteNav) siteNav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
}

if (menuButton) menuButton.addEventListener('click', () => {
    const willOpen = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(willOpen));
    if (siteNav) siteNav.classList.toggle('is-open', willOpen);
    document.body.classList.toggle('menu-open', willOpen);
});

navLinks.forEach((link) => link.addEventListener('click', closeMenu));

window.addEventListener('resize', () => {
    if (window.innerWidth > 900) closeMenu();
});

function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
}

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const lightbox = document.getElementById('gallery-lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxTitle = document.getElementById('lightbox-title');
const lightboxCounter = document.getElementById('lightbox-counter');
const lightboxClose = document.querySelector('.lightbox-close');
const lightboxBackdrop = document.querySelector('.lightbox-backdrop');
const lightboxPrevious = document.querySelector('.lightbox-prev');
const lightboxNext = document.querySelector('.lightbox-next');
const galleryTriggers = Array.from(document.querySelectorAll('.gallery-trigger'));
let activeGallery = [];
let activeGalleryIndex = 0;
let lastGalleryTrigger = null;

function renderLightboxImage(animate) {
    const item = activeGallery[activeGalleryIndex];
    if (!item || !lightboxImage || !lightboxTitle || !lightboxCounter) return;

    lightboxImage.src = item.dataset.image;
    lightboxImage.alt = item.dataset.title;
    lightboxTitle.textContent = item.dataset.title;
    lightboxCounter.textContent = String(activeGalleryIndex + 1).padStart(2, '0') + ' / ' + String(activeGallery.length).padStart(2, '0');

    if (animate && window.gsap && !reduceMotion) {
        gsap.fromTo(lightboxImage, { autoAlpha: 0, scale: 0.985 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power2.out' });
    }
}

function openLightbox(trigger) {
    if (!lightbox) return;
    const galleryName = trigger.dataset.gallery;
    activeGallery = galleryTriggers.filter((item) => item.dataset.gallery === galleryName);
    activeGalleryIndex = activeGallery.indexOf(trigger);
    lastGalleryTrigger = trigger;
    renderLightboxImage(false);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');

    if (window.gsap && !reduceMotion) {
        gsap.fromTo(lightbox, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
        gsap.fromTo('.lightbox-panel', { y: 24, scale: 0.98 }, { y: 0, scale: 1, duration: 0.45, ease: 'power3.out' });
    }

    window.setTimeout(() => lightboxClose && lightboxClose.focus(), 50);
}

function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;

    const finishClose = () => {
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('lightbox-open');
        if (window.gsap) {
            gsap.set(lightbox, { clearProps: 'all' });
            gsap.set('.lightbox-panel', { clearProps: 'all' });
        }
        if (lastGalleryTrigger) lastGalleryTrigger.focus();
    };

    if (window.gsap && !reduceMotion) {
        gsap.to(lightbox, { autoAlpha: 0, duration: 0.25, ease: 'power2.in', onComplete: finishClose });
    } else {
        finishClose();
    }
}

function changeLightboxImage(direction) {
    if (!activeGallery.length) return;
    activeGalleryIndex = (activeGalleryIndex + direction + activeGallery.length) % activeGallery.length;
    renderLightboxImage(true);
}

galleryTriggers.forEach((trigger) => trigger.addEventListener('click', () => openLightbox(trigger)));
if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
if (lightboxPrevious) lightboxPrevious.addEventListener('click', () => changeLightboxImage(-1));
if (lightboxNext) lightboxNext.addEventListener('click', () => changeLightboxImage(1));

document.addEventListener('keydown', (event) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') changeLightboxImage(-1);
    if (event.key === 'ArrowRight') changeLightboxImage(1);
});

if (window.gsap && window.ScrollTrigger && !reduceMotion) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.set('.scroll-progress', { scaleX: 0 });
    gsap.to('.scroll-progress', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2
        }
    });

    const heroTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTimeline
        .from('.site-header', { y: -24, autoAlpha: 0, duration: 0.7 })
        .from('.wordmark-letter', { yPercent: 115, rotate: 2, autoAlpha: 0, duration: 1.1, stagger: 0.055 }, '-=0.35')
        .from('.hero h1', { y: 54, autoAlpha: 0, duration: 1 }, '-=0.55')
        .from('.hero-intro', { y: 24, autoAlpha: 0, duration: 0.7 }, '-=0.55')
        .from('.hero-actions', { y: 18, autoAlpha: 0, duration: 0.6 }, '-=0.45')
        .from('.hero-image-wrap', { clipPath: 'inset(100% 0 0 0)', duration: 1.25 }, '-=1.25')
        .from('.image-note', { y: 12, autoAlpha: 0, duration: 0.5 }, '-=0.35');

    const roleWords = gsap.utils.toArray('.role-word');
    if (roleWords.length > 1) {
        gsap.set(roleWords, { autoAlpha: 0, y: 8 });
        gsap.set(roleWords[0], { autoAlpha: 1, y: 0 });

        const roleCycleTimeline = gsap.timeline({ repeat: -1, delay: 1.5 });
        const roleDwell = 1.65;
        const roleTransition = 0.55;

        roleWords.forEach((word, index) => {
            const nextWord = roleWords[(index + 1) % roleWords.length];
            const transitionStart = (index * (roleDwell + roleTransition)) + roleDwell;

            roleCycleTimeline
                .to(word, { autoAlpha: 0, y: -8, duration: roleTransition, ease: 'power2.inOut' }, transitionStart)
                .fromTo(nextWord,
                    { autoAlpha: 0, y: 8 },
                    { autoAlpha: 1, y: 0, duration: roleTransition, ease: 'power2.inOut', immediateRender: false },
                    transitionStart
                );
        });
    }

    gsap.to('.hero-wordmark-inner', {
        xPercent: 5,
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1
        }
    });

    gsap.to('.hero-image-wrap img', {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1
        }
    });

    gsap.utils.toArray('[data-reveal]').forEach((element) => {
        gsap.from(element, {
            y: 42,
            autoAlpha: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: element,
                start: 'top 86%',
                once: true
            }
        });
    });

    gsap.utils.toArray('.project-card').forEach((card) => {
        gsap.from(card, {
            y: 70,
            autoAlpha: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                once: true
            }
        });
    });

    ScrollTrigger.batch('.gallery-item', {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => gsap.fromTo(batch,
            { y: 58, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.85, stagger: 0.1, ease: 'power3.out', overwrite: true }
        )
    });

    gsap.utils.toArray('.gallery-image img').forEach((image) => {
        gsap.to(image, {
            yPercent: 7,
            ease: 'none',
            scrollTrigger: {
                trigger: image,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.2
            }
        });
    });

    const motionMedia = gsap.matchMedia();
    motionMedia.add('(min-width: 901px)', () => {
        const horizontalSections = [
            { section: '.isometric-showcase', track: '.iso-track' },
            { section: '.prints-showcase', track: '.prints-track' }
        ];
        const horizontalTweens = [];

        horizontalSections.forEach((config) => {
            const section = document.querySelector(config.section);
            const track = document.querySelector(config.track);
            if (!section || !track) return;

            const travelDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + (window.innerWidth * 0.08));
            horizontalTweens.push(gsap.to(track, {
                x: () => -travelDistance(),
                ease: 'none',
                scrollTrigger: {
                    trigger: section,
                    start: 'top top',
                    end: () => '+=' + travelDistance(),
                    pin: true,
                    scrub: 1,
                    anticipatePin: 1,
                    invalidateOnRefresh: true
                }
            }));
        });

        return () => {
            horizontalTweens.forEach((tween) => tween.kill());
            gsap.set(['.iso-track', '.prints-track'], { clearProps: 'transform' });
        };
    });

    gsap.from('.iso-card', {
        y: 45,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.isometric-showcase',
            start: 'top 75%',
            once: true
        }
    });

    gsap.from('.print-card', {
        y: 45,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.prints-showcase',
            start: 'top 75%',
            once: true
        }
    });

    gsap.fromTo('.timeline-line',
        { scaleY: 0 },
        {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
                trigger: '.timeline',
                start: 'top 72%',
                end: 'bottom 72%',
                scrub: 0.6
            }
        }
    );

    gsap.utils.toArray('.timeline-item').forEach((item) => {
        gsap.from(item, {
            x: 36,
            autoAlpha: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: item,
                start: 'top 80%',
                once: true
            }
        });
    });

    ScrollTrigger.refresh();
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
