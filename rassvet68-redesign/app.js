(() => {
  'use strict';

  /* -----------------------------------------
     1. Profile filter on okna.html
     ----------------------------------------- */
  const filterButtons = document.querySelectorAll('[data-profile-filter]');
  const profileCards = document.querySelectorAll('[data-profile-width]');
  const specRows = document.querySelectorAll('[data-spec-width]');

  if (filterButtons.length && profileCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-profile-filter');
        filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

        profileCards.forEach((card) => {
          const width = card.getAttribute('data-profile-width');
          const match = target === 'all' || width === target;
          card.classList.toggle('is-dimmed', !match);
          card.classList.toggle('is-highlighted', target !== 'all' && match);
        });

        specRows.forEach((row) => {
          const width = row.getAttribute('data-spec-width');
          const match = target !== 'all' && width === target;
          row.classList.toggle('is-highlighted', match);
        });
      });
    });
  }

  /* -----------------------------------------
     2. Interactive Sash Elevation Builder on tool.html
     ----------------------------------------- */
  const panel = document.querySelector('.draft');
  if (!panel) return;

  const STORAGE_KEY = 'rassvet68_sash_builder_v2';
  const sizeButtons = [...panel.querySelectorAll('.numbers button')];
  const frameEl = document.getElementById('window');
  const specEl = document.getElementById('spec');
  const noteEl = document.getElementById('note');
  const checksEl = document.getElementById('memoChecks');
  const detailTitleEl = document.getElementById('sashDetailTitle');
  const modeButtons = [...panel.querySelectorAll('[data-sash-mode]')];
  const hingeButtons = [...panel.querySelectorAll('[data-sash-hinge]')];
  const hingeGroupEl = document.getElementById('hingeGroup');
  const sillToggleBtn = document.getElementById('sillToggle');
  const sillPlantsEl = document.getElementById('sillPlants');
  const profileButtons = [...panel.querySelectorAll('[data-profile-pick]')];
  const copyBtn = document.getElementById('copyMemoBtn');
  const resetBtn = document.getElementById('resetDraftBtn');

  const TYPE_LABELS = {
    fixed: 'глухая',
    turn: 'поворотная',
    'tilt-turn': 'поворотно-откидная',
  };

  const TYPE_SHORT = {
    fixed: 'Глухая',
    turn: 'Поворотная',
    'tilt-turn': 'Поворотно-откидная',
  };

  const PROFILE_LABELS = {
    aero: 'BRUSBOX AERO (60 мм, 3 камеры)',
    'super-aero': 'BRUSBOX SUPER AERO (70 мм, 5 камер)',
    '70-6': 'BRUSBOX 70-6 (70 мм, 6 камер)',
  };

  function defaultConfigs() {
    return {
      1: [{ type: 'tilt-turn', hinge: 'left' }],
      2: [
        { type: 'fixed', hinge: 'left' },
        { type: 'tilt-turn', hinge: 'right' },
      ],
      3: [
        { type: 'fixed', hinge: 'left' },
        { type: 'tilt-turn', hinge: 'left' },
        { type: 'fixed', hinge: 'right' },
      ],
    };
  }

  let configs = defaultConfigs();
  let sectionCount = 2;
  let selectedIndex = 1;
  let selectedProfile = 'super-aero';
  let showPlants = true;

  function loadInitialState() {
    // 1) Try localStorage first
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && saved.configs) {
        if ([1, 2, 3].includes(saved.sectionCount)) sectionCount = saved.sectionCount;
        if (PROFILE_LABELS[saved.selectedProfile]) selectedProfile = saved.selectedProfile;
        if (typeof saved.showPlants === 'boolean') showPlants = saved.showPlants;
        [1, 2, 3].forEach((n) => {
          if (Array.isArray(saved.configs[n]) && saved.configs[n].length === n) {
            configs[n] = saved.configs[n].map((s) => ({
              type: TYPE_LABELS[s.type] ? s.type : 'fixed',
              hinge: s.hinge === 'right' ? 'right' : 'left',
            }));
          }
        });
      }
    } catch (_) {
      // ignore storage errors
    }

    // 2) URL params take precedence
    const params = new URLSearchParams(location.search);
    const urlSections = Number(params.get('sections'));
    if ([1, 2, 3].includes(urlSections)) {
      sectionCount = urlSections;
    }

    const urlProfile = params.get('profile');
    if (urlProfile && PROFILE_LABELS[urlProfile]) {
      selectedProfile = urlProfile;
    }

    const urlSashes = params.get('sashes');
    if (urlSashes) {
      const codeMap = { f: 'fixed', t: 'turn', to: 'tilt-turn' };
      const parts = urlSashes.split(',').slice(0, sectionCount);
      if (parts.length === sectionCount && parts.every((p) => codeMap[p])) {
        configs[sectionCount] = parts.map((p, idx) => ({
          type: codeMap[p],
          hinge: idx === sectionCount - 1 && sectionCount > 1 ? 'right' : 'left',
        }));
      }
    }

    selectedIndex = sectionCount === 3 ? 1 : sectionCount - 1;
  }

  function persistState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          sectionCount,
          selectedProfile,
          showPlants,
          configs,
        })
      );
    } catch (_) {
      // ignore storage errors
    }

    try {
      const codeMap = { fixed: 'f', turn: 't', 'tilt-turn': 'to' };
      const params = new URLSearchParams();
      params.set('sections', String(sectionCount));
      params.set(
        'sashes',
        configs[sectionCount].map((s) => codeMap[s.type] || 'f').join(',')
      );
      params.set('profile', selectedProfile);
      const nextUrl = `${location.pathname}?${params.toString()}`;
      history.replaceState(null, '', nextUrl);
    } catch (_) {
      // ignore history errors
    }
  }

  function createSashSvg(sash) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 160 220');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('sash-svg');

    // Subtle morning light diagonal glare
    const glare = document.createElementNS(svgNS, 'path');
    glare.setAttribute('d', 'M10 120 L108 10 H134 L10 152 Z M10 172 L146 18 H154 L10 184 Z');
    glare.setAttribute('fill', '#FFFFFF');
    glare.setAttribute('fill-opacity', sash.type === 'fixed' ? '0.45' : '0.32');
    svg.append(glare);

    if (sash.type === 'fixed') {
      return svg;
    }

    const isRightHinge = sash.hinge === 'right';
    const hingeX = isRightHinge ? 150 : 10;
    const handleX = isRightHinge ? 16 : 144;

    // Inner sash rebate outline
    const innerFrame = document.createElementNS(svgNS, 'rect');
    innerFrame.setAttribute('x', '10');
    innerFrame.setAttribute('y', '10');
    innerFrame.setAttribute('width', '140');
    innerFrame.setAttribute('height', '200');
    innerFrame.setAttribute('fill', 'none');
    innerFrame.setAttribute('stroke', '#1A4E8A');
    innerFrame.setAttribute('stroke-width', '1.8');
    svg.append(innerFrame);

    // Turn triangle (from hinges to handle)
    const turnLine = document.createElementNS(svgNS, 'polyline');
    const p1 = isRightHinge ? '150,10 12,110 150,210' : '10,10 148,110 10,210';
    turnLine.setAttribute('points', p1);
    turnLine.setAttribute('fill', 'none');
    turnLine.setAttribute('stroke', '#1A4E8A');
    turnLine.setAttribute('stroke-width', '2.4');
    turnLine.setAttribute('stroke-dasharray', '7 5');
    turnLine.setAttribute('stroke-linecap', 'round');
    turnLine.setAttribute('stroke-linejoin', 'round');
    svg.append(turnLine);

    // Tilt triangle (bottom corners to top center)
    if (sash.type === 'tilt-turn') {
      const tiltLine = document.createElementNS(svgNS, 'polyline');
      tiltLine.setAttribute('points', '10,210 80,10 150,210');
      tiltLine.setAttribute('fill', 'none');
      tiltLine.setAttribute('stroke', '#995B12');
      tiltLine.setAttribute('stroke-width', '2');
      tiltLine.setAttribute('stroke-dasharray', '4 5');
      tiltLine.setAttribute('stroke-linecap', 'round');
      tiltLine.setAttribute('stroke-linejoin', 'round');
      svg.append(tiltLine);
    }

    // Hinges
    [34, 168].forEach((y) => {
      const hinge = document.createElementNS(svgNS, 'rect');
      hinge.setAttribute('x', String(isRightHinge ? 151 : 3));
      hinge.setAttribute('y', String(y));
      hinge.setAttribute('width', '6');
      hinge.setAttribute('height', '18');
      hinge.setAttribute('rx', '3');
      hinge.setAttribute('fill', '#1A4E8A');
      svg.append(hinge);
    });

    // Handle
    const handleBase = document.createElementNS(svgNS, 'rect');
    handleBase.setAttribute('x', String(isRightHinge ? 11 : 141));
    handleBase.setAttribute('y', '98');
    handleBase.setAttribute('width', '8');
    handleBase.setAttribute('height', '24');
    handleBase.setAttribute('rx', '4');
    handleBase.setAttribute('fill', '#1A4E8A');
    svg.append(handleBase);

    const handleLever = document.createElementNS(svgNS, 'rect');
    handleLever.setAttribute('x', String(handleX - (isRightHinge ? 2 : 12)));
    handleLever.setAttribute('y', '107');
    handleLever.setAttribute('width', '14');
    handleLever.setAttribute('height', '6');
    handleLever.setAttribute('rx', '3');
    handleLever.setAttribute('fill', '#1A4E8A');
    svg.append(handleLever);

    return svg;
  }

  function buildAdvice(list) {
    const openIndices = list
      .map((s, idx) => (s.type !== 'fixed' ? idx : -1))
      .filter((idx) => idx !== -1);
    const hasTilt = list.some((s) => s.type === 'tilt-turn');
    const checks = [];

    if (openIndices.length === 0) {
      checks.push({
        warn: true,
        text: 'Проветривание: нет открывающихся створок — обсудите с замерщиком приток воздуха или сделайте одну секцию поворотно-откидной.',
      });
      checks.push({
        warn: true,
        text: 'Доступ для мытья: снаружи стекло придётся мыть с улицы или спецсредствами; на верхних этажах это критично.',
      });
      return {
        warning: true,
        title: 'Все секции глухие',
        text: 'Обсудите с замерщиком проветривание и доступ для мытья. Обычно хотя бы одну секцию делают поворотно-откидной.',
        checks,
      };
    }

    // Ventilation check
    if (hasTilt) {
      checks.push({
        warn: false,
        text: 'Проветривание: есть поворотно-откидная створка — можно проветривать в откидном режиме без полного распахивания.',
      });
    } else {
      checks.push({
        warn: true,
        text: 'Проветривание: выбрана только поворотная створка — уточните на замере, нужен ли откидной режим или микропроветривание.',
      });
    }

    // Cleaning access check
    if (list.length === 3) {
      const middleOpen = list[1].type !== 'fixed';
      const onlyOneSideOpen =
        openIndices.length === 1 && (openIndices[0] === 0 || openIndices[0] === 2);

      if (onlyOneSideOpen) {
        checks.push({
          warn: true,
          text: 'Доступ для мытья: при трёх секциях и одной открывающейся с краю до дальней глухой секции тяжело дотянуться из комнаты.',
        });
        return {
          warning: true,
          title: 'Проверьте доступ к дальней глухой секции',
          text: 'При трёх секциях удобнее открывать среднюю или две крайние створки — так проще мыть глухие части и проветривать комнату.',
          checks,
        };
      }

      if (middleOpen && openIndices.length === 1) {
        checks.push({
          warn: false,
          text: 'Доступ для мытья: через открытую среднюю створку удобно дотягиваться до обеих боковых глухих секций, а по краям подоконника остаются места для цветов.',
        });
      } else {
        checks.push({
          warn: false,
          text: 'Доступ для мытья: несколько активных створок обеспечивают удобный доступ к стеклу и проветриванию.',
        });
      }
    } else {
      checks.push({
        warn: false,
        text: 'Доступ для мытья: соседнюю глухую секцию можно мыть через открытую створку. Уточните ширину проёма на замере.',
      });
    }

    return {
      warning: false,
      title: 'Схема готова к обсуждению на замере',
      text: 'Уточните с замерщиком сторону открывания, ширину створок и толщину стеклопакета под ваш проём.',
      checks,
    };
  }

  function refreshUI() {
    const list = configs[sectionCount];
    if (selectedIndex >= list.length) selectedIndex = list.length - 1;

    // Update section count buttons
    sizeButtons.forEach((btn, idx) => {
      btn.setAttribute('aria-pressed', String(idx + 1 === sectionCount));
    });

    // Update profile buttons
    profileButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-profile-pick') === selectedProfile));
    });

    // Update sill plants toggle
    if (sillToggleBtn && sillPlantsEl) {
      sillToggleBtn.setAttribute('aria-pressed', String(showPlants));
      sillPlantsEl.hidden = !showPlants;
    }

    // Update sash buttons inside #window
    frameEl.setAttribute('data-count', String(sectionCount));
    specEl.replaceChildren();

    [...frameEl.children].forEach((btn, i) => {
      const sash = list[i];
      const isOpen = sash.type !== 'fixed';
      const hingeText = isOpen ? (sash.hinge === 'right' ? 'петли справа' : 'петли слева') : '';
      const fullLabel = `Секция ${i + 1}: ${TYPE_LABELS[sash.type]}${hingeText ? ' (' + hingeText + ')' : ''}`;

      btn.setAttribute('aria-pressed', String(isOpen));
      btn.setAttribute('aria-label', `${fullLabel}. Нажмите, чтобы переключить открывание`);
      btn.classList.toggle('is-selected', i === selectedIndex);

      btn.replaceChildren();
      btn.append(createSashSvg(sash));

      const topBar = document.createElement('span');
      topBar.className = 'sash-top';
      const numBadge = document.createElement('span');
      numBadge.className = 'sash-index';
      numBadge.textContent = String(i + 1);
      topBar.append(numBadge);
      btn.append(topBar);

      const pill = document.createElement('span');
      pill.className = 'sash-state-pill';
      pill.textContent = TYPE_SHORT[sash.type];
      btn.append(pill);

      // Spec list item
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `Секция ${i + 1}`;
      const val = document.createElement('span');
      val.textContent = `${TYPE_SHORT[sash.type]}${hingeText ? ' · ' + hingeText : ''}`;
      li.append(strong, val);
      specEl.append(li);
    });

    // Add profile row to spec
    const profLi = document.createElement('li');
    const profStrong = document.createElement('strong');
    profStrong.textContent = 'Ориентир профиля';
    const profVal = document.createElement('span');
    profVal.textContent = PROFILE_LABELS[selectedProfile];
    profLi.append(profStrong, profVal);
    specEl.append(profLi);

    // Update detail bar for selected sash
    const activeSash = list[selectedIndex];
    if (detailTitleEl) {
      detailTitleEl.textContent = `Настройка секции ${selectedIndex + 1}`;
    }
    modeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-sash-mode') === activeSash.type));
    });
    if (hingeGroupEl) {
      hingeGroupEl.hidden = activeSash.type === 'fixed';
    }
    hingeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-sash-hinge') === activeSash.hinge));
    });

    // Update dynamic memo note & checklist
    const advice = buildAdvice(list);
    noteEl.className = advice.warning ? 'memo-note is-warning' : 'memo-note';
    noteEl.replaceChildren();
    const noteTitle = document.createElement('strong');
    noteTitle.textContent = advice.title;
    const noteText = document.createElement('span');
    noteText.textContent = advice.text;
    noteEl.append(noteTitle, noteText);

    if (checksEl) {
      checksEl.replaceChildren();
      advice.checks.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'memo-check-item';
        const dot = document.createElement('span');
        dot.className = item.warn ? 'memo-check-dot warn' : 'memo-check-dot';
        dot.setAttribute('aria-hidden', 'true');
        const txt = document.createElement('span');
        txt.textContent = item.text;
        row.append(dot, txt);
        checksEl.append(row);
      });
    }

    persistState();
  }

  function renderSections(count) {
    sectionCount = count;
    selectedIndex = count === 3 ? 1 : count - 1;
    frameEl.replaceChildren();

    configs[sectionCount].forEach((_, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sash-btn';
      btn.addEventListener('click', () => {
        selectedIndex = i;
        const current = configs[sectionCount][i];
        current.type = current.type === 'fixed' ? 'tilt-turn' : 'fixed';
        refreshUI();
      });
      frameEl.append(btn);
    });

    refreshUI();
  }

  // Event bindings
  sizeButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => renderSections(idx + 1));
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-sash-mode');
      if (!TYPE_LABELS[mode]) return;
      configs[sectionCount][selectedIndex].type = mode;
      refreshUI();
    });
  });

  hingeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const hinge = btn.getAttribute('data-sash-hinge');
      configs[sectionCount][selectedIndex].hinge = hinge === 'right' ? 'right' : 'left';
      refreshUI();
    });
  });

  if (sillToggleBtn) {
    sillToggleBtn.addEventListener('click', () => {
      showPlants = !showPlants;
      refreshUI();
    });
  }

  profileButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const pick = btn.getAttribute('data-profile-pick');
      if (!PROFILE_LABELS[pick]) return;
      selectedProfile = pick;
      refreshUI();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      configs[sectionCount] = defaultConfigs()[sectionCount];
      selectedIndex = sectionCount === 3 ? 1 : sectionCount - 1;
      refreshUI();
      if (window.acToast) window.acToast('Схема сброшена к базовому варианту.');
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const list = configs[sectionCount];
      const advice = buildAdvice(list);
      const lines = [
        'Памятка для замерщика · Завод «Рассвет» (Демо)',
        `Секций: ${sectionCount}`,
        ...list.map(
          (s, i) =>
            `• Секция ${i + 1}: ${TYPE_LABELS[s.type]}${
              s.type !== 'fixed' ? (s.hinge === 'right' ? ' (петли справа)' : ' (петли слева)') : ''
            }`
        ),
        `Ориентир профиля: ${PROFILE_LABELS[selectedProfile]}`,
        `Примечание: ${advice.title}. ${advice.text}`,
      ];
      const text = lines.join('\n');

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => {
            if (window.acToast) window.acToast('Памятка скопирована. Демо — ничего не отправлено.');
          })
          .catch(() => {
            if (window.acToast) window.acToast('Скопировать не удалось — сохраните скриншот схемы.');
          });
      } else if (window.acToast) {
        window.acToast('Памятка сформирована на экране. Демо — ничего не отправлено.');
      }
    });
  }

  loadInitialState();
  renderSections(sectionCount);
  panel.hidden = false;
})();
