const packages = {
    cosmetic: {
        title: 'Косметичний ремонт',
        term: 'від 3 тижнів',
        price: 4200,
        desc: 'Швидке оновлення житла без перепланування та заміни інженерних мереж.',
        items: [
            'Демонтаж старих покриттів',
            'Шпаклювання та фарбування стін',
            'Укладання ламінату й плінтусів',
            'Монтаж розеток, вимикачів і світильників'
        ]
    },
    capital: {
        title: 'Капітальний ремонт',
        term: 'від 7 тижнів',
        price: 7500,
        desc: 'Повний комплекс робіт від чорнового вирівнювання до чистового оздоблення.',
        items: [
            'Розведення електрики та сантехніки',
            'Стяжка підлоги й машинна штукатурка',
            'Укладання плитки у санвузлах',
            'Чистове оздоблення стін, стель і підлоги'
        ]
    },
    design: {
        title: 'Дизайнерський ремонт',
        term: 'від 11 тижнів',
        price: 11200,
        desc: 'Реалізація складних інтер’єрних рішень за робочими кресленнями та візуалізаціями.',
        items: [
            'Складне трекове та приховане освітлення',
            'Декоративна штукатурка та панелі',
            'Монтаж дверей прихованого монтажу',
            'Авторський нагляд і повна комплектація'
        ]
    }
};

const projects = [
    { id: 1, type: 'studio', title: 'ЖК «Файна Таун» — Студія', area: '34 м²', budget: '265 000 ₴', term: '6 тижнів', style: 'Скандинавський мінімалізм', badge: 'Капітальний' },
    { id: 2, type: '1room', title: 'ЖК «Республіка» — 1-кімнатна', area: '46 м²', budget: '380 000 ₴', term: '8 тижнів', style: 'Сучасна класика', badge: 'Капітальний' },
    { id: 3, type: '2room', title: 'ЖК «Варшавський» — 2-кімнатна', area: '68 м²', budget: '740 000 ₴', term: '12 тижнів', style: 'Джапанді з трековим світлом', badge: 'Дизайнерський' },
    { id: 4, type: '1room', title: 'Вторинний фонд, Оболонь', area: '39 м²', budget: '185 000 ₴', term: '4 тижні', style: 'Оновлення під оренду', badge: 'Косметичний' },
    { id: 5, type: '2room', title: 'ЖК «Нова Англія» — 2-кімнатна', area: '61 м²', budget: '495 000 ₴', term: '9 тижнів', style: 'Теплий модерн', badge: 'Капітальний' },
    { id: 6, type: 'studio', title: 'ЖК «Comfort Town» — Смарт', area: '29 м²', budget: '310 000 ₴', term: '7 тижнів', style: 'Лофт із антресоллю', badge: 'Дизайнерський' }
];

const faqItems = [
    { q: 'Чи змінюється вартість після підписання договору?', a: 'Ні. Якщо ви не додаєте нові види робіт поза затвердженим кошторисом, фінальна сума залишається незмінною.' },
    { q: 'Як відбувається оплата робіт?', a: 'Поетапно за фактом виконання: чорновий етап, інженерія, плитка та чистове оздоблення. Без 100% передоплати.' },
    { q: 'Хто закуповує чорнові та чистові матеріали?', a: 'За бажанням ми беремо комплектацію на себе зі знижками від партнерів і надаємо всі чеки в звітах.' },
    { q: 'Яку гарантію ви надаєте?', a: 'Надаємо офіційну гарантію 3 роки на всі виконані будівельно-монтажні та інженерні роботи.' }
];

const CALC_STORAGE_KEY = 'nordicbuild_calc';

// Мобільне меню
document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('mobileMenu').classList.toggle('is-hidden');
});

// Вкладки пакетів ремонту
let currentPkg = 'cosmetic';

function showPackage(key) {
    currentPkg = key;
    const pkg = packages[key];
    document.getElementById('pkgTitle').textContent = pkg.title;
    document.getElementById('pkgTerm').textContent = pkg.term;
    document.getElementById('pkgDesc').textContent = pkg.desc;
    document.getElementById('pkgPrice').textContent = `${pkg.price.toLocaleString('uk-UA')} ₴/м²`;

    const listEl = document.getElementById('pkgList');
    listEl.innerHTML = '';
    pkg.items.forEach(text => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="pkg-check">&#10003;</span><span>${text}</span>`;
        listEl.appendChild(li);
    });

    document.querySelectorAll('#packageTabs .tab-btn').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.pkg === key);
    });
}

document.getElementById('packageTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (btn) showPackage(btn.dataset.pkg);
});

document.getElementById('applyPkgBtn').addEventListener('click', () => {
    calcPkg.value = String(packages[currentPkg].price);
    recalcEstimate();
});

// Калькулятор зі збереженням стану
const areaRange = document.getElementById('areaRange');
const areaInput = document.getElementById('areaInput');
const calcPkg = document.getElementById('calcPkg');
const optDesign = document.getElementById('optDesign');
const optFloor = document.getElementById('optFloor');
const optMaterials = document.getElementById('optMaterials');
const propGroup = document.getElementById('propGroup');

let propType = 'new';

function formatMoney(num) {
    return `${Math.round(num).toLocaleString('uk-UA')} ₴`;
}

function saveCalcState() {
    try {
        localStorage.setItem(CALC_STORAGE_KEY, JSON.stringify({
            area: areaInput.value,
            propType,
            pkgRate: calcPkg.value,
            design: optDesign.checked,
            floor: optFloor.checked,
            materials: optMaterials.checked
        }));
    } catch {
        // сховище може бути вимкнене в приватному режимі
    }
}

