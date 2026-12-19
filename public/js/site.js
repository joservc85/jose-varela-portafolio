
(() => {
    'use strict';

    // Navegacion responsive
    const toggle = document.querySelector('.nav-toggle');
    const navigation = document.querySelector('.nav-links');

    if (toggle && navigation) {
        const closeMenu = () => {
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', toggle.dataset.openLabel);
            navigation.classList.remove('is-open');
        };

        toggle.addEventListener('click', () => {
            const expanded = toggle.getAttribute('aria-expanded') === 'true';

            toggle.setAttribute('aria-expanded', String(!expanded));
            toggle.setAttribute(
                'aria-label',
                expanded ? toggle.dataset.openLabel : toggle.dataset.closeLabel
            );

            navigation.classList.toggle('is-open', !expanded);
        });

        navigation.addEventListener('click', (event) => {
            if (event.target.closest('a')) closeMenu();
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeMenu();
        });

        document.addEventListener('click', (event) => {
            if (!navigation.contains(event.target) && !toggle.contains(event.target)) {
                closeMenu();
            }
        });
    }

    // Animaciones progresivas
    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    const revealElements = document.querySelectorAll('[data-reveal]');

    if (!reducedMotion && 'IntersectionObserver' in window && revealElements.length) {
        document.documentElement.classList.add('reveal-ready');

        const observer = new IntersectionObserver((entries, currentObserver) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    currentObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -35px 0px'
        });

        revealElements.forEach((element) => observer.observe(element));
    } else {
        revealElements.forEach((element) => {
            element.classList.add('is-visible');
        });
    }
})();