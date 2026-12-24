(() => {
  // Language pack (public/js/i18n.js): screen text, line names and rate-sheet labels.
  const L = window.CTS_I18N.get(document.documentElement.lang === 'it' ? 'it' : 'en');
  const U = L.ui;
  const d = L.d; // translates a rate-sheet label for display (the data itself stays English)

  // No booking fee is charged on transfers any more (keep in step with lib/priceCheck.js).
  const TRANSFER_BOOKING_FEE = 0;

  const state = {
    pricing: null,
    hotels: null,
    // A fee line left in an older saved basket is dropped when there is no fee.
    basket: JSON.parse(localStorage.getItem('cervinia_basket') || '[]')
      .filter((item) => TRANSFER_BOOKING_FEE > 0 || !/^transfer-.+-fee$/.test(String(item && item.id))),
    equip: { catIndex: 0, itemIndex: 0, days: 1, people: 0 },
    pass: { tierIndex: 0, days: 1, guests: 0, firstSkiDay: null },
    lesson: {
      type: 'private',
      people: 0,
      duration: '2 hours',
      groupId: null,
      groupGuests: 0
    },
    hotel: {
      name: null, roomIndex: 0, guests: 1, children: 0, childRateIndexes: [],
      checkIn: null, checkOut: null, calMonth: null
    },
    currency: 'EUR',
    // Fallback rates (approximate) used only if the live rate fetch fails.
    fxRates: { EUR: 1, GBP: 0.87, USD: 1.08 }
  };

  const CURRENCY_SYMBOLS = { EUR: '€', GBP: '£', USD: '$' };

  // All prices are stored and quoted in EUR — this only converts what's
  // DISPLAYED. The enquiry always submits the original EUR amount.
  const fmt = (eur) => {
    const amount = Number(eur) * (state.fxRates[state.currency] || 1);
    return `${CURRENCY_SYMBOLS[state.currency]}${L.money(amount)}`;
  };

  fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=GBP,USD')
    .then((r) => r.json())
    .then((data) => {
      if (data && data.rates) {
        state.fxRates = { EUR: 1, GBP: data.rates.GBP, USD: data.rates.USD };
        // Re-render in case the visitor already switched currency before
        // the live rate arrived (they'd have seen the fallback estimate).
        if (state.currency !== 'EUR' && typeof refreshAllPrices === 'function') refreshAllPrices();
      }
    })
    .catch(() => {
      // Keep the hardcoded fallback rates — currency display is a
      // convenience, not something worth failing loudly over.
    });

  fetch('/api/pricing')
    .then((r) => r.json())
    .then((pricing) => {
      state.pricing = pricing;
      // Refresh saved quotes against the current rate sheet, including legacy IDs.
      for (const item of state.basket) {
        const hire = item.id?.match(/^equip-(\d+)-(\d+)-(\d+)(?:-(\d{4}-\d{2}-\d{2}))?$/);
        const pass = item.id?.match(/^pass-(\d+)-(\d+)(?:-free)?(?:-(\d{4}-\d{2}-\d{2}))?$/);
        if (hire) {
          const [, category, index, days, date] = hire;
          const cat = pricing.equipment.categories[category];
          const group = pricing.equipment.data[cat];
          const price = group?.pricesByDays[days]?.[index];
          if (typeof price === 'number') {
            item.unitPrice = price;
            item.name = L.names.equipment(d(cat), d(group.items[index]), L.days(Number(days)), date, L.fmtDate);
          }
          continue;
        }
        if (pass) {
          const [, tier, days, date] = pass;
          const base = pricing.liftPasses.pricesByDays[days]?.[tier];
          if (typeof base === 'number') {
            item.unitPrice = base + PASS_KEY_CARD_FEE;
            item.name = L.names.pass(d(pricing.liftPasses.tiers[tier]), L.days(Number(days)), base === 0, date, L.fmtDate);
          }
          continue;
        }
        const privateLesson = item.id?.match(/^lesson-private-(\d+)-(.+)-(?:high|low)-(?:high|lowMorning|lowAfternoon)$/);
        const groupLesson = item.id?.match(/^lesson-group-(.+)-(?:high|low)$/);
        if (privateLesson) {
          const [, people, duration] = privateLesson;
          const price = pricing.lessons.private.rates[people]?.[duration];
          if (typeof price === 'number') {
            item.unitPrice = price;
            item.name = L.names.lessonPrivateFlat(people, d(duration));
          }
        } else if (groupLesson) {
          const group = pricing.lessons.group.find((entry) => entry.id === groupLesson[1]);
          if (group) {
            item.unitPrice = group.price;
            item.name = d(group.label);
          }
        }
      }
      initTransfers();
      initEquipment();
      initPasses();
      initLessons();
      renderRateGuide();
      renderBasket();
    })
    .catch(() => {
      document.querySelectorAll('.cat-section').forEach((s) => {
        const sub = s.querySelector('.section-sub');
        if (sub && s.id !== 'accommodation') sub.textContent = U.loadPricingError;
      });
      const loading = document.getElementById('txLoading');
      if (loading) loading.remove();
    });

  fetch('/api/hotels')
    .then((r) => r.json())
    .then((data) => {
      state.hotels = data.hotels;
      initAccommodation();
    })
    .catch(() => {
      const sub = document.getElementById('hotelPriceBasisNote');
      if (sub) sub.textContent = U.loadHotelsError;
    });

  // ---------- helpers ----------
  function renderRateGuide() {
    const guide = document.getElementById('rateGuide');
    const { equipment, liftPasses, lessons } = state.pricing;
    const copy = U.guide;
    const money = new Intl.NumberFormat(L.code === 'it' ? 'it-IT' : 'en-IE', {
      style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2
    });
    function append(parent, tag, text) {
      const node = document.createElement(tag);
      if (text != null) node.textContent = text;
      parent.appendChild(node);
      return node;
    }
    function panel(title) {
      const section = append(guide, 'details');
      append(section, 'summary', title);
      return section;
    }
    function table(parent, title, columns, rows) {
      const box = append(parent, 'div');
      box.tabIndex = 0;
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', title);
      const grid = append(box, 'table');
      append(grid, 'caption', title);
      const header = append(append(grid, 'thead'), 'tr');
      columns.forEach(label => { append(header, 'th', label).scope = 'col'; });
      const body = append(grid, 'tbody');
      for (const [label, ...rates] of rows) {
        const row = append(body, 'tr');
        append(row, 'th', label).scope = 'row';
        rates.forEach(price => append(row, 'td', money.format(price)));
      }
    }

    const hire = panel(copy.hire);
    const tiers = equipment.data['Skis and Poles'].items;
    for (const [category, title] of [
      ['Ski Set - Skis, Boots & Poles', copy.set],
      ['Skis and Poles', copy.skis],
      ['Ski Boots', copy.boots],
      ['Ski Accessories', U.helmet]
    ]) {
      const group = equipment.data[category];
      const helmets = category === 'Ski Accessories';
      const labels = helmets ? ['Helmet (Adult)', 'Helmet (Junior)'] : tiers;
      const indices = labels.map(item => group.items.indexOf(item));
      table(hire, title, [copy.days, ...(helmets ? U.equipHelmets : tiers.map(d))],
        Object.entries(group.pricesByDays).map(([day, values]) => [day, ...indices.map(i => values[i])]));
    }

    const passes = panel(copy.passes);
    append(passes, 'p', U.keyCardNote(money.format(PASS_KEY_CARD_FEE)));
    table(passes, copy.passCaption, [copy.days, ...liftPasses.tiers.map(d)],
      Object.entries(liftPasses.pricesByDays).map(([day, values]) => [day, ...values.map(v => v + PASS_KEY_CARD_FEE)]));
    const ages = append(passes, 'ul');
    for (const tier of liftPasses.tiers) {
      if (!U.passDobHints[tier]) continue;
      const label = tier === 'Over 80' ? 'Super Senior' : d(tier).split(' (')[0];
      append(ages, 'li', label + ' · ' + U.passDobHints[tier]);
    }
    append(passes, 'p', d(liftPasses.notes));

    const school = panel(copy.lessons);
    append(school, 'p', document.getElementById('groupSchedule').textContent);
    table(school, copy.group, [copy.days, copy.person],
      lessons.group.map(g => [g.days, g.price]));
    const priv = lessons.private;
    table(school, copy.private, [copy.people, ...priv.durations.map(d)],
      priv.peopleOptions.map(n => [n, ...priv.durations.map(duration => priv.rates[n][duration])]));
    const panels = { seeHirePrices: hire, seePassPrices: passes, seeLessonPrices: school };
    let trigger;
    const back = document.getElementById('rateBack');
    let returnY;
    const motion = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    for (const [id, target] of Object.entries(panels)) {
      const button = document.getElementById(id);
      button.hidden = false;
      button.addEventListener('click', () => {
        trigger = button;
        returnY = window.scrollY;
        guide.style.setProperty('--guide-offset', (document.querySelector('header').offsetHeight + 12) + 'px');
        for (const panel of Object.values(panels)) panel.open = panel === target;
        back.hidden = false;
        back.focus({ preventScroll: true });
        guide.scrollIntoView({ behavior: motion(), block: 'start' });
      });
    }
    back.addEventListener('click', () => {
      trigger.focus({ preventScroll: true });
      back.hidden = true;
      window.scrollTo({ top: returnY, behavior: motion() });
    });
    guide.hidden = false;
  }

  function buildButtons(container, labels, activeIndex, onClick) {
    container.innerHTML = '';
    labels.forEach((label, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn' + (i === activeIndex ? ' active' : '');
      btn.textContent = label;
      btn.addEventListener('click', () => {
        container.querySelectorAll('.opt-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        onClick(i);
      });
      container.appendChild(btn);
    });
  }

  function sortedDayKeys(obj) {
    return Object.keys(obj).sort((a, b) => Number(a) - Number(b));
  }

  function setupStepper(el, valueEl, onChange, min = 0, max = 20, initial = min) {
    let value = initial;
    valueEl.textContent = value;
    function setValue(v) {
      value = Math.min(max, Math.max(min, v));
      valueEl.textContent = value;
    }
    el.querySelectorAll('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setValue(value + Number(btn.dataset.step));
        onChange(value);
      });
    });
    return { get: () => value, set: setValue };
  }

  // ---------- Transfers ----------
  // The transfer planner, price cards and booking form live in transfers.js.
  // Rates are PER GROUP, not per person: shared shuttles are priced per headcount
  // (1-8), private transfers per group in two tiers (1-2 / 3-8 guests).
  // Saturday shared-shuttle departure times, by airport (shared with the server).
  const SHARED_SHUTTLE_TIMES = window.CTS_I18N.SHARED_SHUTTLE_TIMES;
  const PASS_KEY_CARD_FEE = 2;

  function initTransfers() {
    window.CTS_TRANSFERS.init({
      L,
      pricing: state.pricing,
      fee: TRANSFER_BOOKING_FEE,
      times: SHARED_SHUTTLE_TIMES,
      fmt,
      fmtEur: (eur) => fmt2(eur, 'EUR'),
      currency: () => state.currency,
      getBasket: () => state.basket,
      addToBasket,
      // Carry the contact details over so they aren't typed twice in the basket.
      prefill: ({ name, email, phone }) => {
        [['customerName', name], ['customerEmail', email], ['customerPhone', phone]].forEach(([id, value]) => {
          const input = document.getElementById(id);
          if (input && value && !input.value) input.value = value;
        });
      }
    });
  }

  // ---------- Equipment ----------
  const helmetItems = ['Helmet (Adult)', 'Helmet (Junior)'];

  function initEquipment() {
    const equipment = state.pricing.equipment;
    const accessories = equipment.data['Ski Accessories'];
    const categories = [
      'Ski Set - Skis, Boots & Poles', 'Snowboard Set - Board & Boots',
      'Skis and Poles', 'Snowboard', 'Ski Boots', 'Snowboard Boots'
    ];
    const categoryButtons = document.getElementById('equipCategoryBtns');
    const helmetButtons = document.getElementById('equipHelmetBtns');
    function selectEquipment(category, itemIndex, otherButtons) {
      otherButtons.querySelectorAll('.opt-btn').forEach((button) => button.classList.remove('active'));
      state.equip.catIndex = equipment.categories.indexOf(category);
      state.equip.itemIndex = itemIndex;
      renderEquipItems();
      renderEquipDays();
      updateEquipPrice();
    }
    state.equip.catIndex = equipment.categories.indexOf(categories[0]);
    buildButtons(categoryButtons, U.equipCategories, 0, (i) => selectEquipment(categories[i], 0, helmetButtons));
    buildButtons(helmetButtons, [U.helmet], -1, () => {
      selectEquipment('Ski Accessories', accessories.items.indexOf(helmetItems[0]), categoryButtons);
    });

    const firstSkiDay = document.getElementById('equipFirstSkiDay');
    firstSkiDay.addEventListener('change', updateEquipPrice);

    renderEquipItems();
    renderEquipDays();
    updateEquipPrice();

    setupStepper(
      document.getElementById('equipPeopleStepper'),
      document.getElementById('equipPeopleValue'),
      (v) => { state.equip.people = v; updateEquipPrice(); },
      0,
      10
    );

    document.getElementById('equipAddBtn').addEventListener('click', () => {
      const price = currentEquipPrice();
      if (price == null || !firstSkiDay.reportValidity() || !isPassSeasonDate(firstSkiDay.value)) return;
      const cat = state.pricing.equipment.categories[state.equip.catIndex];
      const item = state.pricing.equipment.data[cat].items[state.equip.itemIndex];
      addToBasket({
        id: `equip-${state.equip.catIndex}-${state.equip.itemIndex}-${state.equip.days}-${firstSkiDay.value}`,
        name: L.names.equipment(d(cat), d(item), L.days(state.equip.days), firstSkiDay.value, L.fmtDate),
        unitPrice: price,
        qty: state.equip.people
      });
    });
  }

  function renderEquipItems() {
    const cat = state.pricing.equipment.categories[state.equip.catIndex];
    const items = state.pricing.equipment.data[cat].items;
    const helmets = cat === 'Ski Accessories';
    const choices = helmets ? helmetItems : items;
    const container = document.getElementById('equipItemBtns');
    const label = container.previousElementSibling;
    if (!label.dataset.original) label.dataset.original = label.textContent;
    label.textContent = helmets ? U.helmet : label.dataset.original;
    const selected = choices.indexOf(items[state.equip.itemIndex]);
    buildButtons(container, helmets ? U.equipHelmets : items.map(d), selected, (i) => {
      state.equip.itemIndex = items.indexOf(choices[i]);
      updateEquipPrice();
    });
  }

  function renderEquipDays() {
    const cat = state.pricing.equipment.categories[state.equip.catIndex];
    const dayKeys = sortedDayKeys(state.pricing.equipment.data[cat].pricesByDays);
    if (!dayKeys.includes(String(state.equip.days))) state.equip.days = Number(dayKeys[0]);
    buildButtons(
      document.getElementById('equipDaysBtns'),
      dayKeys.map((k) => L.days(Number(k))),
      dayKeys.indexOf(String(state.equip.days)),
      (i) => { state.equip.days = Number(dayKeys[i]); updateEquipPrice(); }
    );
  }

  function currentEquipPrice() {
    const cat = state.pricing.equipment.categories[state.equip.catIndex];
    const row = state.pricing.equipment.data[cat].pricesByDays[String(state.equip.days)];
    return row ? row[state.equip.itemIndex] : null;
  }

  function updateEquipPrice() {
    const price = currentEquipPrice();
    const addBtn = document.getElementById('equipAddBtn');
    const note = document.getElementById('equipUnavailable');
    if (price == null) {
      document.getElementById('equipPrice').textContent = '—';
      addBtn.disabled = true;
      note.style.display = 'block';
    } else {
      document.getElementById('equipPrice').textContent = fmt(price * state.equip.people);
      addBtn.disabled = state.equip.people === 0;
      note.style.display = 'none';
    }
  }

  // ---------- Lift Passes ----------
  // Season window for First Ski Day, matching the published 2026/27 rate card.
  const PASS_SEASON_START = '2026-10-24';
  const PASS_SEASON_END = '2027-05-02';

  function isPassSeasonDate(dateStr) {
    return Boolean(dateStr) && dateStr >= PASS_SEASON_START && dateStr <= PASS_SEASON_END;
  }

  function buildPassTierButtons(container, tiers, activeIndex, onClick) {
    container.innerHTML = '';
    const hints = U.passDobHints || {};
    tiers.forEach((tier, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn' + (i === activeIndex ? ' active' : '');
      const hint = hints[tier];
      if (hint) {
        btn.classList.add('opt-btn-stacked');
        const label = document.createElement('span');
        label.className = 'opt-btn-label';
        label.textContent = d(tier);
        const hintEl = document.createElement('span');
        hintEl.className = 'opt-btn-hint';
        hintEl.textContent = hint;
        btn.appendChild(label);
        btn.appendChild(hintEl);
      } else {
        btn.textContent = d(tier);
      }
      btn.addEventListener('click', () => {
        container.querySelectorAll('.opt-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        onClick(i);
      });
      container.appendChild(btn);
    });
  }

  function initPasses() {
    const tiers = state.pricing.liftPasses.tiers;
    const firstSkiDayInput = document.getElementById('passFirstSkiDay');
    const firstSkiDayRequired = document.getElementById('passFirstSkiDayRequired');

    buildPassTierButtons(document.getElementById('passTierBtns'), tiers, 0, (i) => {
      state.pass.tierIndex = i;
      updatePassPrice();
    });

    if (firstSkiDayInput) {
      firstSkiDayInput.min = PASS_SEASON_START;
      firstSkiDayInput.max = PASS_SEASON_END;
      firstSkiDayInput.addEventListener('change', () => {
        const value = firstSkiDayInput.value;
        state.pass.firstSkiDay = isPassSeasonDate(value) ? value : null;
        if (firstSkiDayRequired) firstSkiDayRequired.style.display = 'none';
        updatePassPrice();
      });
    }
    if (firstSkiDayRequired) firstSkiDayRequired.textContent = U.passFirstSkiDayRequired;

    const dayKeys = sortedDayKeys(state.pricing.liftPasses.pricesByDays);
    buildButtons(
      document.getElementById('passDaysBtns'),
      dayKeys.map((k) => L.days(Number(k))),
      0,
      (i) => { state.pass.days = Number(dayKeys[i]); updatePassPrice(); }
    );
    state.pass.days = Number(dayKeys[0]);

    document.getElementById('passSeasonNote').textContent = d(state.pricing.liftPasses.season || '');
    document.getElementById('passZermattNote').textContent = d(state.pricing.liftPasses.notes || '');

    setupStepper(
      document.getElementById('passGuestsStepper'),
      document.getElementById('passGuestsValue'),
      (v) => { state.pass.guests = v; updatePassPrice(); }
    );

    updatePassPrice();

    document.getElementById('passAddBtn').addEventListener('click', () => {
      const unitPrice = currentPassUnitPrice();
      if (unitPrice == null) return;
      if (!isPassSeasonDate(state.pass.firstSkiDay)) {
        if (firstSkiDayRequired) firstSkiDayRequired.style.display = 'block';
        if (firstSkiDayInput) firstSkiDayInput.focus();
        return;
      }
      const tierLabel = state.pricing.liftPasses.tiers[state.pass.tierIndex];
      addToBasket({
        id: `pass-${state.pass.tierIndex}-${state.pass.days}-${state.pass.firstSkiDay}`,
        name: L.names.pass(d(tierLabel), L.days(state.pass.days), unitPrice === PASS_KEY_CARD_FEE, state.pass.firstSkiDay, L.fmtDate),
        unitPrice,
        qty: state.pass.guests
      });
    });
  }


  function currentPassUnitPrice() {
    const row = state.pricing.liftPasses.pricesByDays[String(state.pass.days)];
    const base = row ? row[state.pass.tierIndex] : null;
    return base == null ? null : base + PASS_KEY_CARD_FEE;
  }

  function updatePassPrice() {
    const unit = currentPassUnitPrice();
    const total = unit == null ? null : unit * state.pass.guests;
    document.getElementById('passPrice').textContent =
      total == null ? '—' : fmt(total);
    document.getElementById('passAddBtn').disabled = total == null || !state.pass.guests;
  }

  // ---------- Lessons ----------
  function initLessons() {
    const disciplines = ['ski', 'snowboard'];
    const levels = ['beginner', 'intermediate', 'advanced'];
    let discipline = disciplines[0];
    const level = document.getElementById('lessonLevel');
    const disciplineButtons = document.getElementById('lessonDisciplineBtns');
    buildButtons(disciplineButtons, disciplines.map((key) => U.lessonChoices[key]), 0, (index) => {
      discipline = disciplines[index];
      updateLessonPrice();
      disciplineButtons.querySelectorAll('button').forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === index));
      });
    });
    disciplineButtons.querySelectorAll('button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === 0)));
    levels.forEach((key) => level.add(new Option(U.lessonChoices[key], key)));


    const typeBtns = document.getElementById('lessonTypeBtns');
    typeBtns.querySelectorAll('.opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        typeBtns.querySelectorAll('.opt-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.lesson.type = btn.dataset.type;
        document.getElementById('lessonPrivatePanel').style.display = state.lesson.type === 'private' ? 'block' : 'none';
        document.getElementById('lessonGroupPanel').style.display = state.lesson.type === 'group' ? 'block' : 'none';
        updateLessonPrice();
      });
    });

    // Private panel
    const people = state.pricing.lessons.private.peopleOptions;
    buildButtons(document.getElementById('lessonPeopleBtns'), people.map((p) => U.people(p)), -1, (i) => {
      state.lesson.people = people[i];
      updateLessonPrice();
    });

    const durations = state.pricing.lessons.private.durations;
    buildButtons(document.getElementById('lessonDurationBtns'), durations.map(d), 0, (i) => {
      state.lesson.duration = durations[i];
      updateLessonPrice();
    });

    const options = state.pricing.lessons.group;
    state.lesson.groupId = options[0].id;
    buildButtons(document.getElementById('lessonGroupOptionBtns'), options.map(groupRateLabel), 0, (i) => {
      state.lesson.groupId = options[i].id;
      updateLessonPrice();
    });

    setupStepper(
      document.getElementById('lessonGroupGuestsStepper'),
      document.getElementById('lessonGroupGuestsValue'),
      (v) => { state.lesson.groupGuests = v; updateLessonPrice(); }
    );

    updateLessonPrice();

    document.getElementById('lessonAddBtn').addEventListener('click', () => {
      if (state.lesson.type === 'private') {
        const price = currentPrivateLessonPrice();
        if (price == null) return;
        addToBasket({
          id: `lesson-private-${state.lesson.people}-${state.lesson.duration}-flat-${discipline}-${level.value}`,
          name: L.names.lessonSelection(L.names.lessonPrivateFlat(state.lesson.people, d(state.lesson.duration)), discipline, level.value, U.lessonChoices),
          unitPrice: price,
          qty: 1
        });
      } else {
        const price = currentGroupLessonPrice();
        if (price == null) return;
        const g = state.pricing.lessons.group.find((g) => g.id === state.lesson.groupId);
        addToBasket({
          id: `lesson-group-${g.id}-flat-${discipline}-${level.value}`,
          name: L.names.lessonSelection(d(g.label), discipline, level.value, U.lessonChoices),
          unitPrice: price / state.lesson.groupGuests,
          qty: state.lesson.groupGuests
        });
      }
    });
  }

  function currentPrivateLessonPrice() {
    return state.pricing.lessons.private.rates[state.lesson.people]?.[state.lesson.duration];
  }

  function groupRateLabel(group) {
    return U.groupRate(group.days, fmt(group.price));
  }

  function currentGroupLessonPrice() {
    const g = state.pricing.lessons.group.find((g) => g.id === state.lesson.groupId);
    if (!g) return null;
    const per = g.price;
    return per == null ? null : per * state.lesson.groupGuests;
  }

  function updateLessonPrice() {
    const note = document.getElementById('lessonUnavailable');
    const addBtn = document.getElementById('lessonAddBtn');
    const count = state.lesson.type === 'private' ? state.lesson.people : state.lesson.groupGuests;
    if (!count) {
      document.getElementById('lessonPrice').textContent = fmt(0);
      addBtn.disabled = true;
      note.style.display = 'none';
      return;
    }
    let total = null;

    if (state.lesson.type === 'private') {
      total = currentPrivateLessonPrice();
    } else {
      total = currentGroupLessonPrice();
    }

    if (total == null) {
      document.getElementById('lessonPrice').textContent = '—';
      addBtn.disabled = true;
      note.style.display = 'block';
    } else {
      document.getElementById('lessonPrice').textContent = fmt(total);
      addBtn.disabled = false;
      note.style.display = 'none';
    }
  }

  // ---------- Accommodation ----------
  // Hotels quote fixed weekly package rates (see notes: several require a
  // minimum 7-night stay). The calendar below lets guests pick any check-in/
  // check-out date, so nightly rates are derived by dividing each quoted
  // week's price by 7 and summing across the selected range — that nightly
  // figure was never quoted by the hotel directly.
  function initAccommodation() {
    const hotelNames = Object.keys(state.hotels);
    let childrenStepper;

    const requestedHotel = new URLSearchParams(window.location.search).get('hotel');
    const initialIndex = requestedHotel && hotelNames.includes(requestedHotel) ? hotelNames.indexOf(requestedHotel) : 0;

    buildButtons(document.getElementById('hotelNameBtns'), hotelNames, initialIndex, (i) => {
      state.hotel.name = hotelNames[i];
      state.hotel.roomIndex = 0;
      state.hotel.checkIn = null;
      state.hotel.checkOut = null;
      state.hotel.calMonth = null;
      state.hotel.children = 0;
      state.hotel.childRateIndexes = [];
      if (childrenStepper) childrenStepper.set(0);
      renderHotelCalendar();
      renderHotelRooms();
      renderHotelNotes();
      renderChildRates();
      updateHotelPrice();
    });
    state.hotel.name = hotelNames[initialIndex];

    renderHotelCalendar();
    renderHotelRooms();
    renderHotelNotes();

    document.getElementById('calPrev').addEventListener('click', () => shiftCalMonth(-1));
    document.getElementById('calNext').addEventListener('click', () => shiftCalMonth(1));

    setupStepper(
      document.getElementById('hotelGuestsStepper'),
      document.getElementById('hotelGuestsValue'),
      (v) => { state.hotel.guests = v; updateHotelPrice(); },
      1,
      10
    );

    childrenStepper = setupStepper(
      document.getElementById('hotelChildrenStepper'),
      document.getElementById('hotelChildrenValue'),
      (v) => {
        state.hotel.children = v;
        syncChildRateCount();
        renderChildRates();
        updateHotelPrice();
      },
      0,
      6,
      0
    );

    renderChildRates();
    updateHotelPrice();

    if (requestedHotel && hotelNames.includes(requestedHotel)) {
      document.getElementById('accommodation').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    document.getElementById('hotelAddBtn').addEventListener('click', () => {
      const hotel = state.hotels[state.hotel.name];
      const { checkIn, checkOut } = state.hotel;
      if (!checkIn || !checkOut) return;
      const nights = dateDiffNights(checkIn, checkOut);
      const minNights = hotel.minNights || 1;
      const adultUnitTotal = rangeAdultUnitTotal(hotel, state.hotel.roomIndex, checkIn, checkOut);
      if (adultUnitTotal == null || nights < minNights) return;

      const roomName = hotel.rooms[state.hotel.roomIndex];
      const base = L.names.hotelBase(state.hotel.name, d(roomName), checkIn, checkOut, nights, L.fmtDate);

      addToBasket({
        id: `hotel-${state.hotel.name}-${checkIn}-${checkOut}-${state.hotel.roomIndex}`,
        name: L.names.hotelAdults(base, state.hotel.guests),
        unitPrice: adultUnitTotal,
        qty: state.hotel.guests
      });

      if (state.hotel.children > 0) {
        const policy = hotel.childPolicy;
        if (!policy || policy.length === 0) {
          addToBasket({
            id: `hotel-${state.hotel.name}-${checkIn}-${checkOut}-${state.hotel.roomIndex}-children`,
            name: L.names.hotelChildrenStd(base, state.hotel.children),
            unitPrice: adultUnitTotal,
            qty: state.hotel.children
          });
        } else {
          const counts = {};
          state.hotel.childRateIndexes.forEach((idx) => { counts[idx] = (counts[idx] || 0) + 1; });
          Object.entries(counts).forEach(([idxStr, qty]) => {
            const idx = Number(idxStr);
            const tier = policy[idx] || policy[0];
            const cost = childTierCost(tier, adultUnitTotal, nights);
            addToBasket({
              id: `hotel-${state.hotel.name}-${checkIn}-${checkOut}-${state.hotel.roomIndex}-child-${idx}`,
              name: L.names.hotelChild(base, d(tier.label)),
              unitPrice: cost,
              qty
            });
          });
        }
      }
    });
  }

  function syncChildRateCount() {
    const arr = state.hotel.childRateIndexes;
    while (arr.length < state.hotel.children) arr.push(0);
    arr.length = state.hotel.children;
  }

  function renderChildRates() {
    const container = document.getElementById('hotelChildRates');
    const hotel = state.hotels[state.hotel.name];
    const policy = hotel.childPolicy;
    container.innerHTML = '';
    if (state.hotel.children === 0) return;

    if (!policy || policy.length === 0) {
      const note = document.createElement('p');
      note.className = 'child-rate-note';
      note.textContent = U.noChildDiscount;
      container.appendChild(note);
      return;
    }

    for (let i = 0; i < state.hotel.children; i++) {
      const row = document.createElement('div');
      row.className = 'child-rate-row';
      const label = document.createElement('span');
      label.textContent = U.childN(i + 1);
      const select = document.createElement('select');
      policy.forEach((tier, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = d(tier.label);
        select.appendChild(opt);
      });
      select.value = String(state.hotel.childRateIndexes[i] || 0);
      select.addEventListener('change', () => {
        state.hotel.childRateIndexes[i] = Number(select.value);
        updateHotelPrice();
      });
      row.appendChild(label);
      row.appendChild(select);
      container.appendChild(row);
    }
  }

  function childTierCost(tier, adultUnitTotal, nights) {
    switch (tier.mode) {
      case 'free': return 0;
      case 'flatPerNight': return tier.amount * nights;
      case 'percentOff': return adultUnitTotal * (1 - tier.amount / 100);
      default: return adultUnitTotal;
    }
  }

  function currentHotelChildrenCost(adultUnitTotal, nights) {
    if (state.hotel.children === 0) return 0;
    const hotel = state.hotels[state.hotel.name];
    const policy = hotel.childPolicy;
    if (!policy || policy.length === 0) return adultUnitTotal * state.hotel.children;
    return state.hotel.childRateIndexes.reduce(
      (sum, idx) => sum + childTierCost(policy[idx] || policy[0], adultUnitTotal, nights),
      0
    );
  }

  // ---- date / calendar helpers ----
  function hotelSeasonRange(hotel) {
    const weeks = hotel.weeks;
    return { min: weeks[0].arrival, max: weeks[weeks.length - 1].departure };
  }

  function addDays(dateStr, days) {
    const d = new Date(`${dateStr}T00:00:00`);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function dateDiffNights(checkIn, checkOut) {
    const a = new Date(`${checkIn}T00:00:00`);
    const b = new Date(`${checkOut}T00:00:00`);
    return Math.round((b - a) / 86400000);
  }

  function isoMonth(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  }

  function fmtDate(dateStr) {
    return L.fmtDate(dateStr);
  }

  function nightlyRateForDate(hotel, roomIndex, dateStr) {
    const week = hotel.weeks.find((w) => dateStr >= w.arrival && dateStr < w.departure);
    if (!week) return null;
    const weekPrice = week.prices[roomIndex];
    return weekPrice == null ? null : weekPrice / 7;
  }

  function rangeAdultUnitTotal(hotel, roomIndex, checkIn, checkOut) {
    const n = dateDiffNights(checkIn, checkOut);
    if (n <= 0) return null;
    let total = 0;
    let cursor = checkIn;
    for (let i = 0; i < n; i++) {
      const rate = nightlyRateForDate(hotel, roomIndex, cursor);
      if (rate == null) return null;
      total += rate;
      cursor = addDays(cursor, 1);
    }
    return total;
  }

  function shiftCalMonth(delta) {
    const hotel = state.hotels[state.hotel.name];
    const { min, max } = hotelSeasonRange(hotel);
    const d = new Date(`${state.hotel.calMonth}T00:00:00`);
    d.setMonth(d.getMonth() + delta);
    const next = isoMonth(d);
    if (next < min.slice(0, 7) + '-01' || next > max.slice(0, 7) + '-01') return;
    state.hotel.calMonth = next;
    renderHotelCalendar();
  }

  function renderHotelCalendar() {
    const hotel = state.hotels[state.hotel.name];
    const { min, max } = hotelSeasonRange(hotel);
    if (!state.hotel.calMonth) state.hotel.calMonth = min.slice(0, 7) + '-01';

    const monthDate = new Date(`${state.hotel.calMonth}T00:00:00`);
    document.getElementById('calMonthLabel').textContent = L.monthLabel(state.hotel.calMonth);

    const year = monthDate.getFullYear();
    const monthIdx = monthDate.getMonth();
    const firstOfMonth = new Date(year, monthIdx, 1);
    const startWeekday = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

    const grid = document.getElementById('calGrid');
    grid.innerHTML = '';
    for (let i = 0; i < startWeekday; i++) {
      grid.appendChild(document.createElement('span'));
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day';
      btn.textContent = d;

      const inSeason = dateStr >= min && dateStr <= max;
      if (!inSeason) {
        btn.disabled = true;
      } else {
        btn.addEventListener('click', () => selectCalendarDay(dateStr));
      }

      if (state.hotel.checkIn === dateStr) btn.classList.add('cal-checkin');
      if (state.hotel.checkOut === dateStr) btn.classList.add('cal-checkout');
      if (state.hotel.checkIn && state.hotel.checkOut && dateStr > state.hotel.checkIn && dateStr < state.hotel.checkOut) {
        btn.classList.add('cal-in-range');
      }

      grid.appendChild(btn);
    }

    document.getElementById('calPrev').disabled = state.hotel.calMonth <= min.slice(0, 7) + '-01';
    document.getElementById('calNext').disabled = state.hotel.calMonth >= max.slice(0, 7) + '-01';
  }

  function selectCalendarDay(dateStr) {
    if (!state.hotel.checkIn || state.hotel.checkOut) {
      state.hotel.checkIn = dateStr;
      state.hotel.checkOut = null;
    } else if (dateStr > state.hotel.checkIn) {
      state.hotel.checkOut = dateStr;
    } else {
      state.hotel.checkIn = dateStr;
      state.hotel.checkOut = null;
    }
    renderHotelCalendar();
    updateHotelPrice();
  }

  function renderCalSelectionSummary() {
    const el = document.getElementById('calSelectionSummary');
    if (!state.hotel.checkIn) {
      el.textContent = U.selectCheckIn;
    } else if (!state.hotel.checkOut) {
      el.textContent = U.checkInSelected(fmtDate(state.hotel.checkIn));
    } else {
      const n = dateDiffNights(state.hotel.checkIn, state.hotel.checkOut);
      el.textContent = U.rangeSummary(fmtDate(state.hotel.checkIn), fmtDate(state.hotel.checkOut), n);
    }
  }

  function renderHotelRooms() {
    const hotel = state.hotels[state.hotel.name];
    buildButtons(document.getElementById('hotelRoomBtns'), hotel.rooms.map(d), state.hotel.roomIndex, (i) => {
      state.hotel.roomIndex = i;
      updateHotelPrice();
    });
  }

  function renderHotelNotes() {
    const hotel = state.hotels[state.hotel.name];
    const basisNote = document.getElementById('hotelPriceBasisNote');
    basisNote.dataset.original = d(hotel.priceBasis);
    basisNote.textContent = d(hotel.priceBasis).replace('€', CURRENCY_SYMBOLS[state.currency]);
    document.getElementById('hotelNotesList').innerHTML = hotel.notes.map((n) => `<p>${escapeHtml(d(n))}</p>`).join('');
  }

  function updateHotelPrice() {
    const hotel = state.hotels[state.hotel.name];
    const priceEl = document.getElementById('hotelPrice');
    const addBtn = document.getElementById('hotelAddBtn');
    const note = document.getElementById('hotelUnavailable');
    const minNightsNote = document.getElementById('hotelMinNightsNote');
    renderCalSelectionSummary();

    const { checkIn, checkOut } = state.hotel;
    if (!checkIn || !checkOut) {
      priceEl.textContent = '—';
      addBtn.disabled = true;
      note.style.display = 'none';
      minNightsNote.style.display = 'none';
      return;
    }

    const nights = dateDiffNights(checkIn, checkOut);
    const adultUnitTotal = rangeAdultUnitTotal(hotel, state.hotel.roomIndex, checkIn, checkOut);

    if (adultUnitTotal == null) {
      priceEl.textContent = '—';
      addBtn.disabled = true;
      note.style.display = 'block';
      minNightsNote.style.display = 'none';
      return;
    }
    note.style.display = 'none';

    const minNights = hotel.minNights || 1;
    if (nights < minNights) {
      priceEl.textContent = '—';
      addBtn.disabled = true;
      minNightsNote.textContent = U.minNights(minNights);
      minNightsNote.style.display = 'block';
      return;
    }
    minNightsNote.style.display = 'none';

    const total = adultUnitTotal * state.hotel.guests + currentHotelChildrenCost(adultUnitTotal, nights);
    priceEl.textContent = fmt(total);
    addBtn.disabled = false;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---------- Basket ----------
  function addToBasket(item) {
    const existing = state.basket.find((b) => b.id === item.id);
    if (existing) {
      existing.qty += item.qty;
    } else {
      state.basket.push(item);
    }
    persistBasket();
    renderBasket();
    openBasket();
  }

  function removeFromBasket(id) {
    state.basket = state.basket.filter((b) => b.id !== id);
    persistBasket();
    renderBasket();
  }

  function persistBasket() {
    localStorage.setItem('cervinia_basket', JSON.stringify(state.basket));
  }

  function renderBasket() {
    const container = document.getElementById('basketItems');
    container.innerHTML = '';

    if (state.basket.length === 0) {
      container.innerHTML = `<p class="basket-empty" id="basketEmpty">${U.basketEmpty}</p>`;
    } else {
      state.basket.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'basket-item';
        row.innerHTML = `
          <div>
            <div class="basket-item-name">${escapeHtml(item.name)}</div>
            <div class="basket-item-meta">${item.qty} × ${fmt(item.unitPrice)}</div>
          </div>
          <div class="basket-item-right">
            <div class="basket-item-price">${fmt(item.unitPrice * item.qty)}</div>
            <button class="basket-item-remove" data-id="${item.id}">${U.remove}</button>
          </div>
        `;
        container.appendChild(row);
      });
      container.querySelectorAll('.basket-item-remove').forEach((btn) => {
        btn.addEventListener('click', () => removeFromBasket(btn.dataset.id));
      });
    }

    const total = state.basket.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
    document.getElementById('basketTotal').textContent = fmt(total);
    const count = state.basket.reduce((sum, i) => sum + i.qty, 0);
    document.getElementById('basketCount').textContent = count;

    const fxNote = document.getElementById('fxNote');
    if (fxNote) {
      if (state.currency === 'EUR') {
        fxNote.style.display = 'none';
      } else {
        fxNote.style.display = 'block';
        fxNote.textContent = U.fxNote(state.currency, fmt2(total, 'EUR'));
      }
    }

    renderBasketNudge();
    if (window.CTS_TRANSFERS) window.CTS_TRANSFERS.refresh();
  }

  // Formats a raw EUR amount in a specific currency, independent of the
  // currently selected display currency (used for the "charged in EUR" note).
  function fmt2(eur, currency) {
    const amount = Number(eur) * (state.fxRates[currency] || 1);
    return `${CURRENCY_SYMBOLS[currency]}${L.money(amount)}`;
  }

  // "Complete your trip" nudge — shows which categories are already in the
  // basket and lets the customer jump straight to any they haven't added.
  const TRIP_CATEGORIES = [
    { prefix: 'hotel-', label: U.cats.stay, target: 'accommodation' },
    { prefix: 'transfer-', label: U.cats.transfer, target: 'transfers' },
    { prefix: 'equip-', label: U.cats.equipment, target: 'equipment' },
    { prefix: 'pass-', label: U.cats.pass, target: 'passes' },
    { prefix: 'lesson-', label: U.cats.lessons, target: 'lessons' }
  ];

  function renderBasketNudge() {
    const el = document.getElementById('basketNudge');
    if (!el) return;
    if (state.basket.length === 0) {
      el.innerHTML = '';
      return;
    }

    const chips = TRIP_CATEGORIES.map((cat) => {
      const has = state.basket.some((item) => item.id.startsWith(cat.prefix));
      return has
        ? `<span class="nudge-chip done">✓ ${cat.label}</span>`
        : `<button type="button" class="nudge-chip missing" data-target="${cat.target}">+ ${cat.label}</button>`;
    }).join('');

    el.innerHTML = `<div class="basket-nudge-label">${U.completeTrip}</div><div class="nudge-chips">${chips}</div>`;

    el.querySelectorAll('.nudge-chip.missing').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeBasket();
        document.getElementById(btn.dataset.target).scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function openBasket() {
    document.getElementById('basketDrawer').classList.add('open');
    document.getElementById('basketOverlay').classList.add('open');
    document.body.classList.add('basket-open');
  }
  function closeBasket() {
    document.getElementById('basketDrawer').classList.remove('open');
    document.getElementById('basketOverlay').classList.remove('open');
    document.body.classList.remove('basket-open');
  }

  // ---------- Currency display toggle (estimate only — checkout is always EUR) ----------
  function updateCurrencyNotes() {
    const keyCardNote = document.getElementById('passKeyCardNote');
    if (keyCardNote) keyCardNote.textContent = U.keyCardNote(fmt(PASS_KEY_CARD_FEE));

    const basisNote = document.getElementById('hotelPriceBasisNote');
    if (basisNote && basisNote.dataset.original) {
      basisNote.textContent = basisNote.dataset.original.replace('€', CURRENCY_SYMBOLS[state.currency]);
    }
  }

  function refreshAllPrices() {
    if (state.pricing) {
      if (window.CTS_TRANSFERS) window.CTS_TRANSFERS.refresh();
      updateEquipPrice();
      updatePassPrice();
      document.querySelectorAll('#lessonGroupOptionBtns button').forEach((button, i) => {
        button.textContent = groupRateLabel(state.pricing.lessons.group[i]);
      });
      updateLessonPrice();
    }
    if (state.hotels) updateHotelPrice();
    updateCurrencyNotes();
    renderBasket();
  }

  updateCurrencyNotes();

  const currencySelect = document.getElementById('currencySelect');
  if (currencySelect) {
    currencySelect.addEventListener('change', () => {
      state.currency = currencySelect.value;
      refreshAllPrices();
    });
  }

  document.getElementById('basketToggle').addEventListener('click', openBasket);
  document.getElementById('basketClose').addEventListener('click', closeBasket);
  document.getElementById('basketOverlay').addEventListener('click', closeBasket);

  // ---------- Checkout ----------
  document.getElementById('checkoutBtn').addEventListener('click', async () => {
    const errorEl = document.getElementById('checkoutError');
    errorEl.style.display = 'none';
    const customerName = document.getElementById('customerName').value.trim();
    const customerEmail = document.getElementById('customerEmail').value.trim();
    const customerPhone = document.getElementById('customerPhone').value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (state.basket.length === 0) {
      errorEl.textContent = U.errBasketEmpty;
      errorEl.style.display = 'block';
      return;
    }
    if (!customerName) {
      errorEl.textContent = U.errName;
      errorEl.style.display = 'block';
      return;
    }
    if (!customerEmail || !emailPattern.test(customerEmail)) {
      errorEl.textContent = U.errEmail;
      errorEl.style.display = 'block';
      return;
    }

    const btn = document.getElementById('checkoutBtn');
    btn.disabled = true;
    btn.textContent = U.sending;

    try {
      const res = await fetch('/api/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName, customerEmail, customerPhone, lang: L.code, items: state.basket, hp: (document.getElementById('hpField') || {}).value || '' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || U.sendFailed);
      window.location.href = `${U.successPath}?session_id=${encodeURIComponent(data.order.id)}`;
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.style.display = 'block';
      btn.disabled = false;
      btn.textContent = U.sendBtn;
    }
  });

  // ---------- Category nav ----------
  document.querySelectorAll('.cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.target).scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  const sections = ['accommodation', 'transfers', 'equipment', 'passes', 'lessons'].map((id) => document.getElementById(id));
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        document.querySelectorAll('.cat-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.target === entry.target.id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px' });
  sections.forEach((s) => navObserver.observe(s));
})();

// ---------- Partner-link click counting ----------
// Counts clicks on outbound partner links (no personal data) for the admin report.
(function () {
  function track(e) {
    var a = e.target.closest && e.target.closest('a[data-track]');
    if (!a || !navigator.sendBeacon) return;
    try {
      navigator.sendBeacon('/api/track', new Blob(
        [JSON.stringify({ partner: a.dataset.track, from: a.dataset.from })],
        { type: 'application/json' }
      ));
    } catch (err) { /* never block the link */ }
  }
  document.addEventListener('click', track);
  document.addEventListener('auxclick', track);
})();
