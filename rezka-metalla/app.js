(() => {
  'use strict';

  const editor = document.getElementById('editor');
  if (!editor) return;

  const el = (id) => document.getElementById(id);
  const choice = (name) => {
    const node = document.querySelector('input[name="' + name + '"]:checked');
    return node ? node.value : '';
  };
  const setRadio = (name, value) => {
    const node = document.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (node) node.checked = true;
  };

  const mm = el('mm');
  const qty = el('qty');
  const metal = el('metal');
  const len = el('length');
  const wid = el('width');
  const drawing = document.querySelector('.cad-drawing');

  const PRESETS = {
    steel: {
      how: 'лазерная',
      material: 'Углеродистая сталь',
      mm: '3',
      qty: '10',
      holes: 'есть',
      plan: 'есть',
      len: '',
      wid: ''
    },
    alu: {
      how: 'гидроабразивная',
      material: 'Алюминий',
      mm: '1,5',
      qty: '42',
      holes: 'нет',
      plan: 'нет',
      len: '',
      wid: ''
    }
  };

  const LIMITS = {
    'лазерная': { maxLong: 3000, maxShort: 1500, maxThick: 36, tableText: 'до 3 000 × 1 500 мм' },
    'гидроабразивная': { maxLong: 4000, maxShort: 2000, maxThick: 200, tableText: 'до 4 000 × 2 000 мм' },
    'совет': { maxLong: 4000, maxShort: 2000, maxThick: 200, tableText: 'подберёт мастер' }
  };

  const MATERIAL_FILL = {
    'Медь': '#7C4A3A',
    'Латунь': '#6D5B34',
    'Алюминий': '#3B5C73',
    'Бронза': '#5E4438',
    'Титан': '#424D63'
  };

  const parseNum = (raw, maxIntDigits) => {
    const clean = raw.trim();
    if (!clean) return 0;
    const re = new RegExp('^\\d{1,' + maxIntDigits + '}([.,]\\d{1,3})?$');
    return re.test(clean) ? Number(clean.replace(',', '.')) : 0;
  };

  const fmt = (n) => (n ? String(n).replace('.', ',') : '—');

  function getState() {
    const how = choice('how') || 'лазерная';
    const plan = choice('plan') || 'есть';
    const holes = choice('holes') || 'есть';
    const material = metal.value;
    const thickness = parseNum(mm.value, 3);
    const count = /^[1-9]\d{0,5}$/.test(qty.value.trim()) ? Number(qty.value.trim()) : 0;

    const hasLen = len.value.trim().length > 0;
    const hasWid = wid.value.trim().length > 0;
    const hasAnyDim = hasLen || hasWid;
    const a = hasLen ? parseNum(len.value, 5) : 0;
    const b = hasWid ? parseNum(wid.value, 5) : 0;

    const lim = LIMITS[how] || LIMITS['лазерная'];
    const checkLimits = how !== 'совет';

    let overLength = false;
    let overSheet = false;
    if (checkLimits) {
      if (a && b) {
        overSheet = Math.max(a, b) > lim.maxLong || Math.min(a, b) > lim.maxShort;
        overLength = a > lim.maxLong || b > lim.maxLong;
      } else if (a && a > lim.maxLong) {
        overSheet = true;
        overLength = true;
      } else if (b && b > lim.maxLong) {
        overSheet = true;
        overLength = true;
      }
    }

    const tooThick = checkLimits && thickness > lim.maxThick;
    const outsideParts = [];
    if (tooThick) outsideParts.push('толщина (макс. ' + lim.maxThick + ' мм)');
    if (overSheet) {
      outsideParts.push(
        overLength
          ? 'нестандартная длина (стол ' + lim.tableText + ')'
          : 'габарит детали (стол ' + lim.tableText + ')'
      );
    }

    return {
      how,
      plan,
      holes,
      material,
      thickness,
      count,
      hasLen,
      hasWid,
      hasAnyDim,
      a,
      b,
      lim,
      overSheet,
      overLength,
      tooThick,
      outsideList: outsideParts,
      outside: outsideParts.join(' и ')
    };
  }

  function setFieldError(fields, errId, message) {
    const node = el(errId);
    if (!node) return;
    node.hidden = !message;
    node.textContent = message;
    fields.forEach((f) => {
      if (message) f.setAttribute('aria-invalid', 'true');
      else f.removeAttribute('aria-invalid');
    });
  }

  let tried = false;

  function syncUrl(s) {
    try {
      const params = new URLSearchParams();
      params.set('how', s.how);
      params.set('metal', s.material);
      if (mm.value.trim()) params.set('mm', mm.value.trim());
      if (qty.value.trim()) params.set('qty', qty.value.trim());
      params.set('holes', s.holes);
      params.set('plan', s.plan);
      if (len.value.trim()) params.set('len', len.value.trim());
      if (wid.value.trim()) params.set('wid', wid.value.trim());
      history.replaceState(null, '', '?' + params.toString());
    } catch (_) {
      // file:// или ограниченный контекст — игнорируем
    }
  }

  function refresh(shouldSyncUrl) {
    const s = getState();

    // Пресеты
    const isSteel =
      !s.hasAnyDim &&
      s.how === PRESETS.steel.how &&
      s.material === PRESETS.steel.material &&
      fmt(s.thickness) === PRESETS.steel.mm &&
      String(s.count) === PRESETS.steel.qty &&
      s.holes === PRESETS.steel.holes &&
      s.plan === PRESETS.steel.plan;

    const isAlu =
      !s.hasAnyDim &&
      s.how === PRESETS.alu.how &&
      s.material === PRESETS.alu.material &&
      fmt(s.thickness) === PRESETS.alu.mm &&
      String(s.count) === PRESETS.alu.qty &&
      s.holes === PRESETS.alu.holes &&
      s.plan === PRESETS.alu.plan;

    el('steelExample').setAttribute('aria-pressed', String(isSteel));
    el('aluExample').setAttribute('aria-pressed', String(isAlu));

    // Телеметрия спецификации
    el('materialLabel').textContent = s.material;
    el('thickLabel').textContent = fmt(s.thickness) + ' мм';
    el('countLabel').textContent = (s.count || '—') + ' шт.';
    el('tableLabel').textContent = s.lim.tableText;
    el('dimsLimitHint').textContent =
      s.how === 'совет' ? 'Лимит зависит от метода' : 'Стол: ' + s.lim.tableText;

    el('thickCell').classList.toggle('is-warn', s.tooThick);
    el('tableCell').classList.toggle('is-warn', s.overSheet);

    // Заголовок режима на чертеже
    const methodEl = el('method');
    methodEl.textContent = s.how === 'совет' ? 'Выбор за мастером' : s.how + ' резка';
    methodEl.classList.toggle('is-water', s.how === 'гидроабразивная');
    methodEl.classList.toggle('is-unsure', s.how === 'совет');

    // SVG-чертёж
    const wet = s.how === 'гидроабразивная';
    const unsure = s.how === 'совет';
    const tone = wet ? '#38BDF8' : unsure ? '#93ACC0' : '#C4F85A';

    el('holes').style.display = s.holes === 'нет' ? 'none' : '';
    el('holes').setAttribute('opacity', s.holes === 'уточню' ? '0.35' : '1');
    el('laser').setAttribute('visibility', !wet && !unsure ? 'visible' : 'hidden');
    el('water').setAttribute('visibility', wet ? 'visible' : 'hidden');
    el('head').setAttribute('visibility', unsure ? 'hidden' : 'visible');
    if (drawing) {
      drawing.style.color = tone;
      drawing.classList.toggle('is-warn-dim', s.overSheet);
      drawing.classList.toggle('is-warn-thick', s.tooThick);
    }

    el('drawingThick').textContent = 'S ' + fmt(s.thickness) + ' мм';
    el('edge').setAttribute('y', String(3 + Math.min(16, Math.sqrt(s.thickness || 1) * 3)));
    el('surface').setAttribute('fill', MATERIAL_FILL[s.material] || '#173042');
    el('drawingLength').textContent = s.a ? 'L ' + fmt(s.a) + ' мм' : 'ДЛИНА';
    el('drawingWidth').textContent = s.b ? 'W ' + fmt(s.b) + ' мм' : 'ШИРИНА';

    // Предупреждение о нестандартной длине / толщине
    const hasWarn = Boolean(s.outside);
    const limitBanner = el('limitBanner');
    limitBanner.hidden = !hasWarn;
    el('limitText').textContent = hasWarn
      ? 'Нестандартный параметр — за пределами данных цеха: ' +
        s.outside +
        '. В черновик добавим запрос мастеру на проверку возможности резки.'
      : '';

    const alertPill = el('cadAlertPill');
    alertPill.hidden = !hasWarn;
    alertPill.textContent = s.overSheet && s.tooThick
      ? 'Нестандартный габарит и толщина'
      : s.overSheet
        ? 'Нестандартная длина / габарит'
        : s.tooThick
          ? 'Превышение толщины'
          : '';

    len.classList.toggle('is-warn', s.overSheet && s.a > 0);
    wid.classList.toggle('is-warn', s.overSheet && s.b > 0);
    mm.classList.toggle('is-warn', s.tooThick);

    // Степпер
    el('minus').disabled = s.count <= 1;
    el('plus').disabled = !s.count || s.count >= 999999;

    // Валидация
    setFieldError(
      [mm],
      'mmError',
      tried && !s.thickness
        ? 'Укажите толщину больше нуля, например 1,5 или 3 мм.'
        : ''
    );
    setFieldError(
      [qty],
      'qtyError',
      tried && !s.count
        ? 'Количество должно быть целым числом от 1 до 999 999.'
        : ''
    );

    const badLen = s.hasLen && !s.a;
    const badWid = s.hasWid && !s.b;
    setFieldError(
      [len, wid],
      'sizeError',
      tried && (badLen || badWid)
        ? 'Введите габариты положительным числом в миллиметрах (например, 120 и 80) или оставьте поля пустыми.'
        : ''
    );
    if (!badLen) len.removeAttribute('aria-invalid');
    if (!badWid) wid.removeAttribute('aria-invalid');

    if (shouldSyncUrl) syncUrl(s);
  }

  function applyPreset(p) {
    setRadio('how', p.how);
    setRadio('holes', p.holes);
    setRadio('plan', p.plan);
    metal.value = p.material;
    mm.value = p.mm;
    qty.value = p.qty;
    len.value = p.len;
    wid.value = p.wid;
    tried = false;
    refresh(true);
  }

  function restoreFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (![...params.keys()].length) return;
    if (params.has('how')) setRadio('how', params.get('how'));
    if (params.has('holes')) setRadio('holes', params.get('holes'));
    if (params.has('plan')) setRadio('plan', params.get('plan'));
    if (params.has('metal')) {
      const target = params.get('metal');
      const exists = [...metal.options].some((opt) => opt.value === target);
      if (exists) metal.value = target;
    }
    if (params.has('mm')) mm.value = params.get('mm');
    if (params.has('qty')) qty.value = params.get('qty');
    if (params.has('len')) len.value = params.get('len');
    if (params.has('wid')) wid.value = params.get('wid');
  }

  function showStep(isDone) {
    editor.hidden = isDone;
    el('result').hidden = !isDone;
    const heading = el(isDone ? 'ready' : 'start');
    heading.focus({ preventScroll: true });
    if (heading.getBoundingClientRect().top < 0 || window.innerWidth <= 860) {
      heading.scrollIntoView({ block: 'start' });
    }
  }

  // Обработчики
  el('zoom').hidden = false;
  el('zoom').addEventListener('click', () => {
    const enlarged = el('board').classList.toggle('enlarged');
    el('zoom').setAttribute('aria-pressed', String(enlarged));
    el('zoom').setAttribute('aria-label', enlarged ? 'Уменьшить схему' : 'Увеличить схему');
  });

  el('steelExample').addEventListener('click', () => applyPreset(PRESETS.steel));
  el('aluExample').addEventListener('click', () => applyPreset(PRESETS.alu));

  el('howHelp').addEventListener('click', () => {
    const help = el('help');
    help.hidden = !help.hidden;
    el('howHelp').setAttribute('aria-expanded', String(!help.hidden));
  });

  [
    ['plus', 1],
    ['minus', -1]
  ].forEach(([id, diff]) => {
    el(id).addEventListener('click', () => {
      const next = Math.max(1, getState().count + diff);
      qty.value = String(next);
      refresh(true);
      if (el(id).disabled) qty.focus();
    });
  });

  editor.addEventListener('input', () => refresh(true));
  editor.addEventListener('change', () => refresh(true));

  el('generate').addEventListener('click', () => {
    tried = true;
    refresh(true);
    const invalid = editor.querySelector('[aria-invalid="true"]');
    if (invalid) {
      invalid.focus();
      return;
    }

    const s = getState();
    const other = s.material === 'Другой материал';
    const lines = [
      'Здравствуйте! Подскажите, пожалуйста, стоимость и срок резки деталей.',
      '',
      s.how === 'совет' ? 'Помогите выбрать способ резки.' : 'Способ резки: ' + s.how + '.',
      'Материал: ' + (other ? 'уточню отдельно' : s.material.toLowerCase()) + '.',
      'Толщина: ' + fmt(s.thickness) + ' мм.',
      'Количество: ' + s.count + ' шт.'
    ];

    if (s.a && s.b) {
      lines.push('Габариты: ' + fmt(s.a) + ' × ' + fmt(s.b) + ' мм.');
    } else if (s.a) {
      lines.push('Длина детали: ' + fmt(s.a) + ' мм (ширину уточню).');
    } else if (s.b) {
      lines.push('Ширина детали: ' + fmt(s.b) + ' мм (длину уточню).');
    }

    lines.push('Отверстия: ' + s.holes + '.', '');

    if (s.outside) {
      lines.push('Внимание: параметры выходят за стандартные данные цеха (' + s.outside + '). Подскажите, возможна ли обработка?');
    }

    lines.push(
      s.plan === 'нет'
        ? 'Чертежа пока нет. Сможете помочь с разработкой?'
        : s.plan === 'эскиз'
          ? 'Есть эскиз. Подойдёт ли он для расчёта?'
          : 'Есть чертёж. В каком формате его лучше передать?'
    );

    el('msg').textContent = lines.join('\n');

    const resultWarn = el('resultWarn');
    resultWarn.hidden = !s.outside;
    if (s.outside) {
      el('resultWarnText').textContent = 'Требуется проверка мастера: ' + s.outside + '.';
    }

    const tips = ['Уточните, кто предоставляет материал и входит ли он в стоимость.'];
    if (other) tips.push('Уточните марку материала у мастера.');
    if (s.outside) tips.push('Сверьте с мастером ограничения станка: ' + s.outside + '.');
    if (s.holes === 'есть') tips.push('Проверьте диаметры отверстий и привязки их центров.');
    if (s.holes === 'уточню') tips.push('Уточните, нужны ли отверстия в детали.');
    if (s.plan === 'нет') {
      tips.push(
        s.hasAnyDim
          ? 'Проверьте габариты детали. Схема в демо условная.'
          : 'Если возможно, добавьте длину и ширину детали.'
      );
    } else {
      tips.push(
        s.plan === 'эскиз'
          ? 'Проверьте размеры на эскизе. Файл эскиза нужно приложить отдельно.'
          : 'Чертёж в демо не загружается. Согласуйте формат DXF/CAD и приложите файл отдельно.'
      );
    }

    const tipList = el('tip');
    tipList.textContent = '';
    tips.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      tipList.appendChild(li);
    });

    el('notice').textContent = '';
    showStep(true);
  });

  el('select').addEventListener('click', () => {
    const text = el('msg').textContent || '';
    const selectFallback = () => {
      const range = document.createRange();
      const sel = window.getSelection();
      range.selectNodeContents(el('msg'));
      sel.removeAllRanges();
      sel.addRange(range);
      el('notice').textContent = 'Текст выделен. Скопируйте его через Ctrl / ⌘ + C. Ничего не отправлено.';
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => {
          el('notice').textContent = 'Черновик скопирован в буфер обмена. Ничего не отправлено.';
        },
        selectFallback
      );
    } else {
      selectFallback();
    }
  });

  el('back').addEventListener('click', () => showStep(false));
  el('reset').addEventListener('click', () => {
    applyPreset(PRESETS.steel);
    el('help').hidden = true;
    el('howHelp').setAttribute('aria-expanded', 'false');
    showStep(false);
  });

  restoreFromUrl();
  refresh(false);
  editor.hidden = false;
})();
