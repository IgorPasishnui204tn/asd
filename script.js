/* ─── PRICE CALCULATION ─── */

const basePrices = {
    material: { wood: 200, metal: 450, glass: 300, leather: 250, acrylic: 350 },
    size:     { small: 0, medium: 100, large: 250, custom: 400 },
    urgency:  { standard: 0, express: 300 }
};

let selectedMaterial = 'wood';
let selectedSize     = 'small';
let selectedUrgency  = 'standard';

function calcPrice() {
    const qty = parseInt(document.getElementById('f-qty')?.value || 1);
    const base = basePrices.material[selectedMaterial] +
                 basePrices.size[selectedSize] +
                 basePrices.urgency[selectedUrgency];
    const total = base * qty;
    return `от ${total} ₽`;
}

function updatePrice() {
    const p = calcPrice();
    const pp = document.getElementById('preview-price');
    const fp = document.getElementById('final-price');
    if (pp) pp.textContent = p;
    if (fp) fp.textContent = p;
}

/* ─── PILL SELECTOR ─── */

function initPills(groupId, key) {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.querySelectorAll('.pill').forEach(pill => {
        pill.addEventListener('click', () => {
            group.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            if (key === 'material') selectedMaterial = pill.dataset.val;
            if (key === 'size')     selectedSize     = pill.dataset.val;
            if (key === 'urgency')  selectedUrgency  = pill.dataset.val;
            updatePrice();
        });
    });
}

/* ─── QTY CONTROL ─── */

function changeQty(delta) {
    const input = document.getElementById('f-qty');
    if (!input) return;
    const newVal = Math.max(1, parseInt(input.value || 1) + delta);
    input.value = newVal;
    updatePrice();
}

/* ─── FILE UPLOAD ─── */

function handleFile(input) {
    const file = input.files[0];
    if (!file) return;
    const info = document.getElementById('file-info');
    if (!info) return;
    const sizeMB = (file.size / 1024 / 1024).toFixed(2);
    info.style.display = 'block';
    info.innerHTML = `✅ Файл загружен: <strong>${file.name}</strong> (${sizeMB} МБ)`;

    const area = document.getElementById('upload-area');
    if (area) {
        area.querySelector('.upload-icon').textContent = '✅';
        area.querySelector('.upload-text').textContent = file.name;
    }
}

/* ─── ORDER SUBMIT ─── */

function submitOrder() {
    const name  = document.getElementById('f-name')?.value.trim();
    const phone = document.getElementById('f-phone')?.value.trim();
    const type  = document.getElementById('f-type')?.value;

    if (!name || !phone) {
        alert('Пожалуйста, заполните имя и телефон.');
        return;
    }
    if (!type) {
        alert('Пожалуйста, выберите тип изделия.');
        return;
    }

    const form    = document.querySelector('.order-form');
    const success = document.getElementById('success-msg');
    if (form && success) {
        form.style.display    = 'none';
        success.style.display = 'block';
    }
}

/* ─── GALLERY FILTER ─── */

function filterGallery(cat, el) {
    if (el) {
        document.querySelectorAll('.sidebar .room').forEach(r => r.classList.remove('active-gallery-filter'));
        el.classList.add('active-gallery-filter');
    }

    document.querySelectorAll('.gallery-card').forEach(card => {
        if (cat === 'all' || card.dataset.cat === cat) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    });

    return false;
}

/* ─── DRAG & DROP ─── */

function initDropZone() {
    const area = document.getElementById('upload-area');
    if (!area) return;

    area.addEventListener('dragover', e => {
        e.preventDefault();
        area.style.borderColor = '#4a7aaa';
    });

    area.addEventListener('dragleave', () => {
        area.style.borderColor = '#333';
    });

    area.addEventListener('drop', e => {
        e.preventDefault();
        area.style.borderColor = '#333';
        const file = e.dataTransfer.files[0];
        if (file) {
            const input = document.getElementById('file-input');
            const dt = new DataTransfer();
            dt.items.add(file);
            input.files = dt.files;
            handleFile(input);
        }
    });
}

/* ─── SMOOTH SCROLL for anchor links ─── */

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

/* ─── INIT ─── */

document.addEventListener('DOMContentLoaded', () => {
    initPills('material-pills', 'material');
    initPills('size-pills',     'size');
    initPills('urgency-pills',  'urgency');
    initDropZone();
    updatePrice();

    /* pre-select type from URL param */
    const params = new URLSearchParams(location.search);
    const typeParam = params.get('type');
    const catParam  = params.get('cat');

    if (typeParam) {
        const sel = document.getElementById('f-type');
        if (sel) sel.value = typeParam;
    }

    if (catParam) {
        const matMap = { gifts: 'wood', wood: 'wood', metal: 'metal', glass: 'glass', leather: 'leather', acrylic: 'acrylic' };
        const mat = matMap[catParam];
        if (mat) {
            const pill = document.querySelector(`[data-val="${mat}"]`);
            if (pill) pill.click();
        }
    }
});
