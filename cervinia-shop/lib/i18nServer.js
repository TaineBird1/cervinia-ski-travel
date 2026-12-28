// Customer-facing wording for the quote PDF and the emails the customer receives,
// in English (the original text) and Italian. Messages to the business itself stay
// in English. Shop screen text and line names live in public/js/i18n.js.
const en = {
  code: 'en',
  dateLocale: 'en-GB',
  pdf: {
    quoteRequest: 'Quote Request',
    date: 'Date:',
    enquiryRef: 'Enquiry Ref:',
    status: 'Status:',
    awaiting: 'Awaiting Confirmation',
    description: 'Description',
    qty: 'Qty',
    unitPrice: 'Unit Price',
    total: 'Total',
    subTotal: 'Sub-total',
    estimatedTotal: 'Estimated Total',
    noPayment: 'Payment Options | Click on PayPal for a Secure Card Payment Option below or EFT',
    bankOnPage2: 'Payment options are on page 2. Wait for confirmation before paying for accommodation, transfers or lessons.',
    thanks: "Thank you for your enquiry with Cervinia Travel Services — we don't just go there, we are there.",
    whatsapp: (n) => `Cervinia Travel Services WhatsApp: ${n}`,
    web: (w) => `Web: ${w}`,
    whatsappShort: (n) => `WhatsApp: ${n}`,
    email: (e) => `Email: ${e}`,
    bankTitle: 'Pay by direct bank transfer',
    bankLabels: { accountName: 'Account name', bank: 'Bank', account: 'Account (Conto)', iban: 'IBAN', bic: 'BIC / SWIFT', reference: 'Payment reference' },
    bankNote: (total) => `Bank transfer: pay exactly ${total} — no extra fee. Wait for confirmation before paying for accommodation, transfers or lessons. Use the account name exactly as shown and quote the payment reference.`,
    paypalTitle: 'Pay by PayPal',
    paypalText: ({ amount, fee, pct, total }) => `You can pay ${amount} with PayPal. Wait for confirmation before paying for accommodation, transfers or lessons. This includes a ${pct}% addition (${fee}) to cover PayPal's fee; paying by bank transfer is exactly ${total}, with no extra. Choose "Goods and services" and put your enquiry reference in the note.`,
    paypalLink: 'Pay with PayPal',
    exclTitle: 'Package Cost EXCLUSIONS:',
    exclIntro: 'The following are NOT included in the package price unless specifically stated otherwise.',
    exclList: [
      'Airfare, airport taxes, and surcharges, unless flights are specifically included.',
      'Ski Lessons, which are an optional extra, and payable in the resort/village, unless stated otherwise.',
      'Entertainment programmes, which are optional extras unless stated otherwise.',
      'Meals and drinks not specifically included in the itinerary.',
      'Local tourist tax is payable directly on check-in, estimated at €2 - €3 per person, per night. U15 are Free.',
      'Any services not specifically listed under the package inclusions.',
      'Personal expenses, including but not limited to shopping, gratuities, and additional services.',
      'Early check-in and late check-out, unless specifically included.',
      'Passport and visa costs.',
      'Courier fees, where applicable.'
    ],
    availability: 'This package is subject to availability and supplier rate changes. When you are ready to book your ski holiday, please contact us for an official quotation and the most up-to-date pricing.',
    docsTitle: 'Travel Documents and Visas',
    docsList: [
      'A Valid passport is required, and is recommended it remains valid for at least six (6) months after the return date and contains a minimum of two (2) blank pages, as required for International Travel.',
      'Travellers are personally responsible for obtaining all necessary permits, visas, and meeting all entry requirements. Please check with the relevant authorities to ensure compliance before departure.',
      "It is the traveller's sole responsibility to ensure that they meet all health, vaccination, immunisation requirements for international travel."
    ],
    estimateNote: 'This is a price estimate, not a confirmed booking — we confirm availability and pricing for accommodation, transfers and lessons. Ski passes and equipment hire need no confirmation.',
    importantTitle: 'Important Information',
    importantList: [
      'Any increase in supplier costs, including but not limited to hotels, airlines, transfers, exchange rates, or related travel services may result in an increase to the final tour cost.',
      'Cervinia Travel Services will make every effort to ensure that all arrangements and services are professionally handled. However, we reserve the right to amend the itinerary where necessary due to supplier changes, operational requirements, availability, or circumstances beyond our control.',
      'All quotes are subject to our Terms and Conditions that are to be read, understood and accepted.'
    ],
    visit: (w) => `Visit our website: ${w}`,
    eoe: 'E&OE (Errors and Omissions Excepted)',
    guest: 'Guest'
  },
  email: {
    quoteSubject: (id) => `Your Cervinia Travel Services quote — ${id}`,
    quoteBody: ({ name, total }) => ({
      greeting: `Hi ${name || 'there'},`,
      intro: `Thanks for your enquiry with Cervinia Travel Services! Here's a copy of your requested itinerary, totalling €${total}.`,
      estimate: 'This is a price estimate based on current rates — no payment has been taken. We will confirm availability for accommodation, transfers and lessons within 24 hours. Ski passes and equipment hire need no confirmation.',
      bankIntro: 'Paying by bank transfer.',
      bankIntroRest: (total) => ` Pay exactly ${total}, with no extra fee. Wait for confirmation before paying for accommodation, transfers or lessons.`,
      paypalIntro: 'Paying by PayPal.',
      paypalRest: (pct, fee) => ` You can pay with PayPal. Wait for confirmation before paying for accommodation, transfers or lessons. PayPal payments include a ${pct}% addition (${fee}) to cover PayPal's fee; the bank transfer below is the exact quote amount with no extra. Choose "Goods and services" and put your reference in the note:`,
      paypalLink: (amount) => `Pay €${amount} with PayPal`,
      attached: 'Your quote is attached to this email.',
      questions: 'Questions in the meantime? WhatsApp us any time:',
      tagline: "We don't just go there, we are there."
    }),
    ackSubject: 'We received your enquiry — Cervinia Travel Services',
    ackBody: ({ name, arrival, departure }) => ({
      greeting: `Hi ${name},`,
      body: `Thanks for getting in touch with Cervinia Travel Services! We've received your enquiry for ${arrival} to ${departure} and our local team will check availability and be in touch within 24 hours (CET) with a tailored quote.`,
      questions: 'Questions in the meantime? WhatsApp us any time:',
      tagline: "We don't just go there, we are there."
    })
  }
};

