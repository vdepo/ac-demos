(() => {
  'use strict';

  const SERIES = [
    {
      id: 'brick',
      name: 'Старый кирпич',
      packHundredths: 25, // 0,25 м²
      packLabel: '0,25 м² / пачка',
      dimensions: '290 × 60 × 10 мм',
      joint: 'Ровный ряд со швом ~10 мм'
    },
    {
      id: 'slate',
      name: 'Сланец',
      packHundredths: 50, // 0,50 м²
      packLabel: '0,5 м² / пачка',
      dimensions: '100×100×30 — 500×200×35 мм',
      joint: 'Плотная разноформатная кладка'
    }
  ];

  const byId = id => document.getElementById(id);

  function fmtHundredths(n) {
    return (n / 100).toLocaleString('ru-RU', { maximumFractionDigits: 2 });
  }

  function fmtExact(val) {
    return val.toLocaleString('ru-RU', { maximumFractionDigits: 2 });
  }

  function packsWord(n) {
    const m = n % 100;
    const k = n % 10;
    if (m >= 11 && m <= 14) return n + ' пачек';
    if (k === 1) return n + ' пачка';
    if (k >= 2 && k <= 4) return n + ' пачки';
    return n + ' пачек';
  }

  function parseField(rawValue, required) {
    const raw = String(rawValue || '').trim();
    if (!raw && !required) return 0;
    if (!/^\d{1,4}(?:[.,]\d{1,2})?$/.test(raw)) return null;
    const parts = raw.split(/[.,]/);
    const whole = Number(parts[0]);
    const fraction = Number((parts[1] || '').padEnd(2, '0'));
    const hundredths = whole * 100 + fraction;
    if (hundredths === 0 && required) return null;
    return hundredths;
  }

  function computeSeries(wallHundredths, packHundredths, reserve) {
    // Точная целочисленная арифметика:
    // wallHundredths — сотые доли м² (5,1 м² = 510)
    // С запасом 10%: wallHundredths * 110 / 100 = тысячные/десятитысячные
    const factor = reserve ? 110 : 100;
    const numerator = wallHundredths * factor; // в единицах 1/10000 м²
    const packUnits = packHundredths * 100; // в единицах 1/10000 м²
    const packs = Math.ceil(numerator / packUnits);
    const effectiveArea = numerator / 10000;
    const reserveArea = reserve ? (wallHundredths * 10) / 10000 : 0;
    const rawPacks = numerator / packUnits;
    const coverageHundredths = packs * packHundredths;
    const surplusWallHundredths = coverageHundredths - wallHundredths;
    const surplusEffective = coverageHundredths / 100 - effectiveArea;

    return {
      packs,
      effectiveArea,
      reserveArea,
      rawPacks,
      coverageHundredths,
      surplusWallHundredths,
      surplusEffective
    };
  }

  function buildFormulaText(wallHundredths, packHundredths, reserve, res) {
    const wallStr = fmtHundredths(wallHundredths);
    const packStr = fmtHundredths(packHundredths);
    const rawStr = fmtExact(res.rawPacks);
    if (reserve) {
      const effStr = fmtExact(res.effectiveArea);
      return `${wallStr} м² × 1,10 = ${effStr} м² → ${effStr} ÷ ${packStr} = ${rawStr} → ⌈${rawStr}⌉ = ${packsWord(res.packs)}`;
    }
    return `${wallStr} м² ÷ ${packStr} = ${rawStr} → ⌈${rawStr}⌉ = ${packsWord(res.packs)}`;
  }

  // Генерация тактильной SVG-кладки для плиток выбора серии
  function renderMasonrySvg(svg, isSlate, uid) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    let seed = isSlate ? 315 : 19;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const draw = (name, attrs, parent = svg) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', name);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      parent.appendChild(el);
      return el;
    };

    const filterId = 'mineral-' + uid;
    const filter = draw('filter', { id: filterId, x: 0, y: 0, width: '100%', height: '100%' });
    draw('feTurbulence', {
      type: 'fractalNoise',
      baseFrequency: isSlate ? '.05 .42' : '.22 .30',
      numOctaves: 3,
      stitchTiles: 'stitch'
    }, filter);
    draw('feColorMatrix', { type: 'saturate', values: '0' }, filter);

    // Растворный шов: тёплый известковый для кирпича, глубокий графитовый для сланца
    draw('rect', { width: 560, height: 220, fill: isSlate ? '#34302a' : '#ddd2c1' });

    const colours = isSlate
      ? ['#8f8473', '#a89c88', '#6f695d', '#b8ab96', '#9b907f', '#7d7567', '#c1b49f']
      : ['#a85334', '#b76444', '#96452b', '#c47958', '#8c3f28', '#b05a3b', '#7b3925'];

    if (!isSlate) {
      // Старый кирпич: пропорция 290×60 (~4.83:1) с перевязкой в полкирпича и швом ~10 мм
      const brickW = 178;
      const brickH = 37;
      const joint = 6;
      const stepX = brickW + joint;
      const stepY = brickH + joint;
      for (let y = -10, row = 0; y < 226; y += stepY, row++) {
        const offsetX = row % 2 === 0 ? -24 : -24 - Math.round(stepX / 2);
        for (let x = offsetX; x < 570; x += stepX) {
          const g = draw('g', { transform: `translate(${x} ${y})` });
          draw('rect', {
            x: 0,
            y: 0,
            width: brickW,
            height: brickH,
            rx: 3,
            fill: colours[Math.floor(rand() * colours.length)]
          }, g);
          draw('path', {
            d: `M1 3L5 1H${brickW - 2}L${brickW - 12} 4L26 ${3 + rand() * 4}Z`,
            fill: '#fff3dc',
            opacity: 0.30
          }, g);
          draw('path', {
            d: `M0 ${brickH}H${brickW}V1L${brickW - 5} ${brickH - 5}L18 ${brickH - 2 - rand() * 3}Z`,
            fill: '#24130d',
            opacity: 0.32
          }, g);
          for (let j = 0; j < 4; j++) {
            const left = rand() * brickW * 0.72;
            const top = 3 + rand() * (brickH - 8);
            const len = 14 + rand() * (brickW - left - 10);
            draw('path', {
              d: `M${left.toFixed(1)} ${top.toFixed(1)}l${len.toFixed(1)} ${(rand() * 3 - 1.5).toFixed(1)}l-${(len * 0.62).toFixed(1)} ${(2 + rand() * 2.5).toFixed(1)}Z`,
              fill: rand() < 0.5 ? '#261811' : '#fff5de',
              opacity: (0.05 + rand() * 0.14).toFixed(2)
            }, g);
          }
        }
      }
    } else {
      // Сланец: разноформатные плиты, узкий шов, слоистый рельеф
      let y = -8;
      let row = 0;
      while (y < 224) {
        const step = 22 + Math.floor(rand() * 19);
        let x = -72 + (row % 2) * 58;
        while (x < 570) {
          const run = 68 + Math.floor(rand() * 124);
          const w = run - 2.5;
          const h = step - 2.5;
          const g = draw('g', { transform: `translate(${x} ${y})` });
          draw('rect', {
            x: 0,
            y: 0,
            width: w,
            height: h,
            rx: 1.2,
            fill: colours[Math.floor(rand() * colours.length)]
          }, g);
          draw('path', {
            d: `M0 2L4 0H${w}L${w - 9} 2L22 ${2 + rand() * 4}Z`,
            fill: '#fff7e4',
            opacity: 0.28
          }, g);
          draw('path', {
            d: `M0 ${h}H${w}V0L${w - 4} ${h - 4}L16 ${h - 2 - rand() * 3}Z`,
            fill: '#1e1a15',
            opacity: 0.34
          }, g);
          for (let j = 0; j < 6; j++) {
            const left = rand() * w * 0.7;
            const top = 2 + rand() * (h - 5);
            const len = 10 + rand() * (w - left);
            draw('path', {
              d: `M${left.toFixed(1)} ${top.toFixed(1)}l${len.toFixed(1)} ${(rand() * 2.4 - 1.2).toFixed(1)}l-${(len * 0.65).toFixed(1)} ${(1.5 + rand() * 2.5).toFixed(1)}Z`,
              fill: rand() < 0.5 ? '#201c16' : '#fff5df',
              opacity: (0.05 + rand() * 0.15).toFixed(2)
            }, g);
          }
          x += run;
        }
        y += step;
        row++;
      }
    }

    draw('rect', {
      width: 560,
      height: 220,
      filter: `url(#${filterId})`,
      opacity: 0.48,
      style: 'mix-blend-mode:overlay'
    });
  }

  // =========================================================
  // 1. КАЛЬКУЛЯТОР (на tool.html и на главной index.html)
  // =========================================================
  const calcRoot = byId('calculator');
  if (calcRoot) {
    const tiles = [...calcRoot.querySelectorAll('.tile')];
    const presets = [...calcRoot.querySelectorAll('.preset-btn')];
    const areaInput = byId('area');
    const edgesInput = byId('edges');
    const reserveInput = byId('reserve');
    const errorEl = byId('error');
    const resetBtn = byId('reset');
    const switchOtherBtn = byId('switch-other');
    const openFullLink = byId('open-full-calc');

    const params = new URLSearchParams(location.search);
    let selected = params.get('series') === 'slate' ? 1 : 0;

    if (params.has('area') && parseField(params.get('area'), true) !== null) {
      areaInput.value = params.get('area').replace('.', ',');
    }
    if (params.has('edges') && parseField(params.get('edges'), false) !== null) {
      const e = params.get('edges').replace('.', ',');
      edgesInput.value = e === '0' ? '' : e;
    }
    if (params.get('reserve') === '1' || params.get('reserve') === 'true') {
      reserveInput.checked = true;
    }

    // Отрисовка SVG-образцов на плитках
    tiles.forEach((tile, i) => {
      const svg = tile.querySelector('.art');
      if (svg) renderMasonrySvg(svg, i === 1, `${calcRoot.dataset.instance || 'calc'}-${i}`);
      if (!tile.querySelector('.tick')) {
        const check = document.createElement('span');
        check.className = 'tick';
        check.setAttribute('aria-hidden', 'true');
        const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        icon.setAttribute('viewBox', '0 0 20 20');
        icon.setAttribute('width', '15');
        icon.setAttribute('height', '15');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M3.5 10.5l4.2 4.2L16.5 5.5');
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'currentColor');
        path.setAttribute('stroke-width', '2.6');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        icon.appendChild(path);
        check.appendChild(icon);
        tile.appendChild(check);
      }
      tile.addEventListener('click', () => {
        selected = i;
        update();
      });
    });

    function syncUrl(wall, edge, reserve) {
      const nextParams = new URLSearchParams();
      nextParams.set('series', SERIES[selected].id);
      if (wall !== null) nextParams.set('area', (wall / 100).toString());
      if (reserve) nextParams.set('reserve', '1');
      if (edge !== null && edge > 0) nextParams.set('edges', (edge / 100).toString());

      if (openFullLink) {
        openFullLink.href = 'tool.html?' + nextParams.toString();
      }
      if (calcRoot.dataset.syncUrl === 'true' && typeof history.replaceState === 'function') {
        const nextUrl = location.pathname + '?' + nextParams.toString() + location.hash;
        history.replaceState(null, '', nextUrl);
      }
    }

    function update() {
      const wall = parseField(areaInput.value, true);
      const edge = parseField(edgesInput.value, false);
      const reserve = reserveInput.checked;
      const activeSeries = SERIES[selected];
      const otherSeries = SERIES[1 - selected];

      tiles.forEach((t, i) => t.setAttribute('aria-pressed', String(i === selected)));
      presets.forEach(btn => {
        const presetVal = parseField(btn.dataset.area, true);
        btn.setAttribute('aria-pressed', String(wall !== null && presetVal === wall));
      });

      byId('series').textContent = `${activeSeries.name} · ${activeSeries.packLabel}`;
      areaInput.setAttribute('aria-invalid', String(wall === null));
      edgesInput.setAttribute('aria-invalid', String(edge === null));

      const invalid = wall === null || edge === null;
      errorEl.hidden = !invalid;
      errorEl.textContent = wall === null
        ? 'Площадь стены: введите число от 0,01 до 9999,99 м². Например: 5,1.'
        : edge === null
          ? 'Длина углов: введите число от 0 до 9999,99 пог. м (например, 2,3) или оставьте поле пустым.'
          : '';

      const formulaBox = byId('formula-box');
      const breakdownEl = byId('breakdown');
      const compareEl = byId('compare');
      const reserveHintEl = byId('reserve-preview');

      if (invalid) {
        byId('packs').textContent = 'Нет расчёта';
        byId('coverage').textContent = '';
        if (formulaBox) formulaBox.hidden = true;
        if (breakdownEl) breakdownEl.hidden = true;
        if (compareEl) compareEl.hidden = true;
        if (reserveHintEl) reserveHintEl.textContent = 'Увеличивает расчётную площадь на 10% перед округлением вверх.';
        return;
      }

      const activeRes = computeSeries(wall, activeSeries.packHundredths, reserve);
      const otherRes = computeSeries(wall, otherSeries.packHundredths, reserve);
      const brickRes = selected === 0 ? activeRes : otherRes;
      const slateRes = selected === 1 ? activeRes : otherRes;

      if (reserveHintEl) {
        const plusStr = fmtExact((wall * 10) / 10000);
        const effStr = fmtExact((wall * 110) / 10000);
        reserveHintEl.textContent = reserve
          ? `Добавлено +${plusStr} м² → расчётная площадь ${effStr} м²`
          : `Для ${fmtHundredths(wall)} м² добавит +${plusStr} м² (итого ${effStr} м²)`;
      }

      byId('packs').textContent = packsWord(activeRes.packs);
      byId('coverage').textContent = `покрытие ${fmtHundredths(activeRes.coverageHundredths)} м²`;

      if (formulaBox) {
        formulaBox.hidden = false;
        byId('formula').textContent = buildFormulaText(wall, activeSeries.packHundredths, reserve, activeRes);
      }

      if (breakdownEl) {
        breakdownEl.hidden = false;
        byId('bd-wall').textContent = `${fmtHundredths(wall)} м²`;
        byId('bd-reserve').textContent = reserve
          ? `+${fmtExact(activeRes.reserveArea)} м² (итого ${fmtExact(activeRes.effectiveArea)} м²)`
          : 'Без запаса (0%)';
        byId('bd-surplus').textContent = activeRes.surplusWallHundredths > 0
          ? `+${fmtHundredths(activeRes.surplusWallHundredths)} м² к чистой стене`
          : 'Ровно по площади';
        byId('bd-edges').textContent = edge > 0
          ? `${fmtHundredths(edge)} пог. м (отдельно)`
          : 'Не указаны';
      }

      if (compareEl) {
        compareEl.hidden = false;
        const brickCard = byId('cmp-brick');
        const slateCard = byId('cmp-slate');
        if (brickCard && slateCard) {
          brickCard.dataset.active = String(selected === 0);
          slateCard.dataset.active = String(selected === 1);
          byId('cmp-brick-packs').textContent = packsWord(brickRes.packs);
          byId('cmp-brick-cov').textContent = `${fmtHundredths(brickRes.coverageHundredths)} м² · по 0,25 м²`;
          byId('cmp-slate-packs').textContent = packsWord(slateRes.packs);
          byId('cmp-slate-cov').textContent = `${fmtHundredths(slateRes.coverageHundredths)} м² · по 0,5 м²`;
        }
        if (switchOtherBtn) {
          switchOtherBtn.textContent = `Выбрать «${otherSeries.name}»`;
        }
        byId('basis').textContent = reserve
          ? `Сравнение для ${fmtHundredths(wall)} м² + 10% запаса (${fmtExact(activeRes.effectiveArea)} м²), округление вверх до целых упаковок.`
          : `Сравнение для ${fmtHundredths(wall)} м² без запаса, округление вверх до целых упаковок.`;
      }

      syncUrl(wall, edge, reserve);
    }

    presets.forEach(btn => {
      btn.addEventListener('click', () => {
        areaInput.value = btn.dataset.area;
        update();
      });
    });

    if (switchOtherBtn) {
      switchOtherBtn.addEventListener('click', () => {
        selected = 1 - selected;
        update();
      });
    }

    [areaInput, edgesInput, reserveInput].forEach(el => {
      el.addEventListener('input', update);
      el.addEventListener('change', update);
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        areaInput.value = '5,1';
        edgesInput.value = '';
        reserveInput.checked = false;
        selected = 0;
        update();
        areaInput.focus();
        areaInput.select();
      });
    }

    update();
    calcRoot.hidden = false;
  }

  // =========================================================
  // 2. ИНТЕРАКТИВНАЯ ПРИМЕРКА ПЛОЩАДИ В КАТАЛОГЕ (catalog.html)
  // =========================================================
  const catEstimator = byId('catalog-estimator');
  if (catEstimator) {
    const catArea = byId('cat-area');
    const catReserve = byId('cat-reserve');
    const cards = [...document.querySelectorAll('[data-series-card]')];

    function updateCatalog() {
      const wall = parseField(catArea.value, true);
      const reserve = catReserve.checked;
      catArea.setAttribute('aria-invalid', String(wall === null));

      cards.forEach(card => {
        const seriesId = card.dataset.seriesCard;
        const meta = SERIES.find(s => s.id === seriesId);
        const labelEl = card.querySelector('[data-live-label]');
        const valueEl = card.querySelector('[data-live-value]');
        const linkEl = card.querySelector('[data-calc-link]');

        if (wall === null || !meta) {
          if (labelEl) labelEl.textContent = 'Введите площадь, например 5,1 м²';
          if (valueEl) valueEl.textContent = '—';
          return;
        }

        const res = computeSeries(wall, meta.packHundredths, reserve);
        const wallStr = fmtHundredths(wall);
        if (labelEl) {
          labelEl.textContent = reserve
            ? `На ${wallStr} м² + 10% (${fmtExact(res.effectiveArea)} м²):`
            : `На ${wallStr} м² без запаса:`;
        }
        if (valueEl) {
          valueEl.textContent = `${packsWord(res.packs)} (${fmtHundredths(res.coverageHundredths)} м²)`;
        }
        if (linkEl) {
          const qs = new URLSearchParams();
          qs.set('series', seriesId);
          qs.set('area', (wall / 100).toString());
          if (reserve) qs.set('reserve', '1');
          linkEl.href = 'tool.html?' + qs.toString();
        }
      });
    }

    catArea.addEventListener('input', updateCatalog);
    catReserve.addEventListener('change', updateCatalog);
    updateCatalog();
    catEstimator.hidden = false;
  }
})();