function restoreCalcState() {
    try {
        const raw = localStorage.getItem(CALC_STORAGE_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);

        if (saved.area) {
            areaInput.value = saved.area;
            areaRange.value = saved.area;
        }
        if (saved.propType === 'old' || saved.propType === 'new') {
            propType = saved.propType;
            propGroup.querySelectorAll('.prop-btn').forEach(b => {
                b.classList.toggle('is-active', b.dataset.prop === propType);
            });
        }
        if (saved.pkgRate) calcPkg.value = saved.pkgRate;
        optDesign.checked = Boolean(saved.design);
        optFloor.checked = Boolean(saved.floor);
        optMaterials.checked = Boolean(saved.materials);
    } catch {
        // ігноруємо пошкоджені дані
    }
}

function recalcEstimate() {
    const area = Math.min(200, Math.max(20, Number(areaInput.value) || 20));
    const rate = Number(calcPkg.value);
    const mult = propType === 'old' ? 1.15 : 1;
    const baseCost = area * rate * mult;

    let extras = 0;
    if (optDesign.checked) extras += area * 950;
    if (optFloor.checked) extras += 18000;
    if (optMaterials.checked) extras += baseCost * 0.35;

    const total = baseCost + extras;
    const perSqm = total / area;
    const baseWeeks = rate === 4200 ? 3 : rate === 7500 ? 7 : 10;
    const weeks = Math.round(baseWeeks + area / 28);

    document.getElementById('totalCost').textContent = formatMoney(total);
    document.getElementById('costPerSqm').textContent = `Орієнтовно ${formatMoney(perSqm)} за м²`;
    document.getElementById('baseCostOut').textContent = formatMoney(baseCost);
    document.getElementById('extraCostOut').textContent = formatMoney(extras);
    document.getElementById('estTimeOut').textContent = `${weeks} тижнів`;

    saveCalcState();
}

areaRange.addEventListener('input', () => {
    areaInput.value = areaRange.value;
    recalcEstimate();
});

areaInput.addEventListener('input', () => {
    const val = Math.min(200, Math.max(20, Number(areaInput.value) || 20));
    areaRange.value = val;
    recalcEstimate();
});

[calcPkg, optDesign, optFloor, optMaterials].forEach(el => {
    el.addEventListener('change', recalcEstimate);
});

propGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.prop-btn');
    if (!btn) return;

    propType = btn.dataset.prop;
    propGroup.querySelectorAll('.prop-btn').forEach(b => b.classList.toggle('is-active', b === btn));
    recalcEstimate();
});

document.getElementById('sendEstimateBtn').addEventListener('click', () => {
    const pkgLabel = calcPkg.options[calcPkg.selectedIndex].text.split('—')[0].trim();
    const propLabel = propType === 'old' ? 'Вторинний фонд' : 'Новобудова';
    const totalLabel = document.getElementById('totalCost').textContent;

    document.getElementById('leadComment').value =
        `Розрахунок з калькулятора: ${areaInput.value} м², ${propLabel}, пакет «${pkgLabel}», орієнтовний бюджет ${totalLabel}.`;
    document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
});

// Портфоліо
function showProjects(filter) {
    const grid = document.getElementById('portfolioGrid');
    grid.innerHTML = '';

    const list = filter === 'all' ? projects : projects.filter(p => p.type === filter);
    list.forEach(p => {
        const card = document.createElement('article');
        card.className = 'project-card';
        card.innerHTML = `
            <div>
                <div class="project-meta">
                    <span class="project-badge">${p.badge}</span>
                    <span class="project-term">${p.term}</span>
                </div>
                <h3 class="project-title">${p.title}</h3>
                <p class="project-style">${p.style}</p>
            </div>
            <div class="project-bottom">
                <span>Площа: <strong>${p.area}</strong></span>
                <span class="project-budget">${p.budget}</span>
            </div>
        `;
        grid.appendChild(card);
    });
}

document.getElementById('portfolioFilters').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;

    document.querySelectorAll('#portfolioFilters .filter-btn').forEach(b => b.classList.toggle('is-active', b === btn));
    showProjects(btn.dataset.filter);
});

// FAQ-акордеон
function buildFaq() {
    const list = document.getElementById('faqList');
    list.innerHTML = '';

    faqItems.forEach(item => {
        const box = document.createElement('div');
        box.className = 'faq-item';
        box.innerHTML = `
            <button type="button" class="faq-btn">
                <span>${item.q}</span>
                <span class="faq-icon">+</span>
            </button>
            <div class="faq-body is-hidden">${item.a}</div>
        `;
        list.appendChild(box);
    });
}

document.getElementById('faqList').addEventListener('click', (e) => {
    const btn = e.target.closest('.faq-btn');
    if (!btn) return;

    const body = btn.nextElementSibling;
    const icon = btn.querySelector('.faq-icon');
    const hidden = body.classList.toggle('is-hidden');
    icon.textContent = hidden ? '+' : '−';
});

// Відправка форми
document.getElementById('leadForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('leadName').value.trim();
    const status = document.getElementById('formStatus');
    status.textContent = `Дякуємо, ${name}! Заявку прийнято, інженер зв’яжеться з вами протягом 15 хвилин.`;
    status.classList.remove('is-hidden');
    e.target.reset();
});

// Ініціалізація сторінки
restoreCalcState();
showPackage('cosmetic');
recalcEstimate();
showProjects('all');
buildFaq();