const it = {
  code: 'it',
  dateLocale: 'it-IT',
  pdf: {
    quoteRequest: 'Richiesta di preventivo',
    date: 'Data:',
    enquiryRef: 'Rif. richiesta:',
    status: 'Stato:',
    awaiting: 'In attesa di conferma',
    description: 'Descrizione',
    qty: 'Qtà',
    unitPrice: 'Prezzo unit.',
    total: 'Totale',
    subTotal: 'Subtotale',
    estimatedTotal: 'Totale stimato',
    noPayment: 'NESSUN PAGAMENTO ADDEBITATO — SOLO PREVENTIVO',
    bankOnPage2: 'Le opzioni di pagamento sono a pagina 2. Attendete la conferma per alloggio, transfer o lezioni.',
    thanks: 'Grazie per la vostra richiesta a Cervinia Travel Services — non ci andiamo soltanto: ci viviamo.',
    whatsapp: (n) => `Cervinia Travel Services WhatsApp: ${n}`,
    web: (w) => `Sito: ${w}`,
    whatsappShort: (n) => `WhatsApp: ${n}`,
    email: (e) => `Email: ${e}`,
    bankTitle: 'Pagamento con bonifico bancario',
    bankLabels: { accountName: 'Intestatario del conto', bank: 'Banca', account: 'Conto', iban: 'IBAN', bic: 'BIC / SWIFT', reference: 'Causale' },
    bankNote: (total) => `Bonifico bancario: pagate esattamente ${total}, senza costi aggiuntivi. Attendete la conferma prima di pagare per alloggio, transfer o lezioni. Indicate l'intestatario del conto esattamente come riportato e riportate il riferimento di pagamento come causale.`,
    paypalTitle: 'Pagamento con PayPal',
    paypalText: ({ amount, fee, pct, total }) => `Potete pagare ${amount} con PayPal. Attendete la conferma per alloggio, transfer o lezioni. L'importo comprende una maggiorazione del ${pct}% (${fee}) per coprire la commissione di PayPal; con bonifico bancario pagate esattamente ${total}, senza maggiorazione. Scegliete «Beni e servizi» e indicate il riferimento della richiesta nella nota.`,
    paypalLink: 'Paga con PayPal',
    exclTitle: 'ESCLUSIONI dal costo del pacchetto:',
    exclIntro: 'Quanto segue NON è incluso nel prezzo del pacchetto, salvo diversa indicazione specifica.',
    exclList: [
      'Voli aerei, tasse aeroportuali e supplementi, salvo che i voli siano espressamente inclusi.',
      'Lezioni di sci, che sono un extra facoltativo e si pagano in loco, salvo diversa indicazione.',
      'Programmi di intrattenimento, che sono extra facoltativi salvo diversa indicazione.',
      "Pasti e bevande non espressamente inclusi nell'itinerario.",
      'La tassa di soggiorno locale è da pagare direttamente in hotel al check-in, stimata in €2-€3 a persona a notte. Esenti i minori di 15 anni.',
      'Qualsiasi servizio non espressamente elencato tra le inclusioni del pacchetto.',
      'Spese personali, tra cui, a titolo esemplificativo e non esaustivo, shopping, mance e servizi aggiuntivi.',
      'Check-in anticipato e check-out posticipato, salvo che siano espressamente inclusi.',
      'Costi di passaporto e visto.',
      'Spese di corriere, ove applicabili.'
    ],
    availability: 'Questo pacchetto è soggetto a disponibilità e a variazioni delle tariffe dei fornitori. Quando siete pronti a prenotare la vostra vacanza sulla neve, contattateci per un preventivo ufficiale e per i prezzi più aggiornati.',
    docsTitle: 'Documenti di viaggio e visti',
    docsList: [
      "È necessario un passaporto valido; si raccomanda che resti valido per almeno sei (6) mesi dopo la data di rientro e che contenga almeno due (2) pagine libere, come richiesto per i viaggi internazionali.",
      'I viaggiatori sono personalmente responsabili di ottenere tutti i permessi e i visti necessari e di soddisfare tutti i requisiti di ingresso. Verificate presso le autorità competenti il rispetto delle norme prima della partenza.',
      'È responsabilità esclusiva del viaggiatore assicurarsi di soddisfare tutti i requisiti sanitari, vaccinali e di immunizzazione previsti per i viaggi internazionali.'
    ],
    estimateNote: 'Questa è una stima di prezzo, non una prenotazione confermata: confermiamo disponibilità e prezzo per alloggio, transfer e lezioni. Skipass e noleggio attrezzatura non richiedono conferma.',
    importantTitle: 'Informazioni importanti',
    importantList: [
      'Qualsiasi aumento dei costi dei fornitori, inclusi, a titolo esemplificativo, hotel, compagnie aeree, transfer, tassi di cambio o servizi di viaggio correlati, può comportare un aumento del costo finale del viaggio.',
      "Cervinia Travel Services farà il possibile affinché tutta l'organizzazione e tutti i servizi siano gestiti in modo professionale. Ci riserviamo tuttavia il diritto di modificare l'itinerario ove necessario a causa di variazioni dei fornitori, esigenze operative, disponibilità o circostanze indipendenti dalla nostra volontà.",
      'Tutti i preventivi sono soggetti ai nostri Termini e Condizioni, che devono essere letti, compresi e accettati.'
    ],
    visit: (w) => `Visitate il nostro sito: ${w}`,
    eoe: 'Salvo errori e omissioni (E&OE)',
    guest: 'Ospite'
  },
  email: {
    quoteSubject: (id) => `Il vostro preventivo Cervinia Travel Services — ${id}`,
    quoteBody: ({ name, total }) => ({
      greeting: `Gentile ${name || 'cliente'},`,
      intro: `Grazie per la vostra richiesta a Cervinia Travel Services! Ecco una copia dell'itinerario richiesto, per un totale di €${total}.`,
      estimate: 'Si tratta di una stima di prezzo basata sulle tariffe attuali: non è stato addebitato alcun pagamento. Confermeremo la disponibilità per alloggio, transfer e lezioni entro 24 ore. Skipass e noleggio attrezzatura non richiedono conferma.',
      bankIntro: 'Pagamento con bonifico bancario.',
      bankIntroRest: (total) => ` Pagate esattamente ${total}, senza costi aggiuntivi. Attendete la conferma per alloggio, transfer o lezioni.`,
      paypalIntro: 'Pagamento con PayPal.',
      paypalRest: (pct, fee) => ` Potete pagare con PayPal. Attendete la conferma per alloggio, transfer o lezioni. I pagamenti con PayPal comprendono una maggiorazione del ${pct}% (${fee}) per coprire la commissione di PayPal; il bonifico qui sotto è l'importo esatto del preventivo, senza maggiorazione. Scegliete «Beni e servizi» e indicate il vostro riferimento nella nota:`,
      paypalLink: (amount) => `Paga €${amount} con PayPal`,
      attached: 'Il vostro preventivo è allegato a questa email.',
      questions: 'Avete domande nel frattempo? Scriveteci su WhatsApp in qualsiasi momento:',
      tagline: 'Non ci andiamo soltanto: ci viviamo.'
    }),
    ackSubject: 'Abbiamo ricevuto la vostra richiesta — Cervinia Travel Services',
    ackBody: ({ name, arrival, departure }) => ({
      greeting: `Gentile ${name},`,
      body: `Grazie per aver contattato Cervinia Travel Services! Abbiamo ricevuto la vostra richiesta per il periodo dal ${arrival} al ${departure} e il nostro team locale verificherà la disponibilità e vi contatterà entro 24 ore (CET) con un preventivo su misura.`,
      questions: 'Avete domande nel frattempo? Scriveteci su WhatsApp in qualsiasi momento:',
      tagline: 'Non ci andiamo soltanto: ci viviamo.'
    })
  }
};

const packs = { en, it };
const get = (code) => packs[code] || en;
const normalise = (code) => (String(code || '').toLowerCase().startsWith('it') ? 'it' : 'en');

module.exports = { get, normalise };
