document.documentElement.classList.add('js'); // Le CSS ne cache le menu mobile que si le JavaScript fonctionne

const toggle = document.getElementById('menu-toggle');
const nav = document.getElementById('main-nav');

toggle.addEventListener('click', function () {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen);
});

const filterButtons = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.card');

filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
        const filter = button.dataset.filter;

        filterButtons.forEach(function (b) {
            b.classList.remove('active');
            b.setAttribute('aria-pressed', 'false'); // Met à jour l'état pour les lecteurs d'écran
        });
        button.classList.add('active');
        button.setAttribute('aria-pressed', 'true'); // Ce filtre est maintenant actif

        cards.forEach(function (card) {
            if (filter === 'all' || card.dataset.category === filter) {
                card.hidden = false;
            } else {
                card.hidden = true;
            }
        });
    });
});

