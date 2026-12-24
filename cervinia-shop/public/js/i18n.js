// Language packs for the shop, shared by the browser (public/js/app.js) and the
// server (lib/priceCheck.js, quote PDF, emails). English is the base language;
// the Italian pack translates screen text, rate-sheet labels and the line names
// that appear on quotes. Rate-sheet data itself (data/*.json) stays in English —
// it is the key the prices are looked up by — and is translated for display only.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CTS_I18N = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // ---------- Italian translations of rate-sheet labels ----------
  const IT_DATA = {
    // airports
    'Milan Malpensa Airport': 'Aeroporto di Milano Malpensa',
    'Turin Caselle Airport': 'Aeroporto di Torino Caselle',
    'Bergamo Airport': 'Aeroporto di Bergamo Orio al Serio',
    'Milan Linate Airport': 'Aeroporto di Milano Linate',
    'Saturdays only; price per group': 'Solo il sabato; prezzo per gruppo',
    'Price per group': 'Prezzo per gruppo',
    'One-way rates, price per group (not per person). Shared shuttles run Saturdays only.':
      'Tariffe per singola tratta, prezzo per gruppo (non a persona). Le navette condivise circolano solo il sabato.',
    // equipment
    'Skis and Poles': 'Sci e bastoncini',
    'Ski Boots': 'Scarponi da sci',
    'Snowboard': 'Snowboard',
    'Snowboard Boots': 'Scarponi da snowboard',
    'Ski Accessories': 'Accessori per lo sci',
    'Ski Set - Skis, Boots & Poles': 'Set sci: sci, scarponi e bastoncini',
    'Snowboard Set - Board & Boots': 'Set snowboard: tavola e scarponi',
    'Kids up to 11 years': 'Bambini fino a 11 anni',
    'Evolution Beginner': 'Evolution principiante',
    'Performance Intermediate': 'Performance intermedio',
    'Excellence Experienced': 'Excellence esperto',
    'Rider up to 13 years': 'Rider fino a 13 anni',
    'Ski Jacket & Pants': 'Giacca e pantaloni da sci',
    'Helmet (Junior)': 'Casco (junior)',
    'Helmet (Adult)': 'Casco (adulto)',
    'Gloves (Junior)': 'Guanti (junior)',
    'Gloves (Adult)': 'Guanti (adulto)',
    'Goggles (Junior)': 'Maschera (junior)',
    'Goggles (Adult)': 'Maschera (adulto)',
    'Storage Lockers': 'Armadietti',
    // lift passes
    'Adult Standard': 'Adulto standard',
    'Senior (>65)': 'Senior (over 65)',
    'Young (U24)': 'Giovane (under 24)',
    '5 days Adults / Children': '5 giorni adulti / bambini',
    '3 days Snowboarding': '3 giorni snowboard',
    'Junior (U17)': 'Junior (under 17)',
    'Over 80': 'Oltre 80 anni',
    'Child (U8)': 'Bambino (under 8)',
    'Season 24 Oct 2026 - 02 May 2027': 'Stagione dal 24 ott 2026 al 2 mag 2027',
    'The optional Zermatt upgrade costs €53 per day at the lift kiosk, weather permitting.':
      "L’estensione facoltativa per Zermatt costa 53 € al giorno alla biglietteria degli impianti, meteo permettendo.",
    // lessons
    'High Season: 06-08 Dec | 20 Dec-11 Jan | 14 Feb-01 Mar | 30 Mar-12 Apr. All other dates are Low Season.':
      'Alta stagione: 6-8 dic | 20 dic-11 gen | 14 feb-1 mar | 30 mar-12 apr. Tutte le altre date rientrano nella bassa stagione.',
    '2 hours': '2 ore',
    '3 hours': '3 ore',
    '4 hours': '4 ore',
    'Full day': 'Giornata intera',
    'Group Lesson — 3 Days (Mon–Fri 10:00–12:30)': 'Lezione di gruppo — 3 giorni (lun–ven 10:00–12:30)',
    'Group Lesson — 5 Days (Mon–Fri 10:00–12:30)': 'Lezione di gruppo — 5 giorni (lun–ven 10:00–12:30)',
    // hotels: price basis
    'Prices in € Per Person for 7 Nights': 'Prezzi in € a persona per 7 notti',
    'Prices in € Per Person for 7 nights Bed & Breakfast': 'Prezzi in € a persona per 7 notti con pernottamento e prima colazione',
    // hotels: rooms
    'Standard Room': 'Camera standard',
    'Luxury room': 'Camera Luxury',
    'Superior Room': 'Camera Superior',
    'Superior Room BB': 'Camera Superior B&B',
    'Deluxe Room BB': 'Camera Deluxe B&B',
    'Junior Suite BB': 'Junior Suite B&B',
    'Classic Double HB': 'Doppia Classic, mezza pensione',
    'Classic Double B&B': 'Doppia Classic, B&B',
    'Superior Double HB': 'Doppia Superior, mezza pensione',
    'Superior Double B&B': 'Doppia Superior, B&B',
    'Superior Cervino HB': 'Superior Cervino, mezza pensione',
    'Superior Cervino B&B': 'Superior Cervino, B&B',
    'Standard Room B&B': 'Camera standard B&B',
    'Suite Room B&B': 'Suite B&B',
    // hotels: child policy labels
    'Under 12 (3rd bed) — 20% off': 'Sotto i 12 anni (3º letto) — sconto del 20%',
    '12+ (3rd bed) — 10% off': 'Dai 12 anni (3º letto) — sconto del 10%',
    '0–3 yrs, in cot — €20/night (+ meals)': '0–3 anni, nel lettino — €20 a notte (+ pasti)',
    '4–6 yrs — 50% off': '4–6 anni — sconto del 50%',
    '7+ yrs (3rd/4th bed) — 35% off': 'Da 7 anni (3º/4º letto) — sconto del 35%',
    // hotels: notes
    '• €1.50 tourist tax per person to be paid to hotel on arrival for Standard Room':
      "• Tassa di soggiorno di €1,50 a persona da pagare in hotel all'arrivo per la camera standard",
    '• No tourist tax payable on Luxury Room (hotel will pay)':
      "• Nessuna tassa di soggiorno da pagare per la camera Luxury (la paga l'hotel)",
    '• Minimum stay 7 nights': '• Soggiorno minimo 7 notti',
    '• Half Board': '• Mezza pensione',
    '• Tourist tax of €1-€2 per person per night not included (Pay hotel direct on arrival)':
      "• Tassa di soggiorno di €1-€2 a persona a notte non inclusa (da pagare direttamente in hotel all'arrivo)",
    '• Third Bed: discount of 20% for children under 12': '• Terzo letto: sconto del 20% per i bambini sotto i 12 anni',
    '• Third Bed: discount of 10% for children over 12': '• Terzo letto: sconto del 10% per i ragazzi sopra i 12 anni',
    '• Supplement DUS 30%': '• Supplemento camera doppia uso singola (DUS) 30%',
    '- 3rd and 4th beds sharing the room with 2 adults:': '- 3º e 4º letto nella camera con 2 adulti:',
    '- From 0 to 3 years in a cot - €20 p/day (plus eventual meals)': '- Da 0 a 3 anni nel lettino: €20 al giorno (più eventuali pasti)',
    '- From 4 to 6 years - 50% discount': '- Da 4 a 6 anni: sconto del 50%',
    '- From 7 years and for 3-4 Adults: 35% discount': '- Da 7 anni in su e per 3-4 adulti: sconto del 35%',
    '- Access to the Wellness Centre is included in the rates.': "- L'accesso al centro benessere è incluso nelle tariffe.",
    '- The Wellness area includes .Swimming Pool, Whirlpool, Kneipp pool, Vitarium,':
      "- L'area benessere comprende piscina, idromassaggio, vasca Kneipp, Vitarium,",
    'as well as the Turkish bath and Sauna': 'nonché bagno turco e sauna',
    '- Children are allowed from 6 years old.': '- I bambini sono ammessi dai 6 anni.',
    '- Access to the Sauna world is permitted from 16 years old.': "- L'accesso al mondo delle saune è consentito dai 16 anni.",
    '- Children from 6 to 12 years must be accompanied by an adult.': '- I bambini dai 6 ai 12 anni devono essere accompagnati da un adulto.',
    'CANCELLATION POLICY:': 'CONDIZIONI DI CANCELLAZIONE:',
    '• Till 30 days before the arrival: no penalty.': "• Fino a 30 giorni prima dell'arrivo: nessuna penale.",
    '• From 29 to 16 days: we keep 30% of the stay.': "• Da 29 a 16 giorni prima dell'arrivo: viene trattenuto il 30% dell'importo del soggiorno.",
    '• From 15 till 7 days: we keep 50% of the stay.': "• Da 15 a 7 giorni prima dell'arrivo: viene trattenuto il 50% dell'importo del soggiorno.",
    '• From 6 to the day of arrival: we keep the full amount of the stay.':
      "• Da 6 giorni prima dell'arrivo fino al giorno stesso: viene trattenuto l'intero importo del soggiorno.",
    '• Half board or B&B': '• Mezza pensione o B&B',
    '• The Tourism tax is not included in these prices.': '• La tassa di soggiorno non è inclusa in questi prezzi.',
    '• €1-€2 per day per person is payable to the hotel': "• €1-€2 al giorno a persona da pagare all'hotel",
    '• Bed & Breakfast': '• Pernottamento e prima colazione (B&B)',
    '• The Tourism tax is not included in these prices. €1-€2 per day per person is payable to the hotel':
      "• La tassa di soggiorno non è inclusa in questi prezzi. €1-€2 al giorno a persona da pagare all'hotel"
  };

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const dateFmt = (locale) => (dateStr) =>
    new Date(`${dateStr}T00:00:00Z`).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const monthFmt = (locale) => (monthStr) =>
    cap(new Date(`${monthStr}T00:00:00Z`).toLocaleDateString(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }));
  // "Sat 16 Jan 2027": a date with its weekday, for travel dates.
  const dayFmt = (locale) => (dateStr) =>
    new Date(`${dateStr}T00:00:00Z`).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

  // ---------- English (the base language: reproduces the original wording exactly) ----------
  const en = {
    code: 'en',
    money: (n) => Number(n).toFixed(2),
    d: (s) => s,
    fmtDate: dateFmt('en-GB'),
    fmtDay: dayFmt('en-GB'),
    monthLabel: monthFmt('en-GB'),
    days: (n) => `${n} day${n === 1 ? '' : 's'}`,
    nights: (n) => `${n} night${n === 1 ? '' : 's'}`,
    typeLabel: (type) => (type === 'shared' ? 'Shared Shuttle' : 'Private Transfer'),
    directionLabel: (dir) => (dir === 'return' ? 'Return' : dir === 'from-resort' ? 'One-way from Cervinia' : 'One-way'),
    names: {
      bookingFee: (airport) => `Transfer Booking Fee — ${airport}`,
      shuttleDepartures: (t, dir) => dir === 'from-resort' ? `Saturday departure: ${t.fromResort} from Cervinia` : `Saturday departures: ${t.toResort} to Cervinia, ${t.fromResort} from Cervinia`,
      // The travel details a customer gives for a transfer, as one line of the quote.
      transferDetails: (t, fmtDay) => {
        const leg = (label, date, flight, time, timeWord) => {
          const bits = [fmtDay(date)];
          if (flight) bits.push(`flight ${flight}`);
          if (time) bits.push(`${timeWord} ${time}`);
          return `${label}: ${bits.join(', ')}`;
        };
        const parts = [];
        if (t.arrivalDate) parts.push(leg('Arrival', t.arrivalDate, t.arrivalFlight, t.arrivalTime, 'lands at'));
        if (t.returnDate) parts.push(leg('Return', t.returnDate, t.returnFlight, t.returnTime, 'departs at'));
        if (t.address) parts.push(`Staying at: ${t.address}`);
        if (t.contact) parts.push(`Contact: ${t.contact}`);
        if (t.luggagePax) parts.push(`${t.luggagePax} pax w/ luggage`);
        if (t.equipmentPax) parts.push(`${t.equipmentPax} pax w/ ski/board equipment`);
        return parts.join(' — ');
      },
      transferPrefix: (airport, typeLabel, dirLabel, guests) => `Airport Transfer — ${airport} (${typeLabel}, ${dirLabel}, ${guests} pax)`,
      equipment: (cat, item, days, date, fmtDate) => `${cat} — ${item} — ${days}${date ? ` — First Ski Day: ${fmtDate(date)}` : ''}`,
      lessonSelection: (name, discipline, level, choices) =>
        discipline ? `${name} — ${choices[discipline]} — ${choices[level]}` : name,
      pass: (tier, days, free, firstSkiDay, fmtDate) => {
        const base = `Ski Lift Pass — ${tier}, ${days}${free ? ' — Keycard only' : ''}`;
        return firstSkiDay && fmtDate ? `${base} — First Ski Day: ${fmtDate(firstSkiDay)}` : base;
      },
      lessonPrivateFlat: (people, duration) => `Private lesson — ${people} pax — ${duration}`,
      lessonPrivate: (people, duration, season, time) =>
        `Private Lesson — ${people} people, ${duration} (${season === 'high' ? 'High Season' : `Low Season, ${time === 'lowAfternoon' ? 'Afternoon' : 'Morning'}`})`,
      lessonGroup: (label, season) => `${label} (${season === 'high' ? 'High Season' : 'Low Season'})`,
      hotelBase: (hotel, room, checkIn, checkOut, nights, fmtDate) =>
        `${hotel} — ${room}, ${fmtDate(checkIn)} – ${fmtDate(checkOut)} (${nights} night${nights === 1 ? '' : 's'})`,
      hotelAdults: (base, qty) => `${base} (${qty} adult${qty > 1 ? 's' : ''})`,
      hotelChildrenStd: (base, qty) => `${base} (${qty} child${qty > 1 ? 'ren' : ''}, standard rate)`,
      hotelChild: (base, tierLabel) => `${base} (Child: ${tierLabel})`
    },
    ui: {
      loadPricingError: 'Could not load pricing — is the server running?',
      loadHotelsError: 'Could not load hotel rates — is the server running?',
      stayingAt: 'Staying at', contact: 'Contact',
      paxLuggage: (n) => `${n} pax w/ luggage`,
      paxEquip: (n) => `${n} pax w/ ski/board equipment`,
      travelTime: (t) => `Travel time: approx. ${t}`,
      // ----- Airport transfers (public/js/transfers.js) -----
      tx: {
        spotTitle: 'Saturday shared shuttle',
        sharedRates: 'Saturday shuttle prices per group, each way',
        spotText: 'Runs between Cervinia and Milan Malpensa or Turin Caselle.',
        toResort: 'To Cervinia', fromResort: 'From Cervinia',
        spotCta: 'See shuttle prices',
        planTitle: 'Transfer shuttle',
        journey: 'Journey', swap: 'Swap direction', routeFrom: 'From', routeTo: 'To', departureDate: 'Departure date', errDeparture: 'Choose a departure date.', oneway: 'One-way', return: 'Return',
        airport: 'Airport', shuttleFlag: 'Shuttle',
        guests: 'Guests',
        moreGuests: 'More than 8 guests? Message us on WhatsApp',
        moreGuestsMsg: "Hello! I'd like a transfer for more than 8 guests.",
        arrivalDate: 'Arrival date', returnDate: 'Return date',
        datesHint: 'Add your dates to check the shared shuttle runs, and to book.',
        travelTime: (t) => `About ${t} to Cervinia`,
        resultsTitle: 'Your transfer price',
        summary: (airport, dir, guests, direction) => `${direction === 'from-resort' ? `Cervinia → ${airport}` : `${airport} ${direction === 'return' ? '⇄' : '→'} Cervinia`} · ${dir} · ${guests} ${guests === 1 ? 'guest' : 'guests'}`,
        selectGuests: "Select the number of passengers to see your price.",
        allIn: (guests) => `All-in price for your group of ${guests}`,
        breakdown: (transfer, fee) => `${transfer} transfer + ${fee} booking fee`,
        euroNote: (eur) => `Quoted in euros: ${eur}`,
        sharedName: 'Shared shuttle', sharedSub: 'Saturdays · fixed times',
        privateName: 'Private transfer', privateSub: 'Any day · just your group',
        privateText: 'A vehicle for your group only, booked for any day of your trip.',
        bestValue: 'Best value for your group',
        chooseShared: 'Book shared shuttle', choosePrivate: 'Book private transfer →', selected: 'Selected ✓',
        privatePartner: 'You’ll complete this booking with our partner, Ski Holiday Transfers.',
        noSharedAirport: (airport) => `Shared shuttles don't run from ${airport}. They run on Saturdays from:`,
        noSharedDate: (date) => `There's no shared shuttle on ${date} — they run on Saturdays.`,
        useSaturday: (date) => `Use ${date}`,
        timesLine: (airport, to, from) => `${airport} → Cervinia ${to} · Cervinia → ${airport} ${from}`,
        detailsKicker: 'Last step', detailsTitle: 'Where do we meet you?',
        change: 'Change',
        tripLegend: 'Your trip', youLegend: 'Your details',
        flightNo: 'Flight number', flightNoPh: 'e.g. BA 2589',
        landsAt: 'Flight lands at', departsAt: 'Flight departs at',
        sharedLeaves: (from, time) => `Your shuttle leaves ${from} at ${time}.`,
        optional: 'optional',
        staying: 'Where are you staying?', stayingPh: 'Flat / apartment name and address',
        luggage: 'Passengers with luggage', equipment: 'Passengers with ski / snowboard equipment',
        name: 'Your name', email: 'Email', mobile: 'Mobile (for the driver)',
        total: 'Total',
        mobileRequired: 'required', request: 'Confirm booking', requesting: 'Sending your request…',
        addTrip: 'Add to my trip', addTripLink: 'Or add it to my trip and keep shopping',
        basketNote: (n) => `You already have ${n} ${n === 1 ? 'item' : 'items'} in your basket. Add this transfer to it and send everything in one enquiry.`,
        noPayment: 'No payment now. We email your quote and confirm availability.',
        agree: 'By sending this you agree to our <a href="/terms.html">Terms &amp; Conditions</a> and <a href="/privacy.html">Privacy Policy</a>.',
        errArrival: 'Please choose your arrival date.',
        errReturn: 'Please choose your return date (on or after your arrival).',
        errSaturday: 'Shared shuttles only run on Saturdays — please choose a Saturday, or switch to a private transfer.',
        errName: 'Please enter your name.',
        errEmail: 'Please enter a valid email address.',
        errMobile: 'Please enter a mobile number the driver can call.'
      },
      free: 'Free',
      people: (n) => `${n} ${n === 1 ? 'person' : 'people'}`,
      morning: 'Morning', afternoon: 'Afternoon',
      selectCheckIn: 'Select your check-in date.',
      checkInSelected: (d) => `Check-in: ${d} — now select your check-out date.`,
      rangeSummary: (a, b, n) => `${a} → ${b} · ${n} night${n > 1 ? 's' : ''}`,
      noChildDiscount: 'No child discount at this property — children are charged at the standard adult rate.',
      childN: (i) => `Child ${i}:`,
      minNights: (n) => `This hotel requires a minimum stay of ${n} nights — please select a longer date range.`,
      basketEmpty: 'Your basket is empty — add some items to get started.',
      remove: 'Remove',
      fxNote: (cur, eur) => `${cur} shown for reference — your quote will be confirmed in euros (${eur} total).`,
      completeTrip: 'Complete your trip',
      guide: {
        hire: 'Equipment hire', days: 'Days', set: 'Skis or snowboard with boots',
        skis: 'Skis or snowboard only', boots: 'Ski or snowboard boots',
        passes: 'Ski lift passes', passCaption: 'Consecutive days · Price per person including keycard',
        lessons: 'Ski and snowboard lessons', group: 'Group lessons', person: 'Per person',
        private: 'Private lessons · Total for your group', people: 'People'
      },
      equipCategories: ['Skis & Boots', 'Snowboard & Boots', 'Skis', 'Snowboard', 'Ski Boots', 'Snowboard Boots'],
      helmet: 'Helmet', equipHelmets: ['Adult', 'Junior (U12)'],
      groupRate: (days, price) => `${days} days · ${price} per person`,
      lessonChoices: { ski: 'Ski', snowboard: 'Snowboard', beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' },
      cats: { stay: 'Stay', transfer: 'Transfer', equipment: 'Equipment', pass: 'Lift Pass', lessons: 'Lessons' },
      feeNote: (fee) => `+ ${fee} booking fee, added as a separate line when you add this to your basket.`,
      keyCardNote: (fee) => `Prices include a ${fee} keycard. Children under 8 and those over 80 pay only for the keycard.`,
      passDobHints: {
        'Senior (>65)': 'Born before 31/05/1962',
        'Young (U24)': 'Born after 31/10/2002',
        'Junior (U17)': 'Born after 31/10/2010',
        'Child (U8)': 'Born after 31/10/2018',
        'Over 80': 'Born before 01/11/1946'
      },
      passFirstSkiDayRequired: 'Please choose a First Ski Day.',
      errBasketEmpty: 'Your basket is empty.',
      errName: 'Please enter a name for the booking.',
      errEmail: 'Please enter a valid email address.',
      sending: 'Sending your enquiry…',
      sendFailed: 'Could not send your enquiry.',
      sendBtn: 'Send Enquiry',
      successPath: '/shop/success.html'
    },
    errors: {
      basketEmpty: 'Your basket is empty.',
      basketTooLarge: 'Your basket is too large — please send it in two enquiries.',
      basketStale: 'Something in your basket looks out of date — please refresh the page and add it again.',
      needName: 'Please enter a name for the enquiry.',
      needEmail: 'Please enter a valid email address.',
      tooMany: 'Too many enquiries just now — please wait a while, or WhatsApp us directly.',
      sharedSaturday: 'Shared shuttles only run on Saturdays — please choose a Saturday, or switch to a private transfer.',
      sendFailed: 'Could not send your enquiry. Please try again or WhatsApp us directly.'
    }
  };

  // ---------- Italian ----------
  const it = {
    code: 'it',
    money: (n) => Number(n).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    d: (s) => IT_DATA[s] || s,
    fmtDate: dateFmt('it-IT'),
    fmtDay: dayFmt('it-IT'),
    monthLabel: monthFmt('it-IT'),
    days: (n) => `${n} giorn${n === 1 ? 'o' : 'i'}`,
    nights: (n) => `${n} nott${n === 1 ? 'e' : 'i'}`,
    typeLabel: (type) => (type === 'shared' ? 'Navetta condivisa' : 'Transfer privato'),
    directionLabel: (dir) => (dir === 'return' ? 'andata e ritorno' : dir === 'from-resort' ? 'solo andata da Cervinia' : 'solo andata'),
    names: {
      bookingFee: (airport) => `Quota di prenotazione transfer — ${airport}`,
      shuttleDepartures: (t, dir) => dir === 'from-resort' ? `Partenza del sabato: ${t.fromResort} da Cervinia` : `Partenze del sabato: ${t.toResort} per Cervinia, ${t.fromResort} da Cervinia`,
      transferDetails: (t, fmtDay) => {
        const leg = (label, date, flight, time, timeWord) => {
          const bits = [fmtDay(date)];
          if (flight) bits.push(`volo ${flight}`);
          if (time) bits.push(`${timeWord} ${time}`);
          return `${label}: ${bits.join(', ')}`;
        };
        const parts = [];
        if (t.arrivalDate) parts.push(leg('Arrivo', t.arrivalDate, t.arrivalFlight, t.arrivalTime, 'atterra alle'));
        if (t.returnDate) parts.push(leg('Ritorno', t.returnDate, t.returnFlight, t.returnTime, 'decolla alle'));
        if (t.address) parts.push(`Alloggio: ${t.address}`);
        if (t.contact) parts.push(`Telefono: ${t.contact}`);
        if (t.luggagePax) parts.push(`${t.luggagePax} pers. con bagagli`);
        if (t.equipmentPax) parts.push(`${t.equipmentPax} pers. con attrezzatura da sci/snowboard`);
        return parts.join(' — ');
      },
      transferPrefix: (airport, typeLabel, dirLabel, guests) => `Transfer aeroportuale — ${airport} (${typeLabel}, ${dirLabel}, ${guests} pers.)`,
      equipment: (cat, item, days, date, fmtDate) => `${cat} — ${item} — ${days}${date ? ` — Primo giorno di sci: ${fmtDate(date)}` : ''}`,
      lessonSelection: (name, discipline, level, choices) =>
        discipline ? `${name} — ${choices[discipline]} — ${choices[level]}` : name,
      pass: (tier, days, free, firstSkiDay, fmtDate) => {
        const base = `Skipass — ${tier}, ${days}${free ? ' — solo key card' : ''}`;
        return firstSkiDay && fmtDate ? `${base} — Primo giorno di sci: ${fmtDate(firstSkiDay)}` : base;
      },
      lessonPrivateFlat: (people, duration) => `Lezione privata — ${people} persone — ${duration}`,
      lessonPrivate: (people, duration, season, time) =>
        `Lezione privata — ${people} ${Number(people) === 1 ? 'persona' : 'persone'}, ${duration.charAt(0).toLowerCase() + duration.slice(1)} (${season === 'high' ? 'alta stagione' : `bassa stagione, ${time === 'lowAfternoon' ? 'pomeriggio' : 'mattina'}`})`,
      lessonGroup: (label, season) => `${label} — ${season === 'high' ? 'alta stagione' : 'bassa stagione'}`,
      hotelBase: (hotel, room, checkIn, checkOut, nights, fmtDate) =>
        `${hotel} — ${room}, ${fmtDate(checkIn)} – ${fmtDate(checkOut)} (${nights} nott${nights === 1 ? 'e' : 'i'})`,
      hotelAdults: (base, qty) => base.replace(/\)$/, `, ${qty} adult${qty > 1 ? 'i' : 'o'})`),
      hotelChildrenStd: (base, qty) => base.replace(/\)$/, `, ${qty} bambin${qty > 1 ? 'i' : 'o'}, tariffa standard)`),
      hotelChild: (base, tierLabel) => base.replace(/\)$/, `, bambino: ${lc(tierLabel)})`)
    },
    ui: {
      loadPricingError: 'Impossibile caricare i prezzi. Riprovate tra poco.',
      loadHotelsError: 'Impossibile caricare le tariffe degli hotel. Riprovate tra poco.',
      stayingAt: 'Alloggio', contact: 'Telefono',
      paxLuggage: (n) => `${n} pers. con bagagli`,
      paxEquip: (n) => `${n} pers. con attrezzatura da sci/snowboard`,
      travelTime: (t) => `Tempo di percorrenza: circa ${t}`,
      tx: {
        spotTitle: 'Navetta condivisa del sabato',
        sharedRates: 'Tariffe della navetta del sabato per gruppo, a tratta',
        spotText: "Collega Cervinia agli aeroporti di Milano Malpensa e Torino Caselle.",
        toResort: 'Per Cervinia', fromResort: 'Da Cervinia',
        spotCta: 'Vedi i prezzi della navetta',
        planTitle: 'Navetta transfer',
        journey: 'Tratta', swap: 'Inverti direzione', routeFrom: 'Da', routeTo: 'A', departureDate: 'Data di partenza', errDeparture: 'Scegliete una data di partenza.', oneway: 'Solo andata', return: 'Andata e ritorno',
        airport: 'Aeroporto', shuttleFlag: 'Navetta',
        guests: 'Persone',
        moreGuests: 'Più di 8 persone? Scriveteci su WhatsApp',
        moreGuestsMsg: 'Buongiorno! Vorrei un transfer per più di 8 persone.',
        arrivalDate: "Data di arrivo", returnDate: 'Data di ritorno',
        datesHint: 'Indicate le date per verificare che la navetta condivisa circoli e per prenotare.',
        travelTime: (t) => `Circa ${t} fino a Cervinia`,
        resultsTitle: 'Il prezzo del vostro transfer',
        summary: (airport, dir, guests, direction) => `${direction === 'from-resort' ? `Cervinia → ${airport}` : `${airport} ${direction === 'return' ? '⇄' : '→'} Cervinia`} · ${dir} · ${guests} ${guests === 1 ? 'persona' : 'persone'}`,
        selectGuests: "Seleziona il numero di passeggeri per vedere il prezzo.",
        allIn: (guests) => `Prezzo tutto incluso per il vostro gruppo di ${guests}`,
        breakdown: (transfer, fee) => `${transfer} di transfer + ${fee} di quota di prenotazione`,
        euroNote: (eur) => `Preventivo in euro: ${eur}`,
        sharedName: 'Navetta condivisa', sharedSub: 'Sabato · orari fissi',
        privateName: 'Transfer privato', privateSub: 'Tutti i giorni · solo il vostro gruppo',
        privateText: 'Un veicolo solo per il vostro gruppo, prenotato per qualsiasi giorno del vostro viaggio.',
        bestValue: 'Più conveniente per il vostro gruppo',
        chooseShared: 'Prenota la navetta condivisa', choosePrivate: 'Prenota il transfer privato →', selected: 'Selezionato ✓',
        privatePartner: 'La prenotazione si completa con il nostro partner, Ski Holiday Transfers.',
        noSharedAirport: (airport) => `Le navette condivise non partono da ${airport}. Circolano il sabato da:`,
        noSharedDate: (date) => `Il ${date} non c'è la navetta condivisa: circola il sabato.`,
        useSaturday: (date) => `Scegli ${date}`,
        timesLine: (airport, to, from) => `${airport} → Cervinia ${to} · Cervinia → ${airport} ${from}`,
        detailsKicker: 'Ultimo passaggio', detailsTitle: 'Dove ci incontriamo?',
        change: 'Modifica',
        tripLegend: 'Il vostro viaggio', youLegend: 'I vostri dati',
        flightNo: 'Numero del volo', flightNoPh: 'es. BA 2589',
        landsAt: 'Il volo atterra alle', departsAt: 'Il volo parte alle',
        sharedLeaves: (from, time) => `La vostra navetta parte da ${from} alle ${time}.`,
        optional: 'facoltativo',
        staying: 'Dove alloggiate?', stayingPh: "Nome dell'appartamento e indirizzo",
        luggage: 'Persone con bagagli', equipment: 'Persone con attrezzatura da sci / snowboard',
        name: 'Il vostro nome', email: 'Email', mobile: 'Cellulare (per l’autista)',
        total: 'Totale',
        mobileRequired: 'obbligatorio', request: 'Conferma prenotazione', requesting: 'Invio della richiesta in corso…',
        addTrip: 'Aggiungi al mio viaggio', addTripLink: 'Oppure aggiungilo al mio viaggio e continua',
        basketNote: (n) => `Avete già ${n} ${n === 1 ? 'articolo' : 'articoli'} nel carrello. Aggiungete questo transfer e inviate tutto in un'unica richiesta.`,
        noPayment: 'Nessun pagamento ora. Vi inviamo il preventivo via email e confermiamo la disponibilità.',
        agree: 'Inviando questa richiesta accettate i nostri <a href="/terms.html">Termini e Condizioni</a> e l’<a href="/privacy.html">Informativa sulla privacy</a>.',
        errArrival: 'Scegliete la data di arrivo.',
        errReturn: 'Scegliete la data di ritorno (uguale o successiva all’arrivo).',
        errSaturday: 'Le navette condivise circolano solo il sabato: scegliete un sabato oppure un transfer privato.',
        errName: 'Inserite il vostro nome.',
        errEmail: 'Inserite un indirizzo email valido.',
        errMobile: 'Inserite un numero di cellulare a cui l’autista possa telefonare.'
      },
      free: 'Gratis',
      people: (n) => `${n} ${n === 1 ? 'persona' : 'persone'}`,
      morning: 'Mattina', afternoon: 'Pomeriggio',
      selectCheckIn: 'Selezionate la data di arrivo.',
      checkInSelected: (d) => `Arrivo: ${d}. Ora selezionate la data di partenza.`,
      rangeSummary: (a, b, n) => `${a} → ${b} · ${n} nott${n > 1 ? 'i' : 'e'}`,
      noChildDiscount: 'Nessuna riduzione per i bambini in questa struttura: pagano la tariffa adulti standard.',
      childN: (i) => `Bambino ${i}:`,
      minNights: (n) => `Questo hotel richiede un soggiorno minimo di ${n} notti: selezionate un periodo più lungo.`,
      basketEmpty: 'Il carrello è vuoto: aggiungete qualcosa per iniziare.',
      remove: 'Rimuovi',
      fxNote: (cur, eur) => `Importi in ${cur} mostrati solo a titolo indicativo: il vostro preventivo sarà confermato in euro (totale ${eur}).`,
      completeTrip: 'Completate il vostro viaggio',
      guide: {
        hire: 'Noleggio attrezzatura', days: 'Giorni', set: 'Sci o snowboard con scarponi',
        skis: 'Solo sci o snowboard', boots: 'Scarponi da sci o snowboard',
        passes: 'Skipass', passCaption: 'Giorni consecutivi · Prezzo a persona con key card inclusa',
        lessons: 'Lezioni di sci e snowboard', group: 'Lezioni di gruppo', person: 'A persona',
        private: 'Lezioni private · Totale per il gruppo', people: 'Persone'
      },
      equipCategories: ['Sci e scarponi', 'Snowboard e scarponi', 'Sci', 'Snowboard', 'Scarponi da sci', 'Scarponi da snowboard'],
      helmet: 'Casco', equipHelmets: ['Adulto', 'Junior (U12)'],
      groupRate: (days, price) => `${days} giorni · ${price} a persona`,
      lessonChoices: { ski: 'Sci', snowboard: 'Snowboard', beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzato' },
      cats: { stay: 'Soggiorno', transfer: 'Transfer', equipment: 'Attrezzatura', pass: 'Skipass', lessons: 'Lezioni' },
      feeNote: (fee) => `+ ${fee} di quota di prenotazione, aggiunta come riga separata quando inserite il transfer nel carrello.`,
      keyCardNote: (fee) => `Il prezzo include la key card da ${fee}. I bambini sotto gli 8 anni e gli over 80 pagano solo la key card.`,
      passDobHints: {
        'Senior (>65)': 'Nato/a prima del 31/05/1962',
        'Young (U24)': 'Nato/a dopo il 31/10/2002',
        'Junior (U17)': 'Nato/a dopo il 31/10/2010',
        'Child (U8)': 'Nato/a dopo il 31/10/2018',
        'Over 80': 'Nato/a prima del 01/11/1946'
      },
      passFirstSkiDayRequired: 'Scegliete il primo giorno di sci.',
      errBasketEmpty: 'Il carrello è vuoto.',
      errName: 'Inserite un nome per la richiesta.',
      errEmail: 'Inserite un indirizzo email valido.',
      sending: 'Invio della richiesta in corso…',
      sendFailed: 'Impossibile inviare la richiesta.',
      sendBtn: 'Invia richiesta',
      successPath: '/shop/it/success.html'
    },
    errors: {
      basketEmpty: 'Il carrello è vuoto.',
      basketTooLarge: 'Il carrello contiene troppi articoli: inviate due richieste separate.',
      basketStale: 'Qualcosa nel carrello potrebbe non essere più aggiornato: ricaricate la pagina e aggiungetelo di nuovo.',
      needName: 'Inserite un nome per la richiesta.',
      needEmail: 'Inserite un indirizzo email valido.',
      tooMany: 'Troppe richieste in questo momento: attendete qualche minuto oppure scriveteci direttamente su WhatsApp.',
      sharedSaturday: 'Le navette condivise circolano solo il sabato: scegliete un sabato oppure un transfer privato.',
      sendFailed: 'Impossibile inviare la richiesta. Riprovate oppure scriveteci direttamente su WhatsApp.'
    }
  };

  const packs = { en, it };
  const get = (code) => packs[code] || en;
  // Saturday shared-shuttle departure times by airport (24-hour clock). Used by
  // the shop page and by the server when it writes the quote lines.
  const SHARED_SHUTTLE_TIMES = {
    'Milan Malpensa Airport': { toResort: '12:00', fromResort: '07:00' },
    'Turin Caselle Airport': { toResort: '12:30', fromResort: '07:30' }
  };

  return { packs, get, en, it, IT_DATA, SHARED_SHUTTLE_TIMES };
});
