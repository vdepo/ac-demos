(() => {
  'use strict';

  /* ---------- 1. Acoustic Suspension Sound Desk (index.html) ---------- */
  const noisesGroup = document.getElementById('noises');
  if (noisesGroup) {
    const PROFILES = [
      {
        id: 'stuk',
        code: 'CH-01 · СТУК',
        name: 'Стук',
        band: 'Условный диапазон: 40–220 Гц (НЧ-импульс)',
        rhythm: 'Прерывистый, привязанный к неровностям',
        profile: 'Резкий ударный пик с быстрым затуханием',
        trigger: 'Кочки, стыки, мелкие ямы, переезд рельсов',
        cursorX: 222,
        windowWidth: 118,
        windowLabel: 'ИМПУЛЬС',
        baseExample: {
          front: '«Спереди справа стучит на мелких неровностях и стыках. На ровном асфальте тихо».',
          rear: '«Сзади глухо постукивает на кочках и при съезде с лежачего полицейского. На ровной дороге шума нет».',
          unknown: '«Под днищем слышен отчётливый стук на мелких неровностях. Откуда именно — спереди или сзади — не понял».'
        },
        tips: [
          'Уточните, стук звонкий (металлический) или глухой.',
          'Вспомните, проявляется ли он при торможении или только на кочках.',
          'Скажите мастеру, усиливается ли стук на повороте руля.'
        ],
        buildPath() {
          const pts = [];
          const spikes = [110, 222, 260, 445, 598];
          for (let x = 16; x <= 744; x += 4) {
            let y = 140;
            for (const sx of spikes) {
              const dx = x - sx;
              if (dx >= -6 && dx <= 72) {
                const env = dx < 0 ? (dx + 6) / 6 : Math.exp(-dx / 14);
                const osc = Math.sin(dx * 0.62) * 86 + Math.cos(dx * 1.15) * 24;
                y += env * osc;
              }
            }
            y += Math.sin(x * 0.23) * 2.2;
            pts.push(`${x === 16 ? 'M' : 'L'}${x} ${y.toFixed(1)}`);
          }
          return pts.join(' ');
        }
      },
      {
        id: 'skrip',
        code: 'CH-02 · СКРИП',
        name: 'Скрип',
        band: 'Условный диапазон: 800–3500 Гц (СЧ/ВЧ-трение)',
        rhythm: 'Тянущийся, совпадает с ходом подвески',
        profile: 'Плотный модулированный пакет при сжатии',
        trigger: 'Лежачие полицейские, раскачка кузова, поворот руля',
        cursorX: 432,
        windowWidth: 146,
        windowLabel: 'ПАКЕТ ТРЕНИЯ',
        baseExample: {
          front: '«Спереди скрипит, когда машина переезжает лежачего полицейского или при повороте руля на малой скорости. Звук появился вчера».',
          rear: '«Сзади скрипит при раскачке кузова и проезде лежачих полицейских. В сухую погоду слышно сильнее».',
          unknown: '«При сжатии подвески на лежачих полицейских появляется затяжной скрип. С какой стороны точнее — не разобрал».'
        },
        tips: [
          'Отметьте, меняется ли скрип в дождь, сырую погоду или после мойки.',
          'Проверьте, слышен ли он при посадке в салон на стоящей машине.',
          'Сообщите, появляется ли звук при повороте руля на месте.'
        ],
        buildPath() {
          const pts = [];
          const bursts = [
            { center: 176, width: 78, amp: 74 },
            { center: 432, width: 92, amp: 88 },
            { center: 635, width: 64, amp: 66 }
          ];
          for (let x = 16; x <= 744; x += 2.5) {
            let y = 140;
            for (const b of bursts) {
              const d = (x - b.center) / b.width;
              if (Math.abs(d) < 1.2) {
                const env = Math.pow(Math.max(0, Math.cos(d * Math.PI * 0.5)), 2.2);
                const carrier = Math.sin(x * 1.35) * 0.72 + Math.sin(x * 2.4) * 0.28;
                y += env * b.amp * carrier;
              }
            }
            y += Math.sin(x * 0.4) * 1.8;
            pts.push(`${x === 16 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
          }
          return pts.join(' ');
        }
      },
      {
        id: 'gul',
        code: 'CH-03 · ГУЛ',
        name: 'Гул',
        band: 'Условный диапазон: 90–450 Гц (ровный фон)',
        rhythm: 'Непрерывный, растёт пропорционально скорости',
        profile: 'Устойчивая несущая волна без пауз',
        trigger: 'Ровный асфальт, набор скорости от 50–60 км/ч',
        cursorX: 356,
        windowWidth: 164,
        windowLabel: 'РОВНЫЙ ФОН',
        baseExample: {
          front: '«Спереди в салоне слышен ровный гул. Чем выше скорость, тем он громче; в плавных поворотах тон немного меняется».',
          rear: '«Сзади при разгоне появляется ровный гул, на ровном асфальте слышно отчётливее всего».',
          unknown: '«В салоне слышен ровный гул. Чем выше скорость, тем он громче. С какой стороны идёт — не понял».'
        },
        tips: [
          'Назовите примерную скорость, с которой гул становится заметным.',
          'Обратите внимание, меняется ли тональность в плавном левом или правом повороте.',
          'Уточните, зависит ли гул от смены покрытия асфальта или от оборотов двигателя.'
        ],
        buildPath() {
          const pts = [];
          for (let x = 16; x <= 744; x += 3) {
            const ramp = 0.62 + 0.38 * ((x - 16) / 728);
            const wave =
              Math.sin(x * 0.19) * 52 +
              Math.sin(x * 0.38 + 0.6) * 14 +
              Math.cos(x * 0.05) * 8;
            const y = 140 + wave * ramp;
            pts.push(`${x === 16 ? 'M' : 'L'}${x} ${y.toFixed(1)}`);
          }
          return pts.join(' ');
        }
      }
    ];

    const tabs = [...noisesGroup.querySelectorAll('button[data-sound]')];
    const zoneButtons = [...document.querySelectorAll('button[data-zone]')];
    const compareCards = [...document.querySelectorAll('[data-compare-card]')];
    const compareSelectBtns = [...document.querySelectorAll('button[data-select-sound]')];

    const scopeChannelEl = document.getElementById('scope-channel');
    const scopeBandEl = document.getElementById('scope-band');
    const waveMainEl = document.getElementById('wave-main');
    const waveGlowEl = document.getElementById('wave-glow');
    const scopeWindowEl = document.getElementById('scope-window');
    const scopeWindowRect = document.getElementById('scope-window-rect');
    const scopeWindowLines = document.getElementById('scope-window-lines');
    const scopeWindowLabel = document.getElementById('scope-window-label');

    const metricRhythmEl = document.getElementById('metric-rhythm');
    const metricProfileEl = document.getElementById('metric-profile');
    const metricTriggerEl = document.getElementById('metric-trigger');
    const exampleEl = document.getElementById('example');
    const tipsEl = document.getElementById('brief-tips');
    const copyBtn = document.getElementById('copy-phrase');
    const copyStatusEl = document.getElementById('copy-status');

    let activeIndex = 0;
    let activeZone = 'front';

    function render(updateUrl = true) {
      const p = PROFILES[activeIndex];

      tabs.forEach((btn, idx) => {
        btn.setAttribute('aria-pressed', String(idx === activeIndex));
      });

      zoneButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.zone === activeZone));
      });

      compareCards.forEach((card) => {
        card.classList.toggle('is-selected', card.dataset.compareCard === p.id);
      });

      const d = p.buildPath();
      if (waveMainEl) waveMainEl.setAttribute('d', d);
      if (waveGlowEl) waveGlowEl.setAttribute('d', d);

      if (scopeWindowEl && scopeWindowRect && scopeWindowLines && scopeWindowLabel) {
        const half = Math.round(p.windowWidth / 2);
        scopeWindowEl.setAttribute('transform', `translate(${p.cursorX} 0)`);
        scopeWindowRect.setAttribute('x', String(-half));
        scopeWindowRect.setAttribute('width', String(p.windowWidth));
        scopeWindowLines.setAttribute('d', `M${-half} 18V248M${half} 18V248`);
        scopeWindowLabel.textContent = p.windowLabel;
      }

      if (scopeChannelEl) scopeChannelEl.textContent = p.code;
      if (scopeBandEl) scopeBandEl.textContent = p.band;
      if (metricRhythmEl) metricRhythmEl.textContent = p.rhythm;
      if (metricProfileEl) metricProfileEl.textContent = p.profile;
      if (metricTriggerEl) metricTriggerEl.textContent = p.trigger;

      if (exampleEl) {
        exampleEl.textContent = p.baseExample[activeZone] || p.baseExample.front;
      }

      if (tipsEl) {
        tipsEl.innerHTML = p.tips
          .map((tip, i) => `<li><span>0${i + 1}</span><div>${tip}</div></li>`)
          .join('');
      }

      if (copyStatusEl) {
        copyStatusEl.textContent = '';
      }

      if (updateUrl && window.history && window.history.replaceState) {
        const url = new URL(window.location.href);
        url.searchParams.set('sound', p.id);
        url.searchParams.set('zone', activeZone);
        window.history.replaceState(null, '', url.toString());
      }
    }

    // Read initial state from URL query params
    const params = new URLSearchParams(window.location.search);
    const initialSound = params.get('sound');
    const initialZone = params.get('zone');
    if (initialSound) {
      const idx = PROFILES.findIndex((item) => item.id === initialSound);
      if (idx !== -1) activeIndex = idx;
    }
    if (initialZone && ['front', 'rear', 'unknown'].includes(initialZone)) {
      activeZone = initialZone;
    }

    tabs.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        activeIndex = idx;
        render(true);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          activeIndex = (idx + 1) % PROFILES.length;
          tabs[activeIndex].focus();
          render(true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          activeIndex = (idx - 1 + PROFILES.length) % PROFILES.length;
          tabs[activeIndex].focus();
          render(true);
        }
      });
    });

    zoneButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeZone = btn.dataset.zone || 'front';
        render(true);
      });
    });

    compareSelectBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = PROFILES.findIndex((item) => item.id === btn.dataset.selectSound);
        if (idx !== -1) {
          activeIndex = idx;
          render(true);
          const consoleEl = document.getElementById('sound-console');
          if (consoleEl) {
            consoleEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });

    if (copyBtn && exampleEl) {
      copyBtn.addEventListener('click', async () => {
        const text = exampleEl.textContent.trim();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          if (copyStatusEl) {
            copyStatusEl.textContent = 'Фраза скопирована в буфер. Ничего не отправлено.';
          }
        } catch {
          if (copyStatusEl) {
            copyStatusEl.textContent = 'Не удалось скопировать автоматически — выделите текст выше. Ничего не отправлено.';
          }
        }
      });
    }

    render(false);
  }

  /* ---------- 2. Pre-lift Visit Checklist (visit.html) ---------- */
  const checklistEl = document.getElementById('visit-checklist');
  if (checklistEl) {
    const STORAGE_KEY = 'hodovka-plus-visit-checklist-v1';
    const boxes = [...checklistEl.querySelectorAll('input[type="checkbox"]')];
    const progressEl = document.getElementById('checklist-progress');
    const resetBtn = document.getElementById('checklist-reset');

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);
        boxes.forEach((cb) => {
          if (typeof saved[cb.id] === 'boolean') {
            cb.checked = saved[cb.id];
          }
        });
      } catch {
        // Ignore storage errors in private mode
      }
    }

    function saveState() {
      try {
        const data = {};
        boxes.forEach((cb) => {
          data[cb.id] = cb.checked;
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // Ignore storage errors
      }
    }

    function syncUI() {
      let done = 0;
      boxes.forEach((cb) => {
        if (cb.checked) done += 1;
        const row = cb.closest('.check-row');
        if (row) row.classList.toggle('is-done', cb.checked);
      });
      if (progressEl) {
        progressEl.textContent = `Готово: ${done} из ${boxes.length}`;
      }
    }

    loadState();
    syncUI();

    boxes.forEach((cb) => {
      cb.addEventListener('change', () => {
        syncUI();
        saveState();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        boxes.forEach((cb) => {
          cb.checked = false;
        });
        syncUI();
        saveState();
      });
    }
  }
})();
