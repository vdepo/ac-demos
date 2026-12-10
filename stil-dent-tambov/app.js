const SERVICES = {
  ortho: [
    { title: 'Металлокерамическая коронка', price: 'от 17 000 ₽', desc: 'Надёжное восстановление жевательных зубов с точной посадкой по слепку.' },
    { title: 'Коронка из диоксида циркония', price: 'от 35 000 ₽', desc: 'Высокая прочность и естественная прозрачность без металлического каркаса.' },
    { title: 'Коронка E-max', price: 'от 45 000 ₽', desc: 'Цельнокерамическая эстетика для зоны улыбки — неотличима от живой эмали.' },
    { title: 'Керамические виниры', price: 'от 45 000 ₽', desc: 'Коррекция формы, цвета и сколов с минимальной обработкой эмали.' },
    { title: 'Коронка из циркония на имплантат', price: 'от 45 000 ₽', desc: 'Индивидуальный абатмент и плотное прилегание для долгой службы импланта.' },
    { title: 'Съёмный протез', price: 'от 35 000 ₽', desc: 'Комфортная фиксация и быстрая адаптация при частичной или полной потере зубов.' }
  ],
  therapy: [
    { title: 'Лечение кариеса и пульпита', price: 'после осмотра', desc: 'Бережное удаление поражённых тканей и эстетичная реставрация в цвет зуба.' },
    { title: 'Лечение каналов под микроскопом', price: 'после осмотра', desc: 'Многократное увеличение для спасения сложных зубов и перелечивания каналов.' },
    { title: 'Профессиональная гигиена полости рта', price: 'после осмотра', desc: 'Удаление налёта и зубного камня, полировка и укрепление эмали.' },
    { title: 'Отбеливание зубов', price: 'после осмотра', desc: 'Деликатное осветление эмали под контролем врача-стоматолога.' },
    { title: 'КТ-диагностика и ОПТГ', price: 'в клинике', desc: '3D-снимок прямо на приёме без поездок в сторонние центры.' },
    { title: 'Лечение во сне (седация)', price: 'по плану', desc: 'Комфортное лечение без боли и тревоги для пациентов со страхом стоматолога.' }
  ],
  implant: [
    { title: 'Имплантация зубов', price: 'по плану КТ', desc: 'Подбор системы имплантации по данным 3D-томографии с прогнозируемым результатом.' },
    { title: 'Атравматичное удаление зубов', price: 'после осмотра', desc: 'Аккуратное удаление, включая сложные зубы мудрости, с быстрым заживлением.' },
    { title: 'Костная пластика и синус-лифтинг', price: 'по плану КТ', desc: 'Подготовка костной ткани для надёжной установки имплантов.' }
  ],
  kids: [
    { title: 'Детская стоматология', price: 'после осмотра', desc: 'Мягкая адаптация, лечение молочных и постоянных зубов без слёз и стресса.' },
    { title: 'Исправление прикуса и брекеты', price: 'по плану', desc: 'Ортодонтическое лечение для взрослых и подростков с прозрачным графиком визитов.' },
    { title: 'Профилактический осмотр', price: 'по записи', desc: 'Регулярный контроль эмали и прикуса каждые 6 месяцев.' }
  ]
};

// Theme toggle
const themeBtn = document.getElementById('themeToggle');
const root = document.documentElement;
const savedTheme = localStorage.getItem('stildent-theme');
if (savedTheme) root.setAttribute('data-theme', savedTheme);

themeBtn?.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('stildent-theme', next);
});

// Mobile burger
const burgerBtn = document.getElementById('burgerBtn');
const mobileDrawer = document.getElementById('mobileDrawer');
burgerBtn?.addEventListener('click', () => {
  const isOpen = !mobileDrawer.hidden;
  mobileDrawer.hidden = isOpen;
  burgerBtn.setAttribute('aria-expanded', String(!isOpen));
});
mobileDrawer?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mobileDrawer.hidden = true;
    burgerBtn.setAttribute('aria-expanded', 'false');
  });
});

// Service tabs
const tabs = document.querySelectorAll('.tab');
const priceGrid = document.getElementById('priceGrid');

function renderServices(cat) {
  const items = SERVICES[cat] || SERVICES.ortho;
  priceGrid.innerHTML = items.map((item) => `
    <article class="price-card">
      <div class="price-card-top">
        <h3>${item.title}</h3>
        <span class="price-val">${item.price}</span>
      </div>
      <p>${item.desc}</p>
    </article>
  `).join('');
}

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((t) => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    renderServices(tab.dataset.tab);
  });
});

// Calculator
const calcService = document.getElementById('calcService');
const calcQty = document.getElementById('calcQty');
const calcQtyVal = document.getElementById('calcQtyVal');
const optCt = document.getElementById('optCt');
const optSleep = document.getElementById('optSleep');
const calcTotal = document.getElementById('calcTotal');
const waCalcLink = document.getElementById('waCalcLink');

function updateCalc() {
  const opt = calcService.options[calcService.selectedIndex];
  const base = Number(opt.dataset.price || 0);
  const qty = Number(calcQty.value || 1);
  calcQtyVal.textContent = String(qty);

  let totalText = 'По плану на консультации';
  if (base > 0) {
    const sum = base * qty;
    totalText = `от ${sum.toLocaleString('ru-RU')} ₽`;
  }
  calcTotal.textContent = totalText;

  const extras = [];
  if (optCt.checked) extras.push('КТ-диагностика');
  if (optSleep.checked) extras.push('лечение во сне');
  const msg = `Здравствуйте! Интересует ${opt.dataset.label} (${qty} ед., ориентир: ${totalText})${extras.length ? ', доп.: ' + extras.join(', ') : ''}. Хочу записаться в Стиль Дент.`;
  waCalcLink.href = `https://wa.me/79204770077?text=${encodeURIComponent(msg)}`;
}

[calcService, calcQty, optCt, optSleep].forEach((el) => el?.addEventListener('input', updateCalc));
updateCalc();

// Booking form (demo)
const bookingForm = document.getElementById('bookingForm');
const formStatus = document.getElementById('formStatus');
bookingForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('clientName').value.trim();
  formStatus.textContent = `${name || 'Спасибо'}, заявка принята! В рабочей версии сайта она мгновенно улетит администратору в Telegram.`;
  bookingForm.reset();
});
