// Server-side pricing for enquiry baskets.
//
// The browser sends each basket line with an id that encodes the options the
// customer picked (e.g. "equip-1-2-3", "hotel-Hotel Lyskamm-2026-12-05-...").
// This module rebuilds the unit price AND the line name from that id and the
// rate sheets in /data, so nobody can send a quote with a price or description
// the shop would never have produced. The arithmetic mirrors public/js/app.js.
const fs = require('fs');
const path = require('path');

const I18N = require('../public/js/i18n.js');

const PRICING_PATH = path.join(__dirname, '..', 'data', 'pricing.json');
const HOTELS_PATH = path.join(__dirname, '..', 'data', 'hotels.json');

// No booking fee is charged on transfers any more. (Set this, and the matching
// constant in public/js/app.js, to a euro amount to bring a fee line back.)
const TRANSFER_BOOKING_FEE = 0;
const PASS_SURCHARGE = 2;
const PASS_SEASON_START = '2026-10-24';
const PASS_SEASON_END = '2027-05-02';
const MAX_ITEMS = 40;
const MAX_QTY = 50;
const MAX_SUFFIX = 300;

class BasketError extends Error {}


function cleanText(value, max) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

// ---------- transfers ----------
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

// A YYYY-MM-DD string that is a real calendar date, or ''.
function cleanDate(value) {
  const s = String(value == null ? '' : value).trim();
  if (!DATE_RE.test(s)) return '';
  const d = new Date(`${s}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s ? '' : s;
}
const isSaturday = (dateStr) => new Date(`${dateStr}T00:00:00Z`).getUTCDay() === 6;

function cleanCount(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n <= 8 ? n : 0;
}

// The travel details the customer gave (dates, flights, address ...), checked and
// tidied. Anything that isn't a valid value is simply left out.
function cleanTransferDetails(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const time = (v) => { const s = String(v == null ? '' : v).trim(); return TIME_RE.test(s) ? s : ''; };
  const flight = (v) => cleanText(v, 12).replace(/[^A-Za-z0-9 ]/g, '').trim();
  const details = {
    arrivalDate: cleanDate(raw.arrivalDate),
    arrivalFlight: flight(raw.arrivalFlight),
    arrivalTime: time(raw.arrivalTime),
    returnDate: cleanDate(raw.returnDate),
    returnFlight: flight(raw.returnFlight),
    returnTime: time(raw.returnTime),
    address: cleanText(raw.address, 120),
    contact: cleanText(raw.contact, 40),
    luggagePax: cleanCount(raw.luggagePax),
    equipmentPax: cleanCount(raw.equipmentPax)
  };
  return Object.values(details).some(Boolean) ? details : null;
}

function priceTransfer(pricing, id, clientName, L, rawDetails) {
  // An id can end in "~2", "~3" ... when a customer adds two different trips of the
  // same kind (the price lookup ignores it); a trailing "-fee" marks the booking-fee line.
  const m = id.match(/^transfer-(shared|private)-(.+)-(\d+)-([a-z-]+?)(?:~\d+)?(-fee)?$/);
  if (!m) return null;
  const [, type, airport, guestsStr, direction] = m;
  const feeMatch = Boolean(m[5]);
  const guests = Number(guestsStr);
  const option = (pricing.transfers[type] && pricing.transfers[type].options || []).find((o) => o.airport === airport);
  if (!option) return null;

  if (feeMatch) {
    return { unitPrice: TRANSFER_BOOKING_FEE, name: (P) => P.names.bookingFee(P.d(airport)) };
  }

  const details = cleanTransferDetails(rawDetails);
  // Shared shuttles only run on Saturdays: refuse any other date.
  if (type === 'shared' && details) {
    const dates = [details.arrivalDate, details.returnDate].filter(Boolean);
    if (dates.some((d) => !isSaturday(d))) throw new BasketError(L.errors.sharedSaturday);
  }

  let price;
  if (type === 'shared') price = option.pricesByPax && option.pricesByPax[String(guests)];
  else price = guests <= 2 ? option.price1to2 : option.price3to8;
  if (price == null) return null;
  const unitPrice = direction === 'return' ? price * 2 : price;

  const prefixFor = (P) => P.names.transferPrefix(P.d(airport), P.typeLabel(type), P.directionLabel(direction), guests);
  // The customer's own details (dates, flights, address, contact, luggage) follow
  // the prefix. New bookings send them as structured fields, which are written out
  // here in the right language; older baskets still carry them as text after the prefix.
  let legacySuffix = '';
  if (!details) {
    [L, I18N.en].some((P) => {
      const prefix = prefixFor(P);
      if (!clientName.startsWith(`${prefix} — `)) return false;
      legacySuffix = ` — ${cleanText(clientName.slice(prefix.length + 3), MAX_SUFFIX)}`;
      return true;
    });
  }
  const suffixFor = (P) => (details ? ` — ${P.names.transferDetails(details, P.fmtDay)}` : legacySuffix);
  // Shared shuttles run at fixed times, so the quote states them.
  const times = type === 'shared' ? I18N.SHARED_SHUTTLE_TIMES[airport] : null;
  const timesFor = (P) => (times ? ` — ${P.names.shuttleDepartures(times, direction)}` : '');
  return { unitPrice, name: (P) => prefixFor(P) + timesFor(P) + suffixFor(P) };
}

// ---------- equipment ----------
function priceEquipment(pricing, id) {
  const m = id.match(/^equip-(\d+)-(\d+)-(\d+)(?:-(\d{4}-\d{2}-\d{2}))?$/);
  if (!m) return null;
  const [catIndex, itemIndex, days] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const firstSkiDay = m[4] ? cleanDate(m[4]) : '';
  if (m[4] && (!firstSkiDay || firstSkiDay < PASS_SEASON_START || firstSkiDay > PASS_SEASON_END)) return null;
  const cat = pricing.equipment.categories[catIndex];
  const group = cat && pricing.equipment.data[cat];
  const item = group && group.items[itemIndex];
  const row = group && group.pricesByDays[String(days)];
  const price = row ? row[itemIndex] : null;
  if (item == null || price == null) return null;
  return { unitPrice: price, name: (P) => P.names.equipment(P.d(cat), P.d(item), P.days(days), firstSkiDay, P.fmtDate) };
}

// ---------- lift passes ----------
function pricePass(pricing, id) {
  // Optional trailing date is the First Ski Day. Older baskets without it still price.
  const m = id.match(/^pass-(\d+)-(\d+)(-free)?(?:-(\d{4}-\d{2}-\d{2}))?$/);
  if (!m) return null;
  const tierIndex = Number(m[1]);
  const days = Number(m[2]);
  const firstSkiDay = m[4] ? cleanDate(m[4]) : '';
  if (m[4] && (!firstSkiDay || firstSkiDay < PASS_SEASON_START || firstSkiDay > PASS_SEASON_END)) return null;
  const tierLabel = pricing.liftPasses.tiers[tierIndex];
  if (!tierLabel) return null;

  // Legacy child passes may include "-free". Only the rate sheet sets the fare.
  const base = pricing.liftPasses.pricesByDays[String(days)]?.[tierIndex];
  if (base == null || (m[3] && base !== 0)) return null;
  const free = base === 0;
  const unitPrice = base + PASS_SURCHARGE;
  return { unitPrice, name: (P) => P.names.pass(P.d(tierLabel), P.days(days), free, firstSkiDay, P.fmtDate) };
}

// ---------- lessons ----------
function priceLesson(pricing, id) {
  // Older seasonal IDs still resolve to the matching package at the current rate.
  const privateMatch = id.match(/^lesson-private-(\d+)-(.+)-(?:flat-(ski|snowboard)-(beginner|intermediate|advanced)|(?:high|low)-(?:high|lowMorning|lowAfternoon)(?:-(ski|snowboard)-(beginner|intermediate|advanced))?)$/);
  if (privateMatch) {
    const [, people, duration, discipline, level, legacyDiscipline, legacyLevel] = privateMatch;
    const unitPrice = pricing.lessons.private.rates[people]?.[duration];
    if (typeof unitPrice !== 'number') return null;
    return { unitPrice, name: (P) => P.names.lessonSelection(
      P.names.lessonPrivateFlat(people, P.d(duration)), discipline || legacyDiscipline, level || legacyLevel, P.ui.lessonChoices
    ) };
  }

  const groupMatch = id.match(/^lesson-group-(.+)-(?:flat-(ski|snowboard)-(beginner|intermediate|advanced)|(?:high|low)(?:-(ski|snowboard)-(beginner|intermediate|advanced))?)$/);
  if (groupMatch) {
    const [, groupId, discipline, level, legacyDiscipline, legacyLevel] = groupMatch;
    const group = pricing.lessons.group.find((entry) => entry.id === groupId);
    if (!group || (discipline && discipline !== group.discipline)) return null;
    return { unitPrice: group.price, name: (P) => P.names.lessonSelection(
      P.d(group.label), discipline || legacyDiscipline, level || legacyLevel, P.ui.lessonChoices
    ) };
  }
  return null;
}

// ---------- accommodation ----------
const dateOnly = (s) => new Date(`${s}T00:00:00Z`);
const nightsBetween = (a, b) => Math.round((dateOnly(b) - dateOnly(a)) / 86400000);
function addDays(dateStr, days) {
  const d = dateOnly(dateStr);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function adultUnitTotal(hotel, roomIndex, checkIn, checkOut) {
  const n = nightsBetween(checkIn, checkOut);
  if (n <= 0 || n > 60) return null;
  let total = 0;
  let cursor = checkIn;
  for (let i = 0; i < n; i++) {
    const week = hotel.weeks.find((w) => cursor >= w.arrival && cursor < w.departure);
    const weekPrice = week ? week.prices[roomIndex] : null;
    if (weekPrice == null) return null;
    total += weekPrice / 7;
    cursor = addDays(cursor, 1);
  }
  return total;
}

function childTierCost(tier, adultTotal, nights) {
  switch (tier.mode) {
    case 'free': return 0;
    case 'flatPerNight': return tier.amount * nights;
    case 'percentOff': return adultTotal * (1 - tier.amount / 100);
    default: return adultTotal;
  }
}

function priceHotel(hotels, id, qty) {
  const m = id.match(/^hotel-(.+)-(\d{4}-\d{2}-\d{2})-(\d{4}-\d{2}-\d{2})-(\d+)(?:-(children)|-child-(\d+))?$/);
  if (!m) return null;
  const [, hotelName, checkIn, checkOut, roomStr, childrenFlag, childIdx] = m;
  const hotel = hotels[hotelName];
  if (!hotel) return null;
  const roomIndex = Number(roomStr);
  const roomName = hotel.rooms[roomIndex];
  const nights = nightsBetween(checkIn, checkOut);
  if (!roomName || nights < (hotel.minNights || 1)) return null;
  const adultTotal = adultUnitTotal(hotel, roomIndex, checkIn, checkOut);
  if (adultTotal == null) return null;

  const baseFor = (P) => P.names.hotelBase(hotelName, P.d(roomName), checkIn, checkOut, nights, P.fmtDate);

  if (childrenFlag) {
    if (hotel.childPolicy && hotel.childPolicy.length) return null;
    return { unitPrice: adultTotal, name: (P) => P.names.hotelChildrenStd(baseFor(P), qty) };
  }
  if (childIdx != null) {
    const policy = hotel.childPolicy;
    if (!policy || !policy.length) return null;
    const tier = policy[Number(childIdx)] || policy[0];
    return { unitPrice: childTierCost(tier, adultTotal, nights), name: (P) => P.names.hotelChild(baseFor(P), P.d(tier.label)) };
  }
  return { unitPrice: adultTotal, name: (P) => P.names.hotelAdults(baseFor(P), qty) };
}

// ---------- public API ----------
/**
 * Validates a client basket and returns normalised lines with server-side
 * prices and names. Throws BasketError (safe to show the customer) if any line
 * is unrecognised, so a forged or stale basket is never turned into a quote.
 */
function priceBasket(rawItems, lang) {
  const L = I18N.get(lang);
  if (!Array.isArray(rawItems) || rawItems.length === 0) throw new BasketError(L.errors.basketEmpty);
  if (rawItems.length > MAX_ITEMS) throw new BasketError(L.errors.basketTooLarge);

  const pricing = JSON.parse(fs.readFileSync(PRICING_PATH, 'utf8'));
  const hotels = JSON.parse(fs.readFileSync(HOTELS_PATH, 'utf8')).hotels;

  // With no booking fee, a fee line left over in an older saved basket is simply dropped.
  const items = TRANSFER_BOOKING_FEE > 0
    ? rawItems
    : rawItems.filter((raw) => !(raw && typeof raw.id === 'string' && /^transfer-.+-fee$/.test(raw.id)));
  if (items.length === 0) throw new BasketError(L.errors.basketEmpty);

  return items.map((raw) => {
    const id = cleanText(raw && raw.id, 200);
    const qty = Number(raw && raw.qty);
    if (!id || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      throw new BasketError(L.errors.basketStale);
    }
    const clientName = cleanText(raw.name, 500);

    const priced =
      (id.startsWith('transfer-') && priceTransfer(pricing, id, clientName, L, raw.details)) ||
      (id.startsWith('equip-') && priceEquipment(pricing, id)) ||
      (id.startsWith('pass-') && pricePass(pricing, id)) ||
      (id.startsWith('lesson-') && priceLesson(pricing, id)) ||
      (id.startsWith('hotel-') && priceHotel(hotels, id, qty)) ||
      null;

    if (!priced) {
      throw new BasketError(L.errors.basketStale);
    }
    const unitPrice = priced.unitPrice;
    // `name` is always English (the business's working language, used by the admin
    // dashboard); `nameLocal` is the customer's own language for their quote.
    const line = { name: priced.name(I18N.en), qty, unitPrice, total: unitPrice * qty };
    if (L.code !== 'en') line.nameLocal = priced.name(L);
    return line;
  });
}

module.exports = { priceBasket, BasketError, cleanText };
