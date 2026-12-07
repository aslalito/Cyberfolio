// Générateur de mots de passe (generateur.html)
// Le hasard vient de crypto.getRandomValues (cryptographique), jamais de Math.random.

const SETS = {
    lower: 'abcdefghijklmnopqrstuvwxyz',
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    digits: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{};:,.?/'
};

const output = document.getElementById('gen-output');
const lengthInput = document.getElementById('gen-length');
const lengthValue = document.getElementById('gen-length-value');
const meter = document.getElementById('gen-meter');
const strengthText = document.getElementById('gen-strength-text');
const copyStatus = document.getElementById('gen-copy-status');
const options = {
    lower: document.getElementById('opt-lower'),
    upper: document.getElementById('opt-upper'),
    digits: document.getElementById('opt-digits'),
    symbols: document.getElementById('opt-symbols')
};

// Entier aléatoire entre 0 et max-1, sans biais (rejet des valeurs du « reste »)
function randomIndex(max) {
    const limit = Math.floor(0x100000000 / max) * max;
    const buffer = new Uint32Array(1);
    do {
        crypto.getRandomValues(buffer);
    } while (buffer[0] >= limit);
    return buffer[0] % max;
}

function buildPool() {
    let pool = '';
    Object.keys(options).forEach(function (key) {
        if (options[key].checked) {
            pool += SETS[key];
        }
    });
    return pool;
}

// Textes en français ou en anglais selon la langue de la page (<html lang="...">)
const TEXTS = {
    fr: {
        levels: ['Très faible', 'Faible', 'Correct', 'Fort', 'Très fort'],
        empty: 'Cochez au moins un type de caractères.',
        entropy: function (bits) { return ': environ ' + bits + ' bits d\'entropie'; },
        copied: 'Copié dans le presse-papiers.',
        copyFailed: 'Copie impossible: sélectionnez le mot de passe à la main.'
    },
    en: {
        levels: ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'],
        empty: 'Tick at least one character type.',
        entropy: function (bits) { return ': about ' + bits + ' bits of entropy'; },
        copied: 'Copied to the clipboard.',
        copyFailed: 'Copy failed: select the password by hand.'
    }
};
const T = document.documentElement.lang === 'en' ? TEXTS.en : TEXTS.fr;

function describe(bits) {
    if (bits < 40) return T.levels[0];
    if (bits < 60) return T.levels[1];
    if (bits < 80) return T.levels[2];
    if (bits < 100) return T.levels[3];
    return T.levels[4];
}

function generate() {
    const pool = buildPool();
    copyStatus.textContent = '';

    if (pool === '') {
        output.textContent = '';
        meter.value = 0;
        strengthText.textContent = T.empty;
        return;
    }

    const length = Number(lengthInput.value);
    let password = '';
    for (let i = 0; i < length; i++) {
        password += pool[randomIndex(pool.length)];
    }

    // textContent et pas innerHTML: le mot de passe n'est jamais interprété comme du HTML
    output.textContent = password;

    const bits = Math.round(length * Math.log2(pool.length));
    meter.value = Math.min(bits, 128);
    strengthText.textContent = describe(bits) + T.entropy(bits);
}

lengthInput.addEventListener('input', function () {
    lengthValue.textContent = lengthInput.value;
    generate();
});

Object.keys(options).forEach(function (key) {
    options[key].addEventListener('change', generate);
});

document.getElementById('gen-new').addEventListener('click', generate);

document.getElementById('gen-copy').addEventListener('click', function () {
    const password = output.textContent;
    if (password === '') return;

    navigator.clipboard.writeText(password).then(function () {
        copyStatus.textContent = T.copied;
    }, function () {
        copyStatus.textContent = T.copyFailed;
    });
});

generate();
