// Airport transfers: the Saturday-shuttle spotlight, the planner, the two price
// cards and the short booking form. app.js hands over the language pack, the rate
// sheet and the basket helpers through init(); everything else lives here.
// Prices are never worked out for the quote here: the server rebuilds them from
// the rate sheet (lib/priceCheck.js), so this file only decides what to show.
(function () {
  'use strict';

  const AIRPORT_ORDER = ['Turin Caselle Airport', 'Milan Malpensa Airport', 'Milan Linate Airport', 'Bergamo Airport'];
  const MAX_GUESTS = 8;
  const WHATSAPP = 'https://wa.me/393668794487';

  let ctx = null; // set by init(): { L, pricing, fee, times, fmt, fmtEur, currency, getBasket, addToBasket, prefill }
  let L, T, d;
  let root = null;
  const S = { direction: 'return', airport: null, guests: 0, arrival: '', returnDate: '', choice: null };
  const els = {};
  let luggage = null;
  let equipment = null;

  // ---------- small helpers ----------
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  function todayStr() {
    const t = new Date();
    return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
  }
  const isSaturday = (s) => new Date(`${s}T00:00:00Z`).getUTCDay() === 6;
  function nextSaturday(s) {
    const dt = new Date(`${s}T00:00:00Z`);
    dt.setUTCDate(dt.getUTCDate() + ((6 - dt.getUTCDay() + 7) % 7));
    return dt.toISOString().slice(0, 10);
  }
  // "Turin Caselle Airport" -> "Turin Caselle"; "Aeroporto di Torino Caselle" -> "Torino Caselle"
  const shortName = (a) => d(a).replace(/^Aeroporto (di )?/, '').replace(/ Airport$/, '');
  // "02h15" -> "2h 15"
  function fmtTravel(t) {
    const m = /^0?(\d+)h(\d+)?/.exec(t || '');
    return m ? `${m[1]}h ${m[2] || '00'}` : '';
  }

  // ---------- rates ----------
  function option(type, airport) {
    return ((ctx.pricing.transfers[type] || {}).options || []).find((o) => o.airport === airport) || null;
  }
  function basePrice(type, airport) {
    const o = option(type, airport);
    if (!o || !S.guests) return null;
    const p = type === 'shared' ? (o.pricesByPax || {})[String(S.guests)] : (S.guests <= 2 ? o.price1to2 : o.price3to8);
    return p == null ? null : p;
  }
  // The transfer itself (a return is two journeys); the booking fee is charged once.
  function transferPrice(type) {
    const p = basePrice(type, S.airport);
    return p == null ? null : (S.direction === 'return' ? p * 2 : p);
  }
  const totalPrice = (type) => { const p = transferPrice(type); return p == null ? null : p + ctx.fee; };

  // Is the shared shuttle on offer for this airport and these dates?
  function sharedStatus() {
    if (!option('shared', S.airport)) return { ok: false, reason: 'airport' };
    const dates = [['arrive', S.arrival], ['return', S.direction === 'return' ? S.returnDate : '']];
    const bad = dates.find(([, v]) => v && !isSaturday(v));
    if (bad) return { ok: false, reason: 'date', field: bad[0], date: bad[1] };
    return { ok: true };
  }
  const choiceOk = (type) => (type === 'shared' ? sharedStatus().ok && transferPrice('shared') != null : transferPrice('private') != null);

  // ---------- build the page ----------
  function stepperHtml(label) {
    return `<div class="tx-stepper" role="group" aria-label="${label}"><button type="button" data-step="-1" aria-label="−">−</button><output>0</output><button type="button" data-step="1" aria-label="+">+</button></div>`;
  }
  function wireStepper(node, min, max, value, onChange) {
    const out = node.querySelector('output');
    let v = value;
    out.textContent = v;
    node.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      v = Math.min(max, Math.max(min, v + Number(b.dataset.step)));
      out.textContent = v;
      if (onChange) onChange(v);
    }));
    return { get: () => v };
  }

  function build() {
    const wa = `${WHATSAPP}?text=${encodeURIComponent(T.moreGuestsMsg)}`;
    root.innerHTML = `
      <div class="tx-spot" id="txSpot"></div>

      <div class="tx-plan" id="txPlan">
        <h3 class="tx-plan-title">${T.planTitle}</h3>
        <div class="tx-field">
          <span class="tx-label" id="txDirLabel">${T.journey}</span>
          <div class="tx-seg" id="txDir" role="group" aria-labelledby="txDirLabel">
            <button type="button" data-dir="return">${T.return}</button>
            <button type="button" data-dir="oneway">${T.oneway}</button>
          </div>
          <div class="tx-route">
            <div class="tx-route-endpoints" aria-live="polite" aria-atomic="true">
              <div><span class="tx-label">${T.routeFrom}</span><strong id="txFrom"></strong></div>
              <div><span class="tx-label">${T.routeTo}</span><strong id="txTo"></strong></div>
            </div>
            <button type="button" class="tx-swap" id="txSwap"><span aria-hidden="true">⇄</span> ${T.swap}</button>
          </div>
        </div>
        <div class="tx-field">
          <span class="tx-label" id="txAirLabel">${T.airport}</span>
          <div class="tx-airports" id="txAirports" role="group" aria-labelledby="txAirLabel"></div>
          <p class="tx-hint" id="txTravel"></p>
        </div>
        <div class="tx-row">
          <div class="tx-field">
            <span class="tx-label" id="txGuestsLabel">${T.guests}</span>
            <div id="txGuestsStepper">${stepperHtml(T.guests)}</div>
            <a class="tx-more" href="${wa}" target="_blank" rel="noopener">${T.moreGuests}</a>
          </div>
          <div class="tx-field">
            <label class="tx-label" id="txDateLabel" for="txArrive">${T.arrivalDate}</label>
            <input class="tx-input" type="date" id="txArrive">
          </div>
          <div class="tx-field" id="txReturnField">
            <label class="tx-label" for="txReturn">${T.returnDate}</label>
            <input class="tx-input" type="date" id="txReturn">
          </div>
        </div>
        <p class="tx-msg" id="txDatesMsg" role="status"></p>
      </div>

      <div class="tx-results" id="txResults" aria-live="polite"></div>

      <form class="tx-details" id="txDetails" hidden novalidate aria-labelledby="txDetailsTitle">
        <div class="tx-details-head">
          <span class="tx-kicker">${T.detailsKicker}</span>
          <h3 id="txDetailsTitle">${T.detailsTitle}</h3>
          <p class="tx-choice"><span id="txChoice"></span> <button type="button" class="tx-link" id="txChange">${T.change}</button></p>
        </div>
        <div class="hp-field" aria-hidden="true"><label>Leave this field empty<input type="text" id="txHp" tabindex="-1" autocomplete="off"></label></div>

        <fieldset class="tx-fieldset">
          <legend>${T.tripLegend}</legend>
          <div class="tx-grid">
            <div class="tx-field">
              <label for="txAFlight">${T.flightNo} <span class="tx-opt">(${T.optional})</span></label>
              <input class="tx-input" id="txAFlight" maxlength="12" placeholder="${T.flightNoPh}" autocomplete="off" autocapitalize="characters">
            </div>
            <div class="tx-field">
              <label for="txATime"><span id="txFlightTimeLabel">${T.landsAt}</span> <span class="tx-opt">(${T.optional})</span></label>
              <input class="tx-input" type="time" id="txATime">
            </div>
            <div class="tx-field tx-ret">
              <label for="txRFlight">${T.flightNo} — ${T.return.toLowerCase()} <span class="tx-opt">(${T.optional})</span></label>
              <input class="tx-input" id="txRFlight" maxlength="12" placeholder="${T.flightNoPh}" autocomplete="off" autocapitalize="characters">
            </div>
            <div class="tx-field tx-ret">
              <label for="txRTime">${T.departsAt} <span class="tx-opt">(${T.optional})</span></label>
              <input class="tx-input" type="time" id="txRTime">
            </div>
            <p class="tx-note tx-span" id="txSharedNote" hidden></p>
            <div class="tx-field tx-span">
              <label for="txStay">${T.staying} <span class="tx-opt">(${T.optional})</span></label>
              <input class="tx-input" id="txStay" maxlength="120" placeholder="${T.stayingPh}" autocomplete="off">
            </div>
            <div class="tx-field">
              <span class="tx-label">${T.luggage}</span>
              <div id="txLuggage">${stepperHtml(T.luggage)}</div>
            </div>
            <div class="tx-field">
              <span class="tx-label">${T.equipment}</span>
              <div id="txEquipment">${stepperHtml(T.equipment)}</div>
            </div>
          </div>
        </fieldset>

        <fieldset class="tx-fieldset">
          <legend>${T.youLegend}</legend>
          <div class="tx-grid">
            <div class="tx-field tx-person">
              <label for="txName">${T.name}</label>
              <input class="tx-input" id="txName" maxlength="100" autocomplete="name">
            </div>
            <div class="tx-field tx-person">
              <label for="txEmail">${T.email}</label>
              <input class="tx-input" type="email" id="txEmail" maxlength="200" autocomplete="email">
            </div>
            <div class="tx-field">
              <label for="txMobile">${T.mobile} <span class="tx-opt">(${T.mobileRequired})</span></label>
              <input class="tx-input" type="tel" id="txMobile" required maxlength="40" autocomplete="tel">
            </div>
          </div>
        </fieldset>

        <div class="tx-total"><span>${T.total}</span><strong id="txTotal"></strong></div>
        <p class="tx-fx" id="txFx" hidden></p>
        <p class="tx-note" id="txBasketNote" hidden></p>
        <button type="submit" class="tx-btn tx-btn--accent tx-btn--wide" id="txSubmit"></button>
        <button type="button" class="tx-link tx-center" id="txAddTrip">${T.addTripLink}</button>
        <p class="tx-fine">${T.noPayment}</p>
        <p class="tx-fine">${T.agree}</p>
        <p class="tx-error" id="txError" role="alert"></p>
      </form>`;

    ['Spot', 'Plan', 'Dir', 'Airports', 'Travel', 'Arrive', 'Return', 'ReturnField', 'DatesMsg', 'Results', 'Details',
      'Choice', 'Change', 'Hp', 'AFlight', 'ATime', 'RFlight', 'RTime', 'SharedNote', 'Stay', 'Name', 'Email', 'Mobile',
      'Total', 'Fx', 'BasketNote', 'Submit', 'AddTrip', 'Error'].forEach((k) => { els[k.charAt(0).toLowerCase() + k.slice(1)] = $(`tx${k}`); });

    wireStepper($('txGuestsStepper'), 0, MAX_GUESTS, S.guests, (v) => { S.guests = v; update(); });
    luggage = wireStepper($('txLuggage'), 0, MAX_GUESTS, 0);
    equipment = wireStepper($('txEquipment'), 0, MAX_GUESTS, 0);

    els.dir.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => {
      S.direction = b.dataset.dir;
      setMsg('');
      update();
    }));

    $('txSwap').addEventListener('click', () => {
      S.direction = S.direction === 'from-resort' ? 'oneway' : 'from-resort';
      setMsg('');
      update();
    });

    const min = todayStr();
    els.arrive.min = min;
    els.arrive.addEventListener('change', () => {
      S.arrival = els.arrive.value;
      if (S.returnDate && S.arrival && S.returnDate < S.arrival) { S.returnDate = ''; els.return.value = ''; }
      setMsg('');
      update();
    });
    els.return.addEventListener('change', () => { S.returnDate = els.return.value; setMsg(''); update(); });

    els.change.addEventListener('click', () => {
      S.choice = null;
      update();
      els.plan.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    els.details.addEventListener('submit', (e) => { e.preventDefault(); submit(isTripMode() ? 'trip' : 'direct'); });
    els.addTrip.addEventListener('click', () => submit('trip'));
  }

  function buildSpot() {
    const spot = els.spot;
    const airports = ((ctx.pricing.transfers.shared || {}).options || []).map((o) => o.airport).filter((a) => ctx.times[a]);
    if (!airports.length) { spot.hidden = true; return; }
    const copy = el('div', 'tx-spot-copy');
    copy.append(el('h3', 'tx-spot-title', T.spotTitle), el('p', 'tx-spot-text', T.spotText));
    const cta = el('button', 'tx-btn tx-btn--accent', T.spotCta);
    cta.type = 'button';
    cta.addEventListener('click', () => {
      if (!airports.includes(S.airport)) S.airport = airports[0];
      update();
      els.plan.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    copy.append(cta);

    const table = el('div', 'tx-spot-table');
    airports.forEach((a) => {
      const t = ctx.times[a];
      const col = el('div', 'tx-spot-col');
      col.append(el('span', 'tx-spot-airport', shortName(a)));
      [[`→ ${T.toResort}`, t.toResort], [`← ${T.fromResort}`, t.fromResort]].forEach(([label, time]) => {
        const row = el('div', 'tx-spot-row');
        row.append(el('span', 'tx-spot-label', label), el('strong', 'tx-spot-time', time));
        col.append(row);
      });
      table.append(col);
    });
    spot.append(copy, table);
  }

  function buildSharedRates() {
    const options = ctx.pricing.transfers.shared?.options || [];
    if (!options.length) return;

    const scroll = el('div', 'tx-rates');
    scroll.tabIndex = 0;
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', T.sharedRates);
    const table = el('table');
    table.append(el('caption', '', T.sharedRates));
    const header = table.createTHead().insertRow();
    const groupSizes = Array.from({ length: MAX_GUESTS }, (_, index) => index + 1);
    for (const label of [T.airport, ...groupSizes]) {
      const cell = el('th', '', label);
      cell.scope = 'col';
      header.append(cell);
    }
    const body = table.createTBody();
    for (const option of options) {
      const row = body.insertRow();
      const label = el('th', '', shortName(option.airport));
      label.scope = 'row';
      row.append(label);
      for (const size of groupSizes) {
        const price = option.pricesByPax?.[size];
        row.insertCell().textContent = price == null ? '—' : ctx.fmtEur(price);
      }
    }
    scroll.append(table);
    els.spot.after(scroll);
  }

  // ---------- keeping the page in step with the choices ----------
  function setMsg(text, bad) {
    els.datesMsg.textContent = text || T.datesHint;
    els.datesMsg.classList.toggle('tx-msg--bad', Boolean(text && bad));
  }

  function renderPlanner() {
    const reverse = S.direction === 'from-resort';
    els.dir.querySelectorAll('[data-dir]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.dir === (reverse ? 'oneway' : S.direction)));
    });
    const airport = S.airport ? shortName(S.airport) : T.airport;
    const from = reverse ? 'Cervinia' : airport;
    const to = reverse ? airport : 'Cervinia';
    if ($('txFrom').textContent !== from) $('txFrom').textContent = from;
    if ($('txTo').textContent !== to) $('txTo').textContent = to;
    $('txDateLabel').textContent = reverse ? T.departureDate : T.arrivalDate;
    $('txFlightTimeLabel').textContent = reverse ? T.departsAt : T.landsAt;
    els.airports.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.airport === S.airport)));
    const o = option('shared', S.airport) || option('private', S.airport);
    els.travel.textContent = o && o.travelTime ? T.travelTime(fmtTravel(o.travelTime)) : '';
    els.returnField.hidden = S.direction !== 'return';
    els.return.min = S.arrival || todayStr();
    document.querySelectorAll('#txPlan .tx-input').forEach((i) => i.classList.remove('tx-bad'));
  }

  function renderAirports() {
    els.airports.textContent = '';
    airportList().forEach((a) => {
      const b = el('button', 'tx-airport');
      b.type = 'button';
      b.dataset.airport = a;
      b.append(el('span', 'tx-airport-name', shortName(a)));
      const o = option('shared', a) || option('private', a);
      if (o && o.travelTime) b.append(el('span', 'tx-airport-time', fmtTravel(o.travelTime)));
      if (option('shared', a)) b.append(el('span', 'tx-flag', T.shuttleFlag));
      b.addEventListener('click', () => { S.airport = a; setMsg(''); update(); });
      els.airports.append(b);
    });
  }

  // Only the airports the shared shuttle serves are offered here (Turin and
  // Malpensa); private transfers from any airport are booked with our partner.
  function airportList() {
    const names = new Set();
    (((ctx.pricing.transfers.shared || {}).options) || []).forEach((o) => names.add(o.airport));
    const rank = (a) => { const i = AIRPORT_ORDER.indexOf(a); return i < 0 ? 99 : i; };
    return [...names].sort((a, b) => rank(a) - rank(b));
  }

  function priceBlock(total, transfer) {
    const wrap = el('div', 'tx-pricebox');
    wrap.append(el('div', 'tx-price', ctx.fmt(total)), el('p', 'tx-allin', S.guests ? T.allIn(S.guests) : T.selectGuests));
    // The "transfer + booking fee" breakdown only appears if a fee is ever charged again.
    if (ctx.fee > 0) wrap.append(el('p', 'tx-break', T.breakdown(ctx.fmt(transfer), ctx.fmt(ctx.fee))));
    if (ctx.currency() !== 'EUR') wrap.append(el('p', 'tx-break', T.euroNote(ctx.fmtEur(total))));
    return wrap;
  }

  function chooseButton(type, label, accent) {
    const selected = S.choice === type;
    const b = el('button', `tx-btn ${accent ? 'tx-btn--accent' : 'tx-btn--ghost'} tx-btn--wide`, selected ? T.selected : label);
    b.type = 'button';
    b.disabled = !S.guests;
    b.addEventListener('click', () => choose(type));
    return b;
  }

  const PARTNER_URL = 'https://www.skiholidaytransfers.com/reservation';

  function partnerLink(label) {
    const a = el('a', 'tx-btn tx-btn--ghost tx-btn--wide', label);
    a.href = PARTNER_URL;
    a.target = '_blank';
    a.rel = 'noopener sponsored';
    a.dataset.track = 'transfers';
    a.dataset.from = 'shop-private';
    return a;
  }

  function renderResults() {
    const box = els.results;
    box.textContent = '';
    box.append(el('h3', 'tx-results-title', T.resultsTitle),
      el('p', 'tx-results-sum', T.summary(shortName(S.airport), L.directionLabel(S.direction), S.guests, S.direction)));

    const status = sharedStatus();
    const sharedTotal = S.guests ? totalPrice('shared') : 0;
    // The private transfer is booked with our partner, so no private price is
    // shown here and there is nothing to compare the shared price against
    // (no "best value" tags).
    const grid = el('div', 'tx-cards');

    // Shared shuttle: the featured card
    const shared = el('article', `tx-card tx-card--shared${S.choice === 'shared' ? ' is-selected' : ''}${status.ok ? '' : ' tx-card--off'}`);
    shared.append(el('span', 'tx-kicker', T.spotBadge));
    shared.append(el('h4', 'tx-card-name', T.sharedName), el('p', 'tx-card-sub', T.sharedSub));
    const t = ctx.times[S.airport];
    if (status.reason === 'airport') {
      shared.append(el('p', 'tx-card-note', T.noSharedAirport(shortName(S.airport))));
      const row = el('div', 'tx-switch');
      ((ctx.pricing.transfers.shared || {}).options || []).forEach((o) => {
        const b = el('button', 'tx-btn tx-btn--ghost', shortName(o.airport));
        b.type = 'button';
        b.addEventListener('click', () => { S.airport = o.airport; setMsg(''); update(); });
        row.append(b);
      });
      shared.append(row);
    } else {
      if (sharedTotal != null) shared.append(priceBlock(sharedTotal, transferPrice('shared')));
      if (t) {
        const times = el('div', 'tx-times');
        [[`→ ${T.toResort}`, t.toResort], [`← ${T.fromResort}`, t.fromResort]].forEach(([label, time]) => {
          const row = el('div', 'tx-times-row');
          row.append(el('span', null, label), el('strong', null, time));
          times.append(row);
        });
        shared.append(times);
      }
      if (status.ok) {
        shared.append(chooseButton('shared', T.chooseShared, true));
      } else {
        shared.append(el('p', 'tx-card-note', T.noSharedDate(L.fmtDay(status.date))));
        const fix = el('button', 'tx-btn tx-btn--accent tx-btn--wide', T.useSaturday(L.fmtDay(nextSaturday(status.date))));
        fix.type = 'button';
        fix.addEventListener('click', () => {
          const val = nextSaturday(status.date);
          if (status.field === 'arrive') {
            S.arrival = val;
            els.arrive.value = val;
            if (S.returnDate && S.returnDate < val) { S.returnDate = ''; els.return.value = ''; }
          } else {
            S.returnDate = val;
            els.return.value = val;
          }
          update();
        });
        shared.append(fix);
      }
    }

    // Private transfer
    const priv = el('article', `tx-card${S.choice === 'private' ? ' is-selected' : ''}`);
    priv.append(el('span', 'tx-kicker', T.privateSub));
    priv.append(el('h4', 'tx-card-name', T.privateName), el('p', 'tx-card-sub', T.privateText));
    // Private transfers are booked with our partner, so this is a plain link
    // out: no dates or form needed first. Clicks are counted by the page-wide
    // partner-link counter (data-track).
    priv.append(el('p', 'tx-card-note', T.privatePartner), partnerLink(T.choosePrivate));

    grid.append(shared, priv);
    box.append(grid);
  }

  // ---------- the booking form ----------
  const isTripMode = () => ctx.getBasket().length > 0;

  function renderDetails() {
    const f = els.details;
    if (!S.choice) { f.hidden = true; return; }
    f.hidden = false;
    const type = S.choice;
    els.choice.textContent = `${type === 'shared' ? T.sharedName : T.privateName} · ${T.summary(shortName(S.airport), L.directionLabel(S.direction), S.guests, S.direction)}`;
    const total = totalPrice(type);
    els.total.textContent = ctx.fmt(total);
    els.fx.hidden = ctx.currency() === 'EUR';
    if (!els.fx.hidden) els.fx.textContent = T.euroNote(ctx.fmtEur(total));

    f.querySelectorAll('.tx-ret').forEach((n) => { n.hidden = S.direction !== 'return'; });
    const t = ctx.times[S.airport];
    if (type === 'shared' && t) {
      const bits = S.direction === 'from-resort'
        ? [T.sharedLeaves('Cervinia', t.fromResort)]
        : [T.sharedLeaves(shortName(S.airport), t.toResort)];
      if (S.direction === 'return') bits.push(T.sharedLeaves('Cervinia', t.fromResort));
      els.sharedNote.textContent = bits.join(' ');
      els.sharedNote.hidden = false;
    } else {
      els.sharedNote.hidden = true;
    }

    const trip = isTripMode();
    f.querySelectorAll('.tx-person').forEach((n) => { n.hidden = trip; });
    els.submit.textContent = trip ? T.addTrip : T.request;
    els.addTrip.hidden = trip;
    els.basketNote.hidden = !trip;
    if (trip) els.basketNote.textContent = T.basketNote(ctx.getBasket().length);
  }

  function update() {
    if (!root) return;
    if (S.choice && !choiceOk(S.choice)) S.choice = null;
    renderPlanner();
    renderResults();
    renderDetails();
  }

  function fail(message, input) {
    els.error.textContent = message;
    if (input) { input.classList.add('tx-bad'); input.focus(); }
  }

  // The dates have to be right before the form opens, so they are checked here.
  function datesError() {
    if (!S.arrival) return { message: S.direction === 'from-resort' ? T.errDeparture : T.errArrival, input: els.arrive };
    if (S.direction === 'return' && (!S.returnDate || S.returnDate < S.arrival)) return { message: T.errReturn, input: els.return };
    return null;
  }

  function choose(type) {
    const err = datesError();
    if (err) {
      setMsg(err.message, true);
      err.input.classList.add('tx-bad');
      els.plan.scrollIntoView({ behavior: 'smooth', block: 'start' });
      err.input.focus({ preventScroll: true });
      return;
    }
    if (type === 'shared' && !sharedStatus().ok) { setMsg(T.errSaturday, true); return; }
    S.choice = type;
    els.error.textContent = '';
    update();
    els.details.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const first = isTripMode() ? els.aFlight : els.name;
    first.focus({ preventScroll: true });
  }

  function currentDetails() {
    const ret = S.direction === 'return';
    const reverse = S.direction === 'from-resort';
    return {
      arrivalDate: reverse ? '' : S.arrival,
      arrivalFlight: reverse ? '' : els.aFlight.value.trim(),
      arrivalTime: reverse ? '' : els.aTime.value,
      returnDate: reverse ? S.arrival : ret ? S.returnDate : '',
      returnFlight: reverse ? els.aFlight.value.trim() : ret ? els.rFlight.value.trim() : '',
      returnTime: reverse ? els.aTime.value : ret ? els.rTime.value : '',
      address: els.stay.value.trim(),
      contact: els.mobile.value.trim(),
      luggagePax: luggage.get(),
      equipmentPax: equipment.get()
    };
  }

  function buildItems(details) {
    const type = S.choice;
    const airport = S.airport;
    const base = `transfer-${type}-${airport}-${S.guests}-${S.direction}`;
    // Two different trips of the same kind must not merge into one basket line.
    const json = JSON.stringify(details);
    const basket = ctx.getBasket();
    let id = base;
    for (let n = 2; ; n++) {
      const existing = basket.find((b) => b.id === id);
      if (!existing || JSON.stringify(existing.details) === json) break;
      id = `${base}~${n}`;
    }
    const prefix = L.names.transferPrefix(d(airport), L.typeLabel(type), L.directionLabel(S.direction), S.guests);
    const suffix = L.names.transferDetails(details, L.fmtDay);
    const items = [{ id, name: suffix ? `${prefix} — ${suffix}` : prefix, unitPrice: transferPrice(type), qty: 1, details }];
    if (ctx.fee > 0) items.push({ id: `${id}-fee`, name: L.names.bookingFee(d(airport)), unitPrice: ctx.fee, qty: 1 });
    return items;
  }

  async function submit(mode) {
    els.error.textContent = '';
    els.details.querySelectorAll('.tx-bad').forEach((i) => i.classList.remove('tx-bad'));
    if (!S.choice || !choiceOk(S.choice)) return;
    const dErr = datesError();
    if (dErr) return fail(dErr.message, dErr.input);

    const name = els.name.value.trim();
    const email = els.email.value.trim();
    const mobile = els.mobile.value.trim();
    if (mode === 'direct') {
      if (!name) return fail(T.errName, els.name);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(T.errEmail, els.email);
    }
    if (mobile.replace(/\D/g, '').length < 6) return fail(T.errMobile, els.mobile);

    const items = buildItems(currentDetails());

    if (mode === 'trip') {
      ctx.prefill({ name, email, phone: mobile });
      items.forEach((item) => ctx.addToBasket(item));
      S.choice = null;
      update();
      return;
    }

    const btn = els.submit;
    btn.disabled = true;
    btn.textContent = T.requesting;
    try {
      const res = await fetch('/api/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName: name, customerEmail: email, customerPhone: mobile, lang: L.code, items, hp: els.hp.value || '' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || L.ui.sendFailed);
      window.location.href = `${L.ui.successPath}?session_id=${encodeURIComponent(data.order.id)}`;
    } catch (err) {
      fail(err.message);
      btn.disabled = false;
      btn.textContent = T.request;
    }
  }

  // ---------- public ----------
  function init(context) {
    ctx = context;
    L = ctx.L;
    T = L.ui.tx;
    d = L.d;
    root = $('transferFlow');
    if (!root) return;
    S.airport = airportList()[0];
    build();
    buildSpot();
    buildSharedRates();
    renderAirports();
    setMsg('');
    update();
    const loading = $('txLoading');
    if (loading) loading.remove();
  }

  window.CTS_TRANSFERS = { init, refresh: update };
})();
