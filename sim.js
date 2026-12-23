// Airline tycoon economics, v2. Pure logic, no DOM: runs in the browser and in Node.
// One tick = one week. Money in dollars, distance in km, passengers one-way per week unless noted.
(function (root) {
const CITIES = `SFO|San Francisco|37.6|-122.4|7.5|1.5|NA
LAX|Los Angeles|33.9|-118.4|15|1.2|NA
SEA|Seattle|47.4|-122.3|4|1.3|NA
DEN|Denver|39.9|-104.7|3.5|1.3|NA
LAS|Las Vegas|36.1|-115.2|2.5|2|NA
DFW|Dallas|32.9|-97|8|1.1|NA
ORD|Chicago|42|-87.9|9.5|1.1|NA
ATL|Atlanta|33.6|-84.4|6.3|1.2|NA
MIA|Miami|25.8|-80.3|6.2|1.4|NA
JFK|New York|40.6|-73.8|20|1.3|NA
BOS|Boston|42.4|-71|5|1.3|NA
YYZ|Toronto|43.7|-79.6|6.5|1.1|NA
YVR|Vancouver|49.2|-123.2|2.7|1.3|NA
ANC|Anchorage|61.2|-150|0.6|1.6|NA
HNL|Honolulu|21.3|-157.9|1.2|3|NA
MEX|Mexico City|19.4|-99.1|22|0.5|NA
CUN|Cancun|21|-86.9|1.2|3|NA
PTY|Panama City|9.1|-79.4|2|0.9|NA
BOG|Bogota|4.7|-74.1|11|0.45|SA
LIM|Lima|-12|-77.1|11|0.4|SA
SCL|Santiago|-33.4|-70.8|7|0.6|SA
EZE|Buenos Aires|-34.8|-58.5|15|0.45|SA
GRU|Sao Paulo|-23.4|-46.5|22|0.45|SA
GIG|Rio de Janeiro|-22.8|-43.2|13|0.45|SA
KEF|Reykjavik|64|-22.6|0.5|2.6|EU
DUB|Dublin|53.4|-6.3|2|1.6|EU
LHR|London|51.5|-0.5|14|1.5|EU
CDG|Paris|49|2.5|12|1.3|EU
AMS|Amsterdam|52.3|4.8|4|1.6|EU
FRA|Frankfurt|50|8.6|5.5|1.4|EU
MAD|Madrid|40.5|-3.6|6.7|1.1|EU
BCN|Barcelona|41.3|2.1|5.5|1.3|EU
LIS|Lisbon|38.8|-9.1|2.9|1.4|EU
FCO|Rome|41.8|12.3|4.3|1.3|EU
ATH|Athens|37.9|23.9|3.6|1.1|EU
CPH|Copenhagen|55.6|12.7|2.1|1.5|EU
ARN|Stockholm|59.7|17.9|2.4|1.4|EU
WAW|Warsaw|52.2|21|3.1|0.9|EU
IST|Istanbul|41.3|28.7|15.5|0.7|EU
CAI|Cairo|30.1|31.4|21|0.3|AF
CMN|Casablanca|33.4|-7.6|3.8|0.6|AF
LOS|Lagos|6.6|3.3|15|0.25|AF
ACC|Accra|5.6|-0.2|4|0.35|AF
ADD|Addis Ababa|9|38.8|5.5|0.3|AF
NBO|Nairobi|-1.3|36.9|5|0.4|AF
JNB|Johannesburg|-26.1|28.2|10|0.5|AF
CPT|Cape Town|-34|18.6|4.8|0.6|AF
DXB|Dubai|25.3|55.4|3.6|3|AS
DOH|Doha|25.3|51.6|2.4|2.2|AS
RUH|Riyadh|25|46.7|7.6|0.9|AS
TLV|Tel Aviv|32|34.9|4.2|1.1|AS
DEL|Delhi|28.6|77.1|32|0.3|AS
BOM|Mumbai|19.1|72.9|21|0.35|AS
BLR|Bengaluru|13.2|77.7|13|0.35|AS
CMB|Colombo|7.2|79.9|2.5|0.5|AS
DAC|Dhaka|23.8|90.4|22|0.17|AS
BKK|Bangkok|13.7|100.7|11|0.9|AS
SIN|Singapore|1.4|104|6|2|AS
KUL|Kuala Lumpur|2.7|101.7|8.4|0.8|AS
CGK|Jakarta|-6.1|106.7|33|0.35|AS
DPS|Bali|-8.7|115.2|2|1.8|AS
MNL|Manila|14.5|121|14.5|0.45|AS
SGN|Ho Chi Minh City|10.8|106.7|9.5|0.5|AS
HKG|Hong Kong|22.3|113.9|7.5|1.7|AS
PVG|Shanghai|31.1|121.8|28|0.65|AS
PEK|Beijing|40.1|116.6|22|0.6|AS
ICN|Seoul|37.5|126.5|25|0.8|AS
HND|Tokyo|35.6|139.8|37|0.9|AS
KIX|Osaka|34.4|135.2|19|0.8|AS
PER|Perth|-31.9|116|2.2|1.3|OC
MEL|Melbourne|-37.7|144.8|5.2|1.3|OC
SYD|Sydney|-33.9|151.2|5.4|1.5|OC
AKL|Auckland|-37|174.8|1.7|1.7|OC
NAN|Nadi|-17.8|177.4|0.4|2.4|OC`.split('\n').map((l, i) => { const [id, name, lat, lon, pop, w, cont] = l.split('|');
  return { i, id, name, lat: +lat, lon: +lon, pop: +pop, mass: pop * w, cont }; });
const C = Object.fromEntries(CITIES.map(c => [c.id, c]));
const CONT = { NA: 'North America', SA: 'South America', EU: 'Europe', AF: 'Africa', AS: 'Asia', OC: 'Oceania' };
// Cities that only appear in one scenario: R = regional, I = islands
`PDX|Portland|45.6|-122.6|2.5|1.2|R
SLC|Salt Lake City|40.8|-112|2.7|1.2|R
PHX|Phoenix|33.4|-112|5|1.1|R
SAN|San Diego|32.7|-117.2|3.3|1.3|R
BOI|Boise|43.6|-116.2|0.8|1.1|R
ABQ|Albuquerque|35|-106.6|0.9|0.9|R
BZN|Bozeman|45.8|-111.2|0.3|2.2|R
MSP|Minneapolis|44.9|-93.2|3.7|1.2|R
MCI|Kansas City|39.3|-94.7|2.2|1.1|R
STL|St. Louis|38.7|-90.4|2.8|1|R
DTW|Detroit|42.2|-83.4|4.3|1|R
CLT|Charlotte|35.2|-80.9|2.8|1.1|R
BNA|Nashville|36.1|-86.7|2.1|1.4|R
PIT|Pittsburgh|40.5|-80.2|2.4|1|R
RDU|Raleigh|35.9|-78.8|2.2|1.2|R
MCO|Orlando|28.4|-81.3|2.8|1.9|R
MSY|New Orleans|30|-90.3|1.3|1.5|R
AUS|Austin|30.2|-97.7|2.5|1.4|R
YUL|Montreal|45.5|-73.7|4.3|1|R
YYC|Calgary|51.1|-114|1.6|1.2|R
SJU|San Juan|18.4|-66|2.4|1.1|I
NAS|Nassau|25|-77.5|0.4|4|I
MBJ|Montego Bay|18.5|-77.9|1|2.2|I
HAV|Havana|23|-82.4|2.1|0.5|I
PUJ|Punta Cana|18.6|-68.4|0.8|3|I
GCM|Grand Cayman|19.3|-81.4|0.1|8|I
PLS|Turks and Caicos|21.8|-72.3|0.1|8|I
SXM|Sint Maarten|18|-63.1|0.1|8|I
ANU|Antigua|17.1|-61.8|0.1|7|I
FDF|Martinique|14.6|-61|0.4|2|I
UVF|Saint Lucia|13.7|-61|0.2|4|I
BGI|Barbados|13.1|-59.5|0.3|3.4|I
POS|Port of Spain|10.6|-61.3|1.5|1|I
CUR|Curacao|12.2|-69|0.2|4|I
AUA|Aruba|12.5|-70|0.1|9|I
BDA|Bermuda|32.4|-64.7|0.1|9|I
MUC|Munich|48.4|11.8|2.9|1.6|E
ZRH|Zurich|47.5|8.5|1.5|2.5|E
VIE|Vienna|48.1|16.6|2|1.6|E
PRG|Prague|50.1|14.3|1.4|1.6|E
BUD|Budapest|47.4|19.3|1.8|1.3|E
OSL|Oslo|60.2|11.1|1.1|2.2|E
HEL|Helsinki|60.3|25|1.3|1.8|E
BRU|Brussels|50.9|4.5|2.1|1.5|E
MAN|Manchester|53.4|-2.3|2.8|1.3|E
EDI|Edinburgh|56|-3.4|0.6|3|E
NCE|Nice|43.7|7.2|1|2.4|E
MXP|Milan|45.6|8.7|3.2|1.4|E
HAM|Hamburg|53.6|10|1.9|1.3|E
OPO|Porto|41.2|-8.7|1.3|1.5|E
OTP|Bucharest|44.6|26.1|1.8|1.2|E
GVA|Geneva|46.2|6.1|0.6|3.6|E`.split('\n').forEach(l => { const [id, name, lat, lon, pop, w, tag] = l.split('|'); const c = { i: CITIES.length, id, name, lat: +lat, lon: +lon, pop: +pop, mass: pop * w, cont: tag === 'E' ? 'EU' : id === 'BDA' || tag === 'R' || +lat > 15 ? 'NA' : 'SA', tag }; CITIES.push(c); C[id] = c; });
const YR = 52, COST = 1.25;
// Real aircraft: seats, range and service entry follow published typical figures; prices and running costs are tuned for play.
// [id, name, kind, year on sale, seats, range km, cruise km/h, cost per seat-km against the first of its line]
const Y0 = 1990, LINES = {
  piper: { price: 5.5e6, km: 1.9, fix: 380, up: 7e3, seats: 30, planes: [['Saab 340B', 'Small turboprop', 1990, 34, 1730, 520, 1], ['Dash 8 Q200', 'Small turboprop', 1995, 37, 2080, 535, 0.95], ['ATR 42-600', 'Small turboprop', 2012, 48, 1345, 535, 0.88]] },
  wren: { price: 15e6, km: 4.6, fix: 1300, up: 19e3, seats: 70, planes: [['ATR 72-200', 'Turboprop', 1990, 66, 1330, 510, 1], ['ATR 72-500', 'Turboprop', 1997, 68, 1350, 510, 0.93], ['ATR 72-600', 'Turboprop', 2011, 72, 1370, 500, 0.86]] },
  swift: { price: 26e6, km: 5.9, fix: 2300, up: 31e3, seats: 100, planes: [['Fokker 100', 'Regional jet', 1990, 97, 3170, 780, 1], ['Embraer E190', 'Regional jet', 2005, 97, 4540, 828, 0.9], ['Embraer E190-E2', 'Regional jet', 2018, 97, 5280, 829, 0.75]] },
  kestrel: { price: 46e6, km: 9, fix: 4200, up: 58e3, seats: 160, planes: [['Airbus A320-200', 'Narrowbody', 1990, 150, 6100, 830, 1], ['Boeing 737-800', 'Narrowbody', 1998, 162, 5440, 840, 0.93], ['Airbus A320neo', 'Narrowbody', 2016, 165, 6300, 830, 0.78]] },
  heron: { price: 105e6, km: 13.5, fix: 9000, up: 120e3, seats: 250, planes: [['Boeing 767-300ER', 'Widebody', 1990, 218, 11070, 850, 1], ['Airbus A330-200', 'Widebody', 1998, 247, 13450, 870, 0.93], ['Boeing 787-9', 'Widebody', 2014, 290, 14010, 903, 0.76]] },
  albatross: { price: 155e6, km: 16.5, fix: 12000, up: 165e3, seats: 320, planes: [['MD-11', 'Long-haul trijet', 1990, 293, 12630, 876, 1], ['Boeing 777-200ER', 'Long-haul widebody', 1997, 313, 13080, 892, 0.9], ['Airbus A350-900', 'Long-haul widebody', 2015, 325, 15370, 903, 0.74]] },
  condor: { price: 215e6, km: 22.5, fix: 21000, up: 240e3, seats: 480, planes: [['Boeing 747-400', 'Jumbo', 1990, 416, 13450, 913, 1], ['Airbus A380-800', 'Double-decker', 2007, 525, 14800, 903, 0.93], ['Boeing 777-9', 'Large twin', 2028, 426, 13500, 892, 0.8]] } };
// Real last-delivery years; after that a type can only be bought second-hand
const ENDS = { 'Saab 340B': 1999, 'Dash 8 Q200': 2009, 'ATR 72-200': 2000, 'ATR 72-500': 2012, 'Fokker 100': 1998, 'Embraer E190': 2021, 'Airbus A320-200': 2022, 'Boeing 737-800': 2020, 'Boeing 767-300ER': 2014, 'Airbus A330-200': 2020, 'MD-11': 2001, 'Boeing 777-200ER': 2013, 'Boeing 747-400': 2006, 'Airbus A380-800': 2022 };
// More types: [id, name, kind, on sale from, until, seats, range km, cruise km/h, cost factor, priced like, price factor, replaced by line]
const MORE = [
  ['crj2', 'CRJ200', 'Regional jet', 1992, 2006, 50, 3150, 785, 1.2, 'swift', 1.25, 'ejet'],
  ['erj', 'Embraer ERJ 145', 'Regional jet', 1997, 2012, 50, 2870, 800, 1.17, 'swift', 1.25, 'ejet'],
  ['crj7', 'CRJ700', 'Regional jet', 2001, 2021, 70, 2590, 829, 1.03, 'swift', 1.2, 'ejet'],
  ['crj9', 'CRJ900', 'Regional jet', 2003, 2021, 88, 2870, 830, 0.97, 'swift', 1.2, 'ejet'],
  ['ejet', 'Embraer E175', 'Regional jet', 2005, 0, 78, 4070, 820, 0.93, 'swift', 1.2, ''],
  ['q400', 'Dash 8-400', 'Fast turboprop', 2000, 2022, 78, 2040, 667, 1.02, 'wren', 1.35, 'wren'],
  ['e195', 'Embraer E195', 'Regional jet', 2006, 2021, 118, 4260, 830, 0.92, 'swift', 1.25, 'e2'],
  ['e2', 'Embraer E195-E2', 'Regional jet', 2019, 0, 132, 4815, 833, 0.8, 'swift', 1.42, ''],
  ['b717', 'Boeing 717-200', 'Small narrowbody', 1999, 2006, 106, 2645, 811, 0.99, 'kestrel', 1.05, 'a221'],
  ['a221', 'Airbus A220-100', 'Small narrowbody', 2016, 0, 116, 6300, 829, 0.8, 'kestrel', 1.27, ''],
  ['a223', 'Airbus A220-300', 'Narrowbody', 2016, 0, 141, 6200, 829, 0.785, 'kestrel', 1.29, ''],
  ['md83', 'MD-83', 'Narrowbody', 1990, 1999, 155, 4635, 811, 1.05, 'kestrel', 0.93, 'b737'],
  ['b733', 'Boeing 737-300', 'Narrowbody', 1990, 2000, 128, 4180, 795, 1.02, 'kestrel', 0.95, 'b737'],
  ['b737', 'Boeing 737-700', 'Narrowbody', 1998, 2019, 128, 5570, 830, 0.94, 'kestrel', 1.1, 'a223'],
  ['a319', 'Airbus A319-100', 'Narrowbody', 1996, 2022, 124, 6700, 830, 0.95, 'kestrel', 1.08, 'a19n'],
  ['a19n', 'Airbus A319neo', 'Narrowbody', 2022, 0, 140, 6850, 830, 0.81, 'kestrel', 1.3, ''],
  ['max8', 'Boeing 737 MAX 8', 'Narrowbody', 2017, 0, 162, 6480, 839, 0.78, 'kestrel', 1.3, ''],
  ['max9', 'Boeing 737 MAX 9', 'Narrowbody', 2018, 0, 178, 6110, 839, 0.78, 'kestrel', 1.3, ''],
  ['b757', 'Boeing 757-200', 'Large narrowbody', 1990, 2005, 200, 7250, 854, 1.04, 'kestrel', 1.02, 'a321'],
  ['a321', 'Airbus A321-200', 'Large narrowbody', 1997, 2022, 185, 5950, 830, 0.93, 'kestrel', 1.13, 'a21n'],
  ['a21n', 'Airbus A321neo', 'Large narrowbody', 2017, 0, 206, 7400, 830, 0.79, 'kestrel', 1.32, ''],
  ['xlr', 'Airbus A321XLR', 'Long-range narrowbody', 2024, 0, 200, 8700, 830, 0.81, 'kestrel', 1.42, ''],
  ['b788', 'Boeing 787-8', 'Widebody', 2011, 0, 248, 13530, 903, 0.79, 'heron', 1.28, ''],
  ['b78x', 'Boeing 787-10', 'Widebody', 2018, 0, 336, 11730, 903, 0.75, 'heron', 1.3, ''],
  ['a333', 'Airbus A330-300', 'Widebody', 1994, 2021, 277, 11750, 870, 0.93, 'heron', 1.1, 'a339'],
  ['a339', 'Airbus A330-900', 'Widebody', 2018, 0, 287, 13330, 870, 0.79, 'heron', 1.26, ''],
  ['a343', 'Airbus A340-300', 'Four-engine long haul', 1993, 2009, 277, 13500, 871, 1, 'albatross', 1, 'albatross'],
  ['b77w', 'Boeing 777-300ER', 'Long-haul widebody', 2004, 2025, 365, 13650, 892, 0.87, 'albatross', 1.2, 'a35k'],
  ['a35k', 'Airbus A350-1000', 'Long-haul widebody', 2018, 0, 366, 14700, 903, 0.735, 'albatross', 1.33, ''],
  ['b748', 'Boeing 747-8', 'Jumbo', 2012, 2018, 410, 14815, 914, 0.87, 'condor', 1.18, 'condor']];
const NEXT = Object.fromEntries(MORE.map(m => [m[0], m[11]])), at = y => (y - Y0) * YR;
const MODELS = [...Object.entries(LINES).flatMap(([series, L]) => L.planes.map(([name, kind, year, seats, range, speed, eff], g) => { const k = seats / L.seats;
  return { id: series + (g ? g + 1 : ''), series, core: 1, gen: g + 1, name, kind, year, seats, range, speed, eff, price: L.price * k * Math.pow(1.14, g), km: L.km * COST * k * eff, fix: L.fix * COST * k, up: L.up * k * Math.pow(0.95, g),
    from: at(year), until: ENDS[name] ? at(ENDS[name]) : 1e9, riv: L.planes[g + 1] ? at(L.planes[g + 1][2] + 3) : 1e9 }; })),
  // bigger versions of a type are a little cheaper per seat, smaller ones a little dearer
  ...MORE.map(([id, name, kind, year, end, seats, range, speed, eff, like, pf]) => { const L = LINES[like], k = seats / L.seats, k9 = Math.pow(k, 0.93);
    return { id, series: id, gen: 1, name, kind, year, seats, range, speed, eff, price: L.price * k9 * pf, km: L.km * COST * k9 * eff, fix: L.fix * COST * k9, up: L.up * k9 * (eff < 0.85 ? 0.9 : 0.96), from: at(year), until: end ? at(end) : 1e9 }; })];
const M = Object.fromEntries(MODELS.map(m => [m.id, m]));
// ---------- scenarios: each changes the rules, the map and what winning means ----------
const MAIN = ['wren', 'kestrel', 'heron', 'albatross', 'condor'], isl = id => C[id].tag === 'I';
const SCN = {
  founder: { name: 'Founder', tag: 'The full game', blurb: 'Start from nothing against rivals around the world. Get to number one in the world and stay there for 10 years.', models: MAIN, medals: [25, 32, 45],
    goal: { t: 'Stay number one for 10 years', f: s => [s.top, 520] } },
  regional: { name: 'Regional America', tag: 'Small planes, short hops', blurb: 'North America only, no route over 1,500 km, nothing bigger than 100 seats. Margins are thin and every seat counts.', rule: 'Regional routes stop at 1,500 km.', models: ['piper', 'wren', 'swift'], hubs: ['DEN', 'MSP', 'CLT', 'DFW', 'PDX', 'DTW'], hub: 'DEN',
    city: c => c.tag === 'R' || (c.cont === 'NA' && !c.tag && !['HNL', 'ANC', 'MEX', 'CUN', 'PTY'].includes(c.id)), pair: (s, a, b) => dist(a, b) <= 1500, cash: 0.6, rcash: 4e7, pace: 0.8, medals: [7, 12, 20],
    pool: [['Prairie Hopper', 'MSP', 1], ['Cactus Commuter', 'PHX', 0], ['Dogwood Air', 'CLT', 1], ['Lakeshore Shuttle', 'DTW', 0], ['Evergreen Link', 'SEA', 2], ['Bayou Express', 'MSY', 0]], n: 4,
    goal: { t: 'Carry 120,000 passengers a week', f: (s, c) => [c.pax, 120000] } },
  europe: { name: 'Regional Europe', tag: 'Small planes, big cities', blurb: 'Europe only, no route over 1,500 km, nothing bigger than 100 seats. The cities sit close together, so there are plenty of routes and plenty of rivals.', rule: 'Regional routes stop at 1,500 km.', models: ['piper', 'wren', 'swift'], hubs: ['MUC', 'ZRH', 'BRU', 'VIE', 'CPH', 'MAN', 'LIS', 'MXP'], hub: 'MUC',
    city: c => c.tag === 'E' || (c.cont === 'EU' && !c.tag && !['KEF', 'IST'].includes(c.id)), pair: (s, a, b) => dist(a, b) <= 1500, cash: 0.6, rcash: 4e7, pace: 0.8, medals: [7, 12, 20],
    pool: [['Alpine Hopper', 'ZRH', 2], ['Tulip Shuttle', 'AMS', 0], ['Danube Express', 'VIE', 1], ['Highland Link', 'EDI', 0], ['Baltic Commuter', 'HEL', 1], ['Azure Coast Air', 'NCE', 0]], n: 4,
    goal: { t: 'Carry 120,000 passengers a week', f: (s, c) => [c.pax, 120000] } },
  islands: { name: 'Islands', tag: 'Connect the Caribbean', blurb: 'Every route must touch an island. Link all 16 islands, including the ones that lose money, and keep cash flow positive for a year. Watch for hurricanes.', rule: 'Every route must touch an island.', models: ['piper', 'wren', 'swift', 'kestrel'], hubs: ['SJU', 'NAS', 'MBJ', 'BGI', 'PUJ'], hub: 'SJU',
    city: c => c.tag === 'I' || ['MIA', 'ATL', 'JFK', 'BOS', 'YYZ', 'ORD', 'DFW', 'CUN', 'PTY', 'BOG'].includes(c.id), pair: (s, a, b) => isl(a) || isl(b), water: 1, dem: 1.6, d24: 1.12, cash: 0.55, rcash: 4e7, pace: 0.48, medals: [6, 11, 18],
    pool: [['Coral Wing', 'MIA', 1], ['Conch Hopper', 'NAS', 0], ['Mango Jet', 'PUJ', 0], ['Blue Lagoon Air', 'MBJ', 1], ['Trade Wind Air', 'SJU', 2]], n: 3,
    goal: { t: 'Link all 16 islands and stay cash positive for a year', f: s => { const n = [...cities(s)].filter(isl).length; return n < 16 || !s.routes.length ? [s.routes.length ? n / 2 : 0, 16] : [8 + Math.min(52, s.inrow || 0) / 6.5, 16]; } } },
  daily: { name: 'Daily challenge', tag: 'New every day, 3 years', blurb: '', models: MAIN, days: 156, medals: [3, 3, 3], hubs: ['SFO', 'JFK', 'LHR', 'CDG', 'IST', 'DXB', 'SIN', 'HND', 'ORD', 'FRA', 'ICN', 'LAX', 'HKG', 'MAD', 'BKK'],
    goal: { t: 'Be worth as much as you can after 3 years', open: 1, f: s => [Math.min(156, elapsed(s)), 156] } },
  legacy: { name: 'Fallen giant', tag: 'Rescue a major airline', blurb: 'Take over a huge old airline in Chicago with aging planes, badly priced routes, a poor name and crushing debt. Pay off every loan and finish in the top three.', models: MAIN, hub: 'ORD', file: 1, dem: 1.035, medals: [7, 11, 18],
    goal: { t: 'Clear all debt while in the top three', f: (s, c) => { const D = debt(s), p = Math.max(0, 1 - D / s.debt0); return [D < 1 && rank(s, c) <= 3 ? 100 : Math.min(97, p * 100), 100]; } } },
  connector: { name: 'Superconnector', tag: 'One hub, whole world', blurb: 'Run a wealthy flag carrier from Dubai. Every route must start there, so your money comes from passengers changing planes.', rule: 'Every route must start in Dubai.', models: MAIN, hub: 'DXB', file: 1, dem: 1.02, pair: (s, a, b) => a === 'DXB' || b === 'DXB', medals: [5, 8, 13],
    goal: { t: 'Connect 60,000 passengers a week in Dubai', f: (s, c) => [c.connPax, 60000] } } };
const SMALL = ['crj2', 'erj', 'crj7', 'crj9', 'ejet', 'q400'];
for (const k in SCN) SCN[k].also = k === 'regional' || k === 'europe' ? SMALL : k === 'islands' ? [...SMALL, 'e195', 'e2', 'b717', 'a221', 'a223', 'b733', 'b737', 'a319', 'a19n', 'max8'] : [...MORE.map(m => m[0]), 'swift'];
const sc = s => SCN[s.sc || 'founder'], ccache = {};
const map = s => ccache[s.sc || 'founder'] = ccache[s.sc || 'founder'] || CITIES.filter(sc(s).city || (c => !c.tag));
const pairRaw = (s, a, b) => !sc(s).pair || sc(s).pair(s, a, b);
const LANDS = { US: ['the United States', 'SFO LAX SEA DEN LAS DFW ORD ATL MIA JFK BOS ANC HNL PDX SLC PHX SAN BOI ABQ BZN MSP MCI STL DTW CLT BNA PIT RDU MCO MSY AUS'], CA: ['Canada', 'YYZ YVR YUL YYC'], MX: ['Mexico', 'MEX CUN'], PA: ['Panama', 'PTY'], CO: ['Colombia', 'BOG'], PE: ['Peru', 'LIM'], CL: ['Chile', 'SCL'], AR: ['Argentina', 'EZE'], BR: ['Brazil', 'GRU GIG'],
  EU: ['the EU', 'CDG AMS FRA MAD BCN DUB LIS FCO ATH CPH ARN WAW KEF'], UK: ['the UK', 'LHR'], TR: ['Turkey', 'IST'], EG: ['Egypt', 'CAI'], MA: ['Morocco', 'CMN'], NG: ['Nigeria', 'LOS'], GH: ['Ghana', 'ACC'], ET: ['Ethiopia', 'ADD'], KE: ['Kenya', 'NBO'], ZA: ['South Africa', 'JNB CPT'],
  AE: ['the UAE', 'DXB'], QA: ['Qatar', 'DOH'], SA: ['Saudi Arabia', 'RUH'], IL: ['Israel', 'TLV'], IN: ['India', 'DEL BOM BLR'], LK: ['Sri Lanka', 'CMB'], BD: ['Bangladesh', 'DAC'], TH: ['Thailand', 'BKK'], SG: ['Singapore', 'SIN'], MY: ['Malaysia', 'KUL'], ID: ['Indonesia', 'CGK DPS'], PH: ['the Philippines', 'MNL'], VN: ['Vietnam', 'SGN'], HK: ['Hong Kong', 'HKG'], CN: ['China', 'PVG PEK'], KR: ['South Korea', 'ICN'], JP: ['Japan', 'HND KIX'], AU: ['Australia', 'SYD MEL PER'], NZ: ['New Zealand', 'AKL'], FJ: ['Fiji', 'NAN'] };
const LOF = {}; for (const k in LANDS) for (const c of (LANDS[k][1] = LANDS[k][1].split(' '))) LOF[c] = k;
const landOf = c => LOF[c], landName = z => LANDS[z][0], ruled = s => !!s.law && !sc(s).pool && !sc(s).pair;
const rights = s => [landOf(s.hub), ...Object.keys(s.own || {})], mayFly = (s, c) => !ruled(s) || rights(s).includes(landOf(c));
const rightsOk = (s, a, b) => mayFly(s, a) || mayFly(s, b), pairOk = (s, a, b) => pairRaw(s, a, b) && rightsOk(s, a, b);
const elapsed = s => s.week - (s.t0 || 0);
const allowed = (s, m) => sc(s).models.includes(m.series) || sc(s).also.includes(m.series);
const onSale = s => MODELS.filter(m => allowed(s, m) && m.from <= s.week && s.week < m.until);
// Rivals stick to the seven main lines
const rivSale = s => MODELS.filter(m => m.core && sc(s).models.includes(m.series) && m.from <= s.week && s.week < m.riv);
const rivLatest = (s, series, d = 0) => rivSale(s).filter(m => m.series === series && m.range >= d).pop();
// What you'd get today: factory new, or second-hand once production has ended
function offer(s, id) { const m = M[id]; if (!m || !allowed(s, m) || m.from > s.week) return null; if (s.tw === 'small' && m.seats > 130) return null; if (s.week < m.until) return s.tw === 'used' ? null : { age: 0, price: m.price * (s.off > s.week ? 0.9 : 1) };
  const age = Math.max(5, Math.floor((s.week - m.until) / YR) + 1); return age > 22 ? null : { used: 1, age, price: m.price * Math.exp(-0.03 * age) }; }
const market = s => MODELS.filter(m => offer(s, m.id));
const latest = (s, series, d = 0) => onSale(s).filter(m => m.series === series && m.range >= d).pop() || (NEXT[series] ? latest(s, NEXT[series], d) : undefined);
const RAD = Math.PI / 180, ELAST = 3, Y24 = 0.915, CROSS = 3.4, DEMAND_K = 270, MAXAGE = 25 * YR;
const DIFF = { easy: { name: 'Relaxed', cash: 6e7, riv: 1.2, dem: 1.2 }, normal: { name: 'Standard', cash: 4.5e7, riv: 1.1, dem: 1.09 }, hard: { name: 'Cutthroat', cash: 3.8e7, riv: 1.01, dem: 1.02 } };
const MX = [{ name: 'Lean', cost: 0.72, brk: 2.4 }, { name: 'Standard', cost: 1, brk: 1 }, { name: 'Careful', cost: 1.28, brk: 0.4 }];
const CROWD = 0.5, PACE = { easy: 0.55, normal: 0.8, hard: 1.2 };
const SVC = [{ name: 'Basic', pax: 3, rep: 36 }, { name: 'Standard', pax: 9, rep: 55 }, { name: 'Premium', pax: 21, rep: 74 }];

const dcache = {}, bcache = {};
const pk = (a, b) => a < b ? a + b : b + a;
function dist(a, b) { const k = pk(a, b); if (dcache[k]) return dcache[k];
  const p = C[a], q = C[b], u = Math.sin((q.lat - p.lat) * RAD / 2), v = Math.sin((q.lon - p.lon) * RAD / 2);
  return dcache[k] = 2 * 6371 * Math.asin(Math.sqrt(u * u + Math.cos(p.lat * RAD) * Math.cos(q.lat * RAD) * v * v)); }
// Typical fares slide 0.5% a year as the industry gets more efficient: standing still loses money
// ERA: starting fare level (modern planes are cheaper to fly, so fares are lower) and yearly slide
const ERA = { 1990: [1, 0.005], 2024: [Y24, 0.003] }, eraOf = s => ERA[s.era] || ERA[1990];
const clock = s => s.week - (s.e0 || 0), yieldAt = s => { const [base, slide] = eraOf(s); return base * Math.max(0.75, 1 - slide * clock(s) / YR); };
const refFare = (s, d) => (35 + 1.1 * Math.pow(d, 0.7)) * yieldAt(s);
function baseDemand(a, b, sea) { const k = pk(a, b) + (sea || ''); if (bcache[k]) return bcache[k]; const d = dist(a, b);
  return bcache[k] = DEMAND_K * Math.pow(C[a].mass * C[b].mass, 0.7) * (1 - Math.exp(-((d / (sea ? 110 : 400)) ** 2))) * Math.pow(1000 / (1000 + d), 0.6); }
function cityMod(s, id) { let m = 1; for (const e of s.events) if (e.city === id) m *= e.mult; return m; }
const demand = (s, a, b) => baseDemand(a, b, sc(s).water) * (sc(s).dem || 1) * (s.era === 2024 && sc(s).d24 || 1) * cityMod(s, a) * cityMod(s, b) * (1 + 0.025 * clock(s) / YR) * s.eco * DIFF[s.diff].dem * (s.tw === 'boom' ? 1.25 : 1);
function flights(m, d) { const block = d / M[m].speed + 0.5, turn = d < 3000 ? 0.75 : 1.5; return 7 * 18 / (2 * (block + turn)); }
const perk = (s, id) => s.perk && s.perk[id] || 0;
// your own running cost: perks and hubs lower it, a daily twist can raise it
const myCost = (s, m, d, age, hub) => M[m].km * d * ageKm(age) * (0.55 + 0.45 * s.fuel * (1 - 0.08 * perk(s, 'fuel')) * (s.tw === 'fuel' ? 1.45 : 1)) + M[m].fix * (1 - 0.12 * perk(s, 'crew')) * (hub ? 0.85 : 1);
const ageKm = w => 1 + 0.011 * w / YR, ageUp = w => 1 + 0.09 * Math.max(0, w / YR - 4) + 0.006 * Math.max(0, w / YR - 10) ** 2;
const flightCost = (s, m, d, age = 0) => M[m].km * d * ageKm(age) * (0.55 + 0.45 * s.fuel) + M[m].fix;
const ramp = age => Math.min(1, 0.5 + age * 0.03);
const elastic = x => Math.exp(-ELAST * (x - 1)), quality = rep => 0.5 + rep / 100;

// Split one city pair between everyone flying it. Seats, reputation and price decide shares;
// total frequency decides how much of the market flies at all; overflow spills to whoever has room.
function alloc(D, E) { let W = 0, F = 0, e = 0;
  for (const x of E) { x.w = x.cap * x.q * Math.exp(-CROSS * (x.fare - 1)); W += x.w; F += x.f * x.q; }
  if (!W) { for (const x of E) x.want = x.got = 0; return E; }
  for (const x of E) e += x.w / W * elastic(x.fare);
  const pool = D * F / (F + 4) * e; let over = 0, room = 0;
  for (const x of E) { x.want = pool * x.w / W; x.got = Math.min(x.want, x.cap); over += x.want - x.got; if (x.got < x.cap) room += x.w; }
  if (over > 0 && room > 0) for (const x of E) if (x.got < x.cap) { const t = over * 0.6 * x.w / room; x.want += t; x.got = Math.min(x.cap, x.got + t); }
  return E; }
function rivalEntry(rv, r) { const f = flights(r.m, dist(r.a, r.b)) * r.n * 0.95; return { who: rv.id, f, cap: f * M[r.m].seats, q: quality(rv.rep) * ramp(r.age), fare: r.fare }; }
function rivalIndex(s) { const o = {}; for (const rv of s.rivals) for (const r of rv.routes) { const k = pk(r.a, r.b); (o[k] = o[k] || []).push(rivalEntry(rv, r)); } return o; }

const MGRFEE = 1500, upkeep = (s, p) => M[p.m].up * ageUp(p.age) * MX[s.mx].cost * (1 - 0.1 * perk(s, 'shop'));
const rent = (s, m) => (offer(s, m) || M[m]).price * 0.0030, rentOf = p => p.lease ? p.rent || M[p.m].price * 0.0030 : 0;
function compute(s, idx = rivalIndex(s)) {
  const R = {}, at = {}, direct = new Set(), by = {}, svc = SVC[s.svc].pax, q0 = quality(s.rep) * (1 + 0.06 * perk(s, 'loyal')), H = new Set(hubsOf(s));
  for (const p of s.planes) (by[p.r] = by[p.r] || []).push(p);
  for (const r of s.routes) {
    const d = dist(r.a, r.b), ps = by[r.id] || [], near = touch(s, r.a, r.b); let f = 0, cap = 0, cost = 9000, up = 0, out = 0;
    for (const p of ps) { up += upkeep(s, p) + rentOf(p); if (p.out > 0) { out++; continue; }
      const n = flights(p.m, d); f += n; cap += n * M[p.m].seats; cost += 2 * n * myCost(s, p.m, d, p.age, near); }
    const me = { who: 0, f, cap, q: q0 * (near ? 1.08 : 1) * ramp(r.age), fare: r.fare }, E = alloc(demand(s, r.a, r.b), [me, ...(idx[pk(r.a, r.b)] || []).map(x => ({ ...x }))]);
    const tot = E.reduce((t, x) => t + x.got, 0), fare = refFare(s, d) * r.fare;
    R[r.id] = { d, f, cap, want: me.want, local: me.got, conn: 0, wantConn: 0, left: cap - me.got, fare, rev: 2 * me.got * fare, cost: cost + up, share: f / (f + 4), n: ps.length, out, mk: tot ? me.got / tot : 0,
      comp: E.slice(1).map(x => ({ who: x.who, mk: tot ? x.got / tot : 0, fare: x.fare * refFare(s, d) })) };
    direct.add(r.a + r.b).add(r.b + r.a);
    if (f) { (at[r.a] = at[r.a] || []).push([r, r.b]); (at[r.b] = at[r.b] || []).push([r, r.a]); }
  }
  // One-stop passengers: each city pair without a direct flight of yours uses its shortest connection
  const best = {};
  for (const h in at) { const L = at[h];
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const x = L[i][1], y = L[j][1]; if (direct.has(x + y)) continue;
      const r1 = L[i][0], r2 = L[j][0], d = dist(x, y), t = R[r1.id].d + R[r2.id].d, det = t / d;
      if (det > 1.7 || d < 500) continue;
      const k = pk(x, y), z = det - (H.has(h) ? 0.4 : 0); if (!best[k] || best[k].z > z) best[k] = { z, x, y, r1, r2, d, det, h, k };
    } }
  let connPax = 0, connCost = 0; const hubs = {};
  const list = Object.values(best).map(c => { const A = R[c.r1.id], B = R[c.r2.id]; c.fare = 0.75 * (A.fare + B.fare);
    c.want = demand(s, c.x, c.y) * (idx[c.k] ? 0.5 : 1) * (H.has(c.h) ? 0.85 : 0.3) * (1 + 0.25 * perk(s, 'conn')) * q0 * (1.7 - c.det) / 0.7 * Math.min(A.share, B.share) * Math.min(ramp(c.r1.age), ramp(c.r2.age)) * Math.min(1.5, elastic(c.fare / refFare(s, c.d)));
    return c; }).sort((p, q) => q.fare - p.fare);
  for (const c of list) { const A = R[c.r1.id], B = R[c.r2.id]; A.wantConn += c.want; B.wantConn += c.want;
    const x = Math.min(c.want, A.left, B.left); if (x <= 0) continue;
    A.left -= x; B.left -= x; A.conn += x; B.conn += x; connPax += 2 * x; hubs[c.h] = (hubs[c.h] || 0) + 2 * x;
    const rev = 2 * x * c.fare, w = A.d / (A.d + B.d); A.rev += rev * w; B.rev += rev * (1 - w); }
  let rev = 0, cost = 0, pax = 0;
  for (const id in R) { const r = R[id]; r.cost += svc * 2 * (r.local + r.conn); r.load = r.cap ? (r.local + r.conn) / r.cap : 0; r.profit = r.rev - r.cost; rev += r.rev; cost += r.cost; pax += 2 * r.local; }
  const P = {};
  for (const r of s.routes) { const q = R[r.id], ps = by[r.id] || [], fly = ps.filter(p => !(p.out > 0)).length || 1;
    for (const p of ps) { const own = upkeep(s, p) + rentOf(p); if (p.out > 0) { P[p.id] = { profit: -own, load: 0, f: 0, pax: 0 }; continue; }
      const n = flights(p.m, q.d), k = n * M[p.m].seats / q.cap, pax = 2 * (q.local + q.conn) * k; P[p.id] = { profit: q.rev * k - 2 * n * myCost(s, p.m, q.d, p.age, touch(s, r.a, r.b)) - svc * pax - own - 9000 / fly, load: q.load, f: n, pax }; } }
  for (const p of by[null] || []) P[p.id] = { profit: -upkeep(s, p) * 0.4 - rentOf(p), load: 0, f: 0, pax: 0 };
  const idle = (by[null] || []).reduce((t, p) => t + upkeep(s, p) * 0.4 + rentOf(p), 0);
  const hq = 3e4 + 7e3 * s.routes.length + 1700 * s.planes.length ** 1.5 + hubWeek(s) * (hubsOf(s).length - 1) + (s.mgr ? MGRFEE * s.routes.length * ((s.mgr.renew ? 1 : 0) + (s.mgr.trim ? 1 : 0)) : 0);
  let interest = s.cash < 0 ? -s.cash * 0.15 / YR : 0, principal = 0; for (const l of s.loans) { const i = l.left * l.rate / YR; interest += i; principal += Math.min(l.left, l.pay - i); }
  const profit = rev - cost - idle - hq - interest;
  // Take-home: after head-office costs and the payments on the planes that fly it
  const owed = {}; for (const l of s.loans) if (l.p) owed[l.p] = (owed[l.p] || 0) + Math.min(l.pay, l.left * (1 + l.rate / YR));
  const desk = s.planes.length ? 1700 * s.planes.length ** 0.5 : 0; for (const r of s.routes) { const q = R[r.id]; q.pay = 0; for (const p of by[r.id] || []) q.pay += owed[p.id] || 0; q.net = q.profit - 7e3 - desk * q.n - q.pay; }
  for (const p of s.planes) { const x = P[p.id]; x.pay = owed[p.id] || 0; x.net = x.profit - desk - (p.r && R[p.r] ? 7e3 / R[p.r].n : 0) - x.pay; }
  return { R, P, hubs, connPax, pax: pax + connPax, rev, routeCost: cost, idle, hq, interest, principal, op: rev - cost - idle - hq, profit, flow: profit - principal };
}
const cities = s => { const o = new Set([s.hub]); for (const r of s.routes) o.add(r.a).add(r.b); return o; };
// Hubs: unlimited routes, cheaper ground handling, more loyal flyers and far better connections. Elsewhere you get three gates.
const GATES = 3, hubsOf = s => s.hubs || [s.hub], isHub = (s, c) => hubsOf(s).includes(c), touch = (s, a, b) => isHub(s, a) || isHub(s, b);
const routesAt = (s, c) => s.routes.reduce((n, r) => n + (r.a === c || r.b === c), 0);
const fullGate = (s, a, b) => [a, b].find(c => !isHub(s, c) && routesAt(s, c) >= GATES), small = s => !!sc(s).cash, hubStep = s => small(s) ? 4 : 8, hubMax = s => Math.min(6, 1 + Math.floor(s.routes.length / hubStep(s)));
const hubCost = (s, c) => perk(s, 'freehub') ? 0 : (1.2e7 + 4e6 * Math.sqrt(C[c].mass)) * (small(s) ? 0.12 : 1), hubWeek = s => small(s) ? 1.2e4 : 9e4;
const ownHubs = s => Object.values(s.own || {}), madeHubs = s => hubsOf(s).filter(h => !ownHubs(s).includes(h)).length;
const hubWhy = (s, c) => isHub(s, c) ? 'It is already a hub' : !mayFly(s, c) ? `Needs an airline in ${landName(landOf(c))}` : routesAt(s, c) < 3 ? `Needs 3 routes here, you have ${routesAt(s, c)}` : madeHubs(s) >= hubMax(s) ? `Your next hub unlocks at ${madeHubs(s) * hubStep(s)} routes` : s.cash < hubCost(s, c) ? 'Not enough cash' : '';
function openHub(s, c) { if (hubWhy(s, c)) return false; s.cash -= hubCost(s, c); if (perk(s, 'freehub')) s.perk = { ...s.perk, freehub: 0 }; s.hubs = [...hubsOf(s), c]; return true; }
const openFee = (s, a, b) => { const have = cities(s); return 4e5 + [a, b].reduce((t, c) => t + (have.has(c) ? 0 : 4e5 + 2e5 * Math.sqrt(C[c].mass)), 0); };
const worth = (m, age) => M[m].price * 0.88 * Math.exp(-0.095 * age / YR);
const planeValue = p => p.lease ? 0 : worth(p.m, p.age);
const fleetValue = s => s.planes.reduce((t, p) => t + planeValue(p), 0);
const debt = s => s.loans.reduce((t, l) => t + l.left, 0);
const netWorth = s => s.cash + fleetValue(s) - debt(s);
const creditLimit = s => s.tw === 'noloan' ? 0 : Math.max(0, 1.5e7 + 0.72 * fleetValue(s) * Math.min(1, 0.35 + 0.65 * s.eco) + 0.8 * Math.max(0, s.cash));
const leased = s => s.planes.reduce((t, p) => t + (p.lease ? (p.rent ? p.rent / 0.0030 : M[p.m].price) : 0), 0), leaseCap = s => 5e7 + 0.9 * Math.max(0, netWorth(s));
function credit(s) { const a = Math.max(1, fleetValue(s) + Math.max(0, s.cash)), l = debt(s) / a; const i = l < 0.12 ? 0 : l < 0.3 ? 1 : l < 0.48 ? 2 : l < 0.65 ? 3 : 4;
  return { grade: ['AAA', 'A', 'BBB', 'BB', 'CCC'][i], rate: Math.max(0.012, s.base + [0.012, 0.02, 0.034, 0.055, 0.09][i] - 0.01 * perk(s, 'bank')), lev: l }; }
function borrow(s, n, years = 6, plane) { const rate = credit(s).rate, i = rate / YR, N = years * YR, l = { left: n, rate, pay: n * i / (1 - Math.pow(1 + i, -N)) }; if (plane) l.p = plane; s.loans.push(l); s.cash += n; }
function repay(s, n) { s.loans.sort((a, b) => b.rate - a.rate); for (const l of s.loans) { const x = Math.min(l.left, n); l.pay *= l.left ? (l.left - x) / l.left : 0; l.left -= x; s.cash -= x; n -= x; } s.loans = s.loans.filter(l => l.left > 1); }
// Three ways to get a plane: own it, borrow 80% over 10 years, or lease
const costOf = (s, m) => (offer(s, m) || M[m]).price, pmt = (s, n) => { const i = credit(s).rate / YR; return n * i / (1 - Math.pow(1 + i, -520)); };
const upfront = (s, m, how) => how === 'cash' ? costOf(s, m) : how === 'loan' ? 0.2 * costOf(s, m) : 8 * rent(s, m);
function weekly(s, m, how) { return how === 'cash' ? 0 : how === 'lease' ? rent(s, m) : pmt(s, 0.8 * costOf(s, m)); }
const usedAge = (s, m) => ((offer(s, m) || {}).age || 0) * YR;
const canGet = (s, m, n, how, extra = 0) => { const k = Math.max(0, n - s.planes.filter(p => !p.r && p.m === m).length); if (k && !offer(s, m)) return false; const c = costOf(s, m); return s.cash >= k * upfront(s, m, how) + extra && (how !== 'lease' || leased(s) + k * c <= leaseCap(s)) && (how !== 'loan' || debt(s) + 0.8 * k * c <= creditLimit(s) + 0.72 * k * worth(m, usedAge(s, m))); };
// Why a loan or lease is refused, with the figures behind it. Every suggestion is tested before it's offered
function refusal(s, m, n, how, extra = 0, plane) { if (how === 'cash') return null;
  const get = (t, h, q = n) => { if (!plane) return canGet(t, m, q, h, extra); const x = tradeQuote(t, t.planes.find(p => p.id === plane) || t.planes.find(p => p.id === plane), m, h); return !!x && x.ok; };
  if (get(s, how) || !offer(s, m)) return null; const k = Math.max(0, n - (plane ? 0 : s.planes.filter(p => !p.r && p.m === m).length)), c = costOf(s, m); let owe, need, max;
  if (plane) { const p = s.planes.find(p => p.id === plane), q = tradeQuote(s, p, m, how), t = { ...s, cash: s.cash - q.up, planes: [...s.planes.filter(x => x !== p), { m, age: usedAge(s, m), lease: how === 'lease' ? 1 : 0 }] }; if (q.up > s.cash) return null;
    if (how === 'loan') { owe = debt(s); need = q.loan; max = creditLimit(t); } else { owe = leased(t) - c; need = c; max = leaseCap(t); } }
  else { if (s.cash < k * upfront(s, m, how) + extra) return null; if (how === 'loan') { owe = debt(s); need = 0.8 * k * c; max = creditLimit(s) + 0.72 * k * worth(m, usedAge(s, m)); } else { owe = leased(s); need = k * c; max = leaseCap(s); } }
  const o = { how, owe, need, max, short: owe + need - max, none: how === 'loan' && s.tw === 'noloan', other: ['loan', 'cash', 'lease'].filter(h => h !== how && get(s, h)), fewer: 0, slump: how === 'loan' && s.eco < 0.98 && get({ ...s, eco: 1 }, how), pay: 0, save: 0 };
  if (!plane) for (let q = n - 1; q > 0 && !o.fewer; q--) if (get(s, how, q)) o.fewer = q;
  if (how === 'loan' && !o.none) { for (const f of [1, 1.1, 1.25]) { const x = Math.ceil(o.short * 5 * f / 1e5) * 1e5; if (x > debt(s) || x > s.cash) break; const t = clone(s); repay(t, x); if (get(t, how)) { o.pay = x; break; } } }
  if (!o.none) for (const f of [1, 1.05, 1.2, 1.5]) { const x = Math.ceil(o.short / (how === 'loan' ? 0.8 : 0.9) * f / 1e5) * 1e5; if (get({ ...s, cash: s.cash + x }, how)) { o.save = x; break; } }
  return o; }
function mkPlane(s, m, rid, how) { const o = offer(s, m) || { used: 1, age: 22, price: M[m].price * 0.5 }; const p = { id: s.nid++, m, r: rid, age: o.age * YR, wear: o.used ? 0.3 : 0, out: 0 }; if (how === 'lease') { p.lease = 1; p.rent = o.price * 0.0030; } return p; }
function getPlane(s, m, rid, how) { const c = costOf(s, m), up = upfront(s, m, how), p = mkPlane(s, m, rid, how); if (how === 'loan') borrow(s, 0.8 * c, 10, p.id); s.cash -= how === 'lease' ? up : c; s.planes.push(p); return p; }
// Trade-in: the old plane's value goes straight toward the new one, so it can cover the whole deposit
function tradeQuote(s, p, m, how) { const o = offer(s, m); if (!o) return null; const v = planeValue(p), fee = dropFee(p), c = o.price, down = Math.max(0, 0.2 * c - v), loan = how === 'loan' ? Math.max(0, c - v - down) : 0;
  const up = fee + (how === 'cash' ? c - v : how === 'loan' ? down - Math.max(0, v - c) : 8 * rent(s, m) - v), wk = how === 'loan' ? pmt(s, loan) : how === 'lease' ? rent(s, m) : 0;
  const t = { ...s, cash: s.cash - up, planes: [...s.planes.filter(q => q !== p), { m, age: o.age * YR, lease: how === 'lease' ? 1 : 0 }] };
  return { up, loan, wk, value: v, fee, ok: s.cash >= up && (!loan || debt(s) + loan <= creditLimit(t)) && (how !== 'lease' || leased(t) <= leaseCap(t)) }; }
function trade(s, p, m, how) { const q = tradeQuote(s, p, m, how); if (!q || !q.ok) return null; const n = mkPlane(s, m, p.r, how); s.cash -= q.up; for (const l of s.loans) if (l.p === p.id) l.p = n.id; if (q.loan) { borrow(s, q.loan, 10, n.id); s.cash -= q.loan; } s.planes.splice(s.planes.indexOf(p), 1, n); if (p.age > 5 * YR) s.renewed = 1; return n; }
function tradeGain(s, pid, m, idx, before) { const t = clone(s), p = t.planes.find(p => p.id === pid); p.m = m; p.age = usedAge(s, m); p.lease = 0; p.out = 0; return compute(t, idx).op - before; }
// A check you choose takes one week and a fee; a forced one takes two
const serviceFee = p => 0.0025 * M[p.m].price;
function service(s, p) { const c = serviceFee(p); if (p.out > 0 || s.cash < c) return false; s.cash -= c; p.earn = (p.earn || 0) - c; p.out = 1; p.wear = 0; return true; }
function addPlane(s, rid, m, how = 'cash') { const idle = s.planes.find(p => !p.r && p.m === m); if (idle) idle.r = rid; else getPlane(s, m, rid, how); }
const newNeeded = (s, m, n) => Math.max(0, n - s.planes.filter(p => !p.r && p.m === m).length);
const dropFee = p => 8 * rentOf(p);
function dropPlane(s, p) { s.cash += planeValue(p) - dropFee(p); s.planes.splice(s.planes.indexOf(p), 1); }
const legOf = (s, p) => { const r = p.r && s.routes.find(r => r.id === p.r); return r ? dist(r.a, r.b) : 0; };
function replacePlane(s, p, how) { const m = latest(s, M[p.m].series, legOf(s, p)); if (!m || !canGet(s, m.id, 1e-9 + 1, how, dropFee(p) - planeValue(p))) return false; const r = p.r; dropPlane(s, p); getPlane(s, m.id, r, how); return true; }
const routeOf = (s, a, b) => s.routes.find(r => (r.a === a && r.b === b) || (r.a === b && r.b === a));
const clone = s => ({ ...s, routes: s.routes.map(r => ({ ...r })), planes: s.planes.map(p => ({ ...p })), loans: s.loans.map(l => ({ ...l })) });

// ---------- rival airlines: same planes, same demand, same costs ----------
const POOL = [['Northline', 'JFK', 1], ['Crownjet', 'LHR', 1], ['Red Lantern Air', 'HKG', 1], ['Dune Airways', 'DXB', 2], ['Zephyr Budget', 'ORD', 0], ['Solara Air', 'GRU', 1], ['Pocket Jet', 'MAD', 0], ['Tidewater Pacific', 'LAX', 1], ['Lotus Orient', 'SIN', 2], ['Hopscotch Air', 'BKK', 0], ['Paper Crane', 'HND', 2], ['Blue Heath Airlines', 'FRA', 2],
  ['Jade River', 'PVG', 1], ['Banyan Air', 'DEL', 0], ['Coral Sea Air', 'SYD', 1], ['Baobab Air', 'JNB', 1], ['Rift Valley Air', 'NBO', 0], ['Condor Blanco', 'BOG', 0]];
// Every region keeps home airlines, whichever airport you start from
const THIN = ['SA', 'AF', 'OC'], ZONE = h => ({ HKG: 'E', HND: 'E', PVG: 'E', SIN: 'S', BKK: 'S', DEL: 'W', DXB: 'W' })[h] || C[h].cont, NEED = { E: 3, S: 1, W: 1, NA: 1, EU: 1, SA: 1, AF: 1, OC: 1 };
function gaps(s, L) { const n = {}; for (const p of L) n[ZONE(p)] = (n[ZONE(p)] || 0) + 1; return Object.keys(NEED).filter(z => (n[z] || 0) < NEED[z]); }
function fillGaps(s, out) { for (;;) { const z = gaps(s, out.map(p => p[1])).map(z => POOL.filter(p => ZONE(p[1]) === z && !out.includes(p)).sort((a, b) => (b[1] === s.hub) - (a[1] === s.hub) || hash(s.hub + a[0]) - hash(s.hub + b[0]))[0]).find(Boolean); if (!z) return out; out.push(z); } }
const RCOL = ['#7d8cff', '#3fc48a', '#d59a5b', '#d873e0', '#aab1bd', '#45b3d6', '#c9b458', '#e58fb0', '#6fae5a', '#9c7bd1', '#c77b6b', '#5fa8a0', '#b7c4e8', '#e0a08a', '#86b8a0'];
const STY = [{ t: 'Budget', rep: 38, cost: 0.87, fare: 0.88 }, { t: 'Full service', rep: 56, cost: 1, fare: 1.05 }, { t: 'Premium', rep: 72, cost: 1.06, fare: 1.2 }];
function mkRival(s, P, cash) { const used = s.rivals.map(r => r.color); const rv = { id: s.nid++, name: P[0], hub: P[1], sty: P[2], color: RCOL.find(c => !used.includes(c)) || RCOL[0], cash, debt: 0, rep: STY[P[2]].rep, routes: [], pax: 0, profit: 0, t: s.nid % 4 }; s.rivals.push(rv); return rv; }
function pickRivals(s) { if (sc(s).pool) return sc(s).pool.filter(p => p[1] !== s.hub).slice(0, sc(s).n); const near = POOL.slice(0, 12).sort((a, b) => dist2(s.hub, a[1]) - dist2(s.hub, b[1])); const out = [near[0], near[1]], far = near.slice(2); for (let i = 0; out.length < 5; i += 2) out.push(far[i + (i >= far.length ? 1 - far.length : 0)]); return fillGaps(s, out); }
const dist2 = (a, b) => a === b ? 0 : dist(a, b);
const rivUp = (r) => M[r.m].up * ageUp(r.old) * r.n;
function rivalProfit(s, rv, r, others) { const d = dist(r.a, r.b), e = rivalEntry(rv, r), k = STY[rv.sty].cost * DIFF[s.diff].riv; alloc(demand(s, r.a, r.b), [e, ...others.map(x => ({ ...x }))]);
  // seats left on a long-haul flight from its hub half fill with its own connecting passengers
  const feed = rv.sty > 0 && !sc(s).pool && d > 4500 && (r.a === rv.hub || r.b === rv.hub) && C[r.a].cont !== C[r.b].cont ? Math.max(0, e.cap - e.got) * 0.5 : 0;
  return { got: e.got, load: e.cap ? e.got / e.cap : 0, p: 2 * feed * (refFare(s, d) * 0.6 - 8) + 2 * e.got * (refFare(s, d) * r.fare * 1.06 - 8) - (2 * e.f * flightCost(s, r.m, d, r.old) + rivUp(r)) * k - 9000 }; }
const rivFleet = rv => rv.routes.reduce((t, r) => t + r.n * worth(r.m, r.old), 0), rivPlanes = rv => rv.routes.reduce((t, r) => t + r.n, 0);
const rivWorth = rv => rv.cash + rivFleet(rv) - rv.debt;
function meEntry(s, r) { const d = dist(r.a, r.b); let f = 0, cap = 0; for (const p of s.planes) if (p.r === r.id) { const n = flights(p.m, d); f += n; cap += n * M[p.m].seats; } return { who: 0, f, cap, q: quality(s.rep) * ramp(r.age), fare: r.fare }; }
function fullIndex(s) { const o = rivalIndex(s); for (const r of s.routes) { const k = pk(r.a, r.b); (o[k] = o[k] || []).push(meEntry(s, r)); } return o; }
// Rivals share the regional and island rules, but not your single-hub rule
const rivalOk = (s, a, b) => s.sc === 'connector' || pairRaw(s, a, b);
function rivalThink(s, rv, idx, say, rnd) {
  const oth = (a, b) => (idx[pk(a, b)] || []).filter(x => x.who !== rv.id), mine = r => !!routeOf(s, r.a, r.b), sell = (r, n) => { rv.cash += n * worth(r.m, r.old) * 0.9; };
  for (const r of [...rv.routes]) { const o = oth(r.a, r.b); let b = rivalProfit(s, rv, r, o).p, bf = r.fare; for (const df of [-0.08, 0.08]) { const f = Math.max(0.6, Math.min(1.9, r.fare + df)), p = rivalProfit(s, rv, { ...r, fare: f }, o).p; if (p > b) { b = p; bf = f; } } r.fare = bf;
    if (b < 0 && r.age > 26) { r.bad = (r.bad || 0) + 1; if (r.bad > 3) { sell(r, 1); r.n--; r.bad = 0; if (!r.n) { rv.routes.splice(rv.routes.indexOf(r), 1); (rv.no = rv.no || {})[pk(r.a, r.b)] = s.week + 104; if (mine(r)) say(`${rv.name} has quit ${r.a}–${r.b}.`, 'good'); } } } else r.bad = 0;
    if (r.old > 15 * YR && r.n) { const m = rivLatest(s, M[r.m].series, dist(r.a, r.b)), c = m ? r.n * (m.price * 0.94 - worth(r.m, r.old)) : 0; if (m && rv.cash + Math.max(0, 0.6 * rivFleet(rv) - rv.debt) > c) { rv.cash -= c; r.m = m.id; r.old = 0; } } }
  const power = () => rv.cash + Math.max(0, 0.6 * rivFleet(rv) * Math.min(1, s.eco) - rv.debt);
  const room = 5 + (rv.wk || 0) * (0.075 + 0.00007 * (rv.wk || 0)) * (sc(s).pace || 1) * PACE[s.diff] * Math.min(1, s.eco + 0.05) + Math.max(0, s.planes.length - 40) * 0.05 * PACE[s.diff];
  const cap = THIN.includes(ZONE(rv.hub)) && !sc(s).pool ? Math.min(room, 24) : room;
  for (let go = 0; go < 2 && rivPlanes(rv) < cap; go++) { const have = rv.routes.reduce((o, r) => (o[r.a] = (o[r.a] || 0) + 1, o[r.b] = (o[r.b] || 0) + 1, o), {}), from = [rv.hub, ...Object.keys(have).filter(c => c !== rv.hub).sort((a, b) => have[b] * C[b].mass - have[a] * C[a].mass).slice(0, Math.min(6, 1 + Math.floor(rv.routes.length / 6)))];
    const far = r => C[r.a].cont !== C[r.b].cont && dist(r.a, r.b) > 4500, wantFar = !sc(s).pool && rv.sty > 0 && rv.routes.length > 4 && !(rv.nofar > s.week) && rv.routes.filter(far).length < 0.34 * rv.routes.length;
    let best = null; const sale = rivSale(s).filter(m => rivLatest(s, m.series) === m && m.price * 0.35 < power());
    for (const a of from) for (const c of map(s)) { if (c.id === a || (wantFar && !far({ a, b: c.id })) || (from.length > 3 && rnd() < 0.5) || (s.sc && !rivalOk(s, a, c.id)) || (ruled(s) && landOf(a) !== landOf(rv.hub) && landOf(c.id) !== landOf(rv.hub))) continue; const ex = rv.routes.find(r => pk(r.a, r.b) === pk(a, c.id)), o = oth(a, c.id), d = dist(a, c.id);
      for (const m of sale) { if (d > m.range || m.price > power() * 1.0) continue; if (ex && M[ex.m].series !== m.series) continue; const t = ex ? { ...ex, n: ex.n + 1, m: ex.m } : { a, b: c.id, m: m.id, n: 1, fare: STY[rv.sty].fare, age: 40, old: 0 };
        let p = rivalProfit(s, rv, t, o).p - (ex ? rivalProfit(s, rv, ex, o).p : 0); if (!ex) p = Math.max(p, rivalProfit(s, rv, { ...t, fare: t.fare + 0.25 }, o).p); const v = p / m.price * (0.85 + rnd() * 0.3) * Math.pow(CROWD, o.length); if (v > (THIN.includes(ZONE(rv.hub)) ? 0.002 : wantFar ? 0.0014 : 0.006) && (!best || (wantFar ? p : v) > best.k)) best = { k: wantFar ? p : v, ex, t, m }; } }
    if (!best && wantFar) { rv.nofar = s.week + 26; continue; } if (!best) break; rv.cash -= best.m.price * 0.94; if (best.ex) { best.ex.old = best.ex.old * best.ex.n / (best.ex.n + 1); best.ex.n++; } else { rv.routes.push({ ...best.t, age: 0 }); if (mine(best.t)) say(`${rv.name} now competes on ${best.t.a}–${best.t.b}.`, 'bad'); }
    (idx[pk(best.t.a, best.t.b)] = (idx[pk(best.t.a, best.t.b)] || []).filter(x => x.who !== rv.id)).push(rivalEntry(rv, best.ex || best.t)); }
  if (rv.cash < 0) { rv.debt -= rv.cash; rv.cash = 0; } else if (rv.debt) { const x = Math.min(rv.debt, rv.cash * 0.3); rv.debt -= x; rv.cash -= x; }
}
// Rivals notice success: once you're established they go after your best routes, undercutting your fare
const HUNTSC = { legacy: 0.35, islands: 0.4, regional: 0.8, europe: 0.8 }, HUNT = { easy: 0.05, normal: 0.11, hard: 0.28 };
function rivalHunt(s, rv, idx, top, say, rnd) {
  if (elapsed(s) < 60 || s.planes.length < 14 || s.eco < 0.88 || rnd() > HUNT[s.diff] * (HUNTSC[s.sc] || 1) * Math.min(1, 5 / s.rivals.length) * Math.min(1, (s.planes.length - 8) / 60)) return;
  const T = top.filter(r => r.age > 26 && rivalOk(s, r.a, r.b) && !rv.routes.some(q => pk(q.a, q.b) === pk(r.a, r.b)) && !((rv.no || {})[pk(r.a, r.b)] > s.week)).slice(0, 8); if (!T.length) return;
  const r = T[Math.floor(rnd() * T.length)], d = dist(r.a, r.b), o = (idx[pk(r.a, r.b)] || []).filter(x => x.who !== rv.id), power = rv.cash + Math.max(0, 0.7 * rivFleet(rv) - rv.debt); if (o.length > 2 || (o.length > 1 && s.planes.length < 40)) return;
  let best = null; for (const m of rivSale(s)) { if (rivLatest(s, m.series) !== m || d > m.range || m.price > power) continue; const fare = Math.max(0.65, Math.min(1.3, r.fare * (STY[rv.sty].fare < 1 ? 0.84 : 0.92)));
    for (const n of [1, 2]) { if (n * m.price > power) continue; const t = { a: r.a, b: r.b, m: m.id, n, fare, age: 40, old: 0 }, v = rivalProfit(s, rv, t, o).p / (n * m.price); if (v > 0.002 && (!best || v * Math.sqrt(n) > best.k)) best = { k: v * Math.sqrt(n), t, c: n * m.price }; } }
  if (!best) return; rv.cash -= best.c * 0.94; if (rv.cash < 0) { rv.debt -= rv.cash; rv.cash = 0; } rv.routes.push({ ...best.t, age: 8 }); const k = pk(r.a, r.b); (idx[k] = idx[k] || []).push(rivalEntry(rv, best.t)); say(`${rv.name} is taking you on: ${r.a}–${r.b} at $${Math.round(refFare(s, d) * best.t.fare)}.`, 'bad'); }
const world = s => s.rivals.reduce((t, r) => t + r.pax, 0);
const rank = (s, res) => 1 + s.rivals.filter(r => r.pax > res.pax).length;
const buyout = rv => Math.max(2e7, 0.4 * rivFleet(rv), 1.35 * (rivFleet(rv) - rv.debt) + Math.max(0, rv.profit) * 60);
// Entering a country costs more the bigger its market and the more countries you already own
const landPrice = (s, z) => Math.round((3e7 + 4.2e7 * Math.sqrt(LANDS[z][1].reduce((t, c) => t + C[c].mass, 0))) * Math.pow(1.35, Object.keys(s.own || {}).length) / 1e6) * 1e6;
const rivalPrice = (s, rv) => { const z = landOf(rv.hub); return ruled(s) && !rights(s).includes(z) ? Math.max(buyout(rv), landPrice(s, z)) : buyout(rv); };
const landDeal = (s, z) => { const rv = s.rivals.filter(r => landOf(r.hub) === z).sort((a, b) => rivalPrice(s, a) - rivalPrice(s, b))[0]; return { rv, price: rv ? rivalPrice(s, rv) : landPrice(s, z), hub: rv ? rv.hub : LANDS[z][1].slice().sort((a, b) => C[b].mass - C[a].mass)[0] }; };
const landWhy = (s, z) => rights(s).includes(z) ? 'You can already fly from here' : !LANDS[z][1].some(c => cities(s).has(c)) ? 'Fly there first' : s.cash < landDeal(s, z).price ? 'Not enough cash' : '';
function gainLand(s, z, hub) { if (!ruled(s) || rights(s).includes(z)) return; s.own = { ...(s.own || {}), [z]: hub }; if (!isHub(s, hub)) s.hubs = [...hubsOf(s), hub]; }
function buyLand(s, z) { if (landWhy(s, z)) return false; const d = landDeal(s, z); if (d.rv) return takeover(s, d.rv.id); s.cash -= d.price; gainLand(s, z, d.hub); return true; }
const fcLand = (s, z) => forecast(s, t => gainLand(t, z, landDeal(t, z).hub), 1).d;
function takeover(s, id) { const rv = s.rivals.find(r => r.id === id), c = rivalPrice(s, rv); if (s.cash < c) return false; s.cash -= c; if (rv.debt > 0) { borrow(s, rv.debt, 8); s.cash -= rv.debt; }
  for (const r of rv.routes) { let q = routeOf(s, r.a, r.b); if (!q) { q = { id: s.nid++, a: r.a, b: r.b, fare: r.fare, age: 20 }; s.routes.push(q); } for (let i = 0; i < r.n; i++) s.planes.push({ id: s.nid++, m: r.m, r: q.id, age: Math.round(r.old), wear: 0.5, out: 0 }); }
  s.rivals = s.rivals.filter(r => r !== rv); s.entry.push(s.week + 60); s.bought = (s.bought || 0) + 1; s.rep = Math.max(20, s.rep - 6); gainLand(s, landOf(rv.hub), rv.hub); return true; }

function newGame(name, hub, color, diff = 'normal', id = 'founder', year = 2024) { const Z = SCN[id], w0 = (year - Y0) * YR;
  if (Z.file && root.STARTS) { const s = JSON.parse(JSON.stringify(root.STARTS[id])); s.cash *= DIFF[diff].cash / DIFF.normal.cash; return Object.assign(s, { name, color, diff }); }
  const s = { v: 2, sc: id, name, hub, color, diff, era: year < 2000 ? 1990 : 2024, week: w0, t0: w0, e0: w0, cash: DIFF[diff].cash * (Z.cash || 1), loans: [], base: 0.045, eco: 1, ecoT: 1.04, cyc: 190, fuel: 1, fuelT: 1, rep: 50, mx: 1, svc: 1, pay: 'loan', routes: [], planes: [], events: [], news: [], hist: [], rivals: [], hubs: [hub], lf: 2, wide: 1, law: 1, own: {}, entry: [], pax: 0, conn: 0, nid: 1, goals: {}, top: 0, over: false };
  for (const p of pickRivals(s)) mkRival(s, p, Z.rcash || 7e7); return s; }
// Saves from the first prototype keep their airline and gain the new world around it
const known = m => M[m] ? m : MODELS.filter(x => m.startsWith(x.series)).pop().id;
function upgrade(o) { if (!o) return o; for (const x of [...o.planes, ...(o.rivals || []).flatMap(v => v.routes)]) x.m = known(x.m); if (o.v === 2) { if (!o.law && !sc(o).days) { o.law = 1; o.own = {}; if (ruled(o) && o.routes.length) o.news.unshift({ w: o.week, t: 'New rule: a new route must start or end in your home country, or in one where you own an airline. Routes you already fly are safe.' }); } if (!o.wide) { o.wide = 1; if (!sc(o).pool && !sc(o).days) { const avg = k => o.rivals.reduce((t, r) => t + k(r), 0) / Math.max(1, o.rivals.length), w = avg(rivWorth), wk = avg(r => r.wk || 0), old = o.rivals.map(r => POOL.find(p => p[0] === r.name) || [r.name, r.hub, r.sty]), nu = fillGaps(o, [...old]).slice(old.length); for (const p of nu) mkRival(o, p, Math.max(7e7, 0.5 * w)).wk = Math.round(wk * 0.8); if (nu.length && o.routes.length) o.news.unshift({ w: o.week, t: `${nu.length} new airlines are launching, from ${nu.slice(0, -1).map(p => C[p[1]].name).join(', ')}${nu.length > 1 ? ' and ' : ''}${C[nu[nu.length - 1][1]].name}.` }); } } if (o.lf !== 2) { o.lf = 2; const el = o.week - (o.t0 || 0); for (const l of o.loans || []) { const i = l.rate / YR, x = 1 - l.left * i / l.pay; if (!(x > 0)) continue; const n = -Math.log(x) / Math.log(1 + i); if (Math.abs(n / YR - Math.round(n / YR)) * YR > 0.6) continue; const q = o.planes.find(z => z.id === l.p), of = q && offer(o, q.m), rt = q && o.routes.find(z => z.id === q.r), w = Math.min(el, !q ? el / 3 : of && !of.used ? q.age : rt ? Math.min(rt.age, q.age) : el / 3); for (let k = 0; k < w && l.left > 0; k++) l.left -= Math.min(l.left, l.pay - l.left * i); } o.loans = (o.loans || []).filter(l => l.left > 1); } if (!o.hubs) { const n = {}; for (const r of o.routes) for (const c of [r.a, r.b]) n[c] = (n[c] || 0) + 1; o.hubs = [o.hub, ...Object.keys(n).filter(c => c !== o.hub && n[c] > GATES).sort((a, b) => n[b] - n[a]).slice(0, 5)]; } return o; } const s = { ...newGame(o.name, o.hub, o.color, 'normal', 'founder', 1990), ...o, hubs: [o.hub], v: 2, loans: [], goals: {} }; s.rivals = []; s.nid = o.nid + 1; s.planes = o.planes.map(p => ({ ...p, wear: p.id % 10 / 10, out: 0 })); s.routes = o.routes.map(({ id, a, b, fare, age }) => ({ id, a, b, fare, age })); s.week = 0; s.hist = []; s.news = []; s.events = [];
  for (const p of pickRivals(s)) mkRival(s, p, 7e7 + 0.4 * netWorth(s)); if (o.debt > 0) { borrow(s, o.debt); s.cash -= o.debt; } delete s.debt; return s; }
function quick(s, a, b, m, idx) { const d = dist(a, b); if (d > M[m].range || !pairOk(s, a, b) || fullGate(s, a, b)) return null; const hub = touch(s, a, b), n = flights(m, d), cap = n * M[m].seats, D = demand(s, a, b), o = idx[pk(a, b)] || [], rf = refFare(s, d), sv = SVC[s.svc].pax;
  let bp = -1e18, bf = 1; for (let x = 0.7; x <= 1.7; x += 0.1) { const e = { f: n, cap, q: quality(s.rep) * (1 + 0.06 * perk(s, 'loyal')) * (hub ? 1.08 : 1), fare: x }; alloc(D, [e, ...o.map(y => ({ ...y }))]); const p = 2 * e.got * (rf * x - sv); if (p > bp) { bp = p; bf = x; } }
  const a0 = usedAge(s, m); return { profit: bp - 2 * n * myCost(s, m, d, a0, hub) - M[m].up * ageUp(a0) * MX[s.mx].cost * (1 - 0.1 * perk(s, 'shop')) - 9000, fare: bf, rivals: o.length }; }
function addRoute(s, a, b, m, n, fare, how = 'cash') { const r = { id: s.nid++, a, b, fare, age: 0 }; s.routes.push(r); for (let i = 0; i < n; i++) addPlane(s, r.id, m, how); return r; }
const free = (t, id, m) => t.planes.push({ id: t.nid++, m, r: id, age: usedAge(t, m), wear: 0, out: 0 });
// Yearly average effect on operating profit, before what you pay to finance the planes
function proposal(s, a, b, m, n, fare, idx = rivalIndex(s), before = compute(s, idx).op, age = 99) { if (dist(a, b) > M[m].range || !pairOk(s, a, b)) return null; const t = clone(s), r = { id: t.nid++, a, b, fare, age }; t.routes.push(r); const idle = t.planes.filter(p => !p.r && p.m === m); for (let i = 0; i < n; i++) idle[i] ? idle[i].r = r.id : free(t, r.id, m); const c = compute(t, idx); return { delta: c.op - before, res: c.R[r.id] }; }
// Best fare = most cash this week, across the whole network, with today's demand and today's flyable planes.
function climb(f, now, near) { let b = now, v = f(now); const at = x => { x = Math.round(x * 100) / 100; if (x < 0.6 || x > 1.8) return; const y = f(x); if (y > v + 1) { v = y; b = x; } };
  if (!near) for (let x = 0.6; x < 1.81; x += 0.1) at(x); for (const d of near ? [0.06, 0.02] : [0.05, 0.03, 0.02, 0.01]) { const c = b; at(c - d); at(c + d); } return b; }
// Honest forecasts: do it on a copy and see what happens to weekly cash flow. 'settled' skips the launch period.
const baseFlow = (s, settled, idx = rivalIndex(s)) => { const a = clone(s); if (settled) for (const p of a.planes) p.out = 0; return compute(a, idx).flow; };
function forecast(s, act, settled, idx = rivalIndex(s), base = baseFlow(s, settled, idx)) { const t = clone(s); if (settled) for (const p of t.planes) p.out = 0; const got = act(t); if (settled && got && got.age === 0 && got.a) got.age = 99; const c = compute(t, idx); return { d: c.flow - base, c, got }; }
const rich = t => { t.cash = Math.max(t.cash, 0) + 1e12; };
function fcRoute(s, a, b, m, n, fare, how, settled, idx, base) { if (dist(a, b) > M[m].range || !pairOk(s, a, b)) return null; const ok = canGet(s, m, n, how, openFee(s, a, b)); const f = forecast(s, t => { if (ok) t.cash -= openFee(t, a, b); else rich(t); return addRoute(t, a, b, m, n, fare, how); }, settled, idx, base); f.res = f.c.R[f.got.id]; return f; }
function fcPlane(s, rid, m, how, idx, base) { const ok = canGet(s, m, 1, how); return forecast(s, t => { if (!ok) rich(t); addPlane(t, rid, m, how); }, 0, idx, base).d; }
// Best fare from here: look across the whole range first, because full planes and connections give the curve more than one peak
function reprice(t, r, idx) { let b = r.fare, c = compute(t, idx); const at = x => { x = Math.round(x * 100) / 100; if (x < 0.6 || x > 1.8 || x === b) return; r.fare = x; const z = compute(t, idx); if (z.op > c.op + 1) { c = z; b = x; } }; const k = b;
  for (const d of [-0.5, -0.38, -0.27, -0.18, -0.09, 0.1, 0.22]) at(k + d); for (const d of [0.05, 0.03, 0.02, 0.01]) { const o = b; at(o - d); at(o + d); } r.fare = b; return [b, c]; }
// Adding seats changes the right fare, so the forecast resets it too. The caller applies the same fare.
function fcAdd(s, rid, m, how, idx = rivalIndex(s), base = baseFlow(s, 0, idx)) { const t = clone(s); if (!canGet(s, m, 1, how)) rich(t); addPlane(t, rid, m, how); const r = t.routes.find(q => q.id === rid), [b, c] = reprice(t, r, idx),    had = new Set(s.planes.filter(p => p.r === rid).map(p => p.id)), nu = t.planes.find(p => p.r === rid && !had.has(p.id)); return { d: c.flow - base, fare: b, net: c.R[rid].net, share: c.P[nu.id].net, load: c.R[rid].load, flow: c.flow, was: base, price: c.R[rid].fare }; }
// What one plane is really worth: cash flow now, less cash flow with it parked and its costs gone
function worthOf(s, pid, idx = rivalIndex(s)) { const t = clone(s), p = t.planes.find(p => p.id === pid); const now = compute(s, idx); t.planes = t.planes.filter(q => q !== p); const pay = now.P[pid].pay, r = t.routes.find(q => q.id === p.r), v = r ? reprice(t, r, idx)[1].op : compute(t, idx).op; return now.op - v - pay; }
function settle(t, rid, id, idx, was, q) { const r = t.routes.find(x => x.id === rid), [fare, c] = r ? reprice(t, r, idx) : [0, compute(t, idx)], R = r && c.R[rid]; return { d: c.flow - was, was, flow: c.flow, fare, share: c.P[id] ? c.P[id].net : 0, net: R ? R.net : 0, load: R ? R.load : 0, price: R ? R.fare : 0, from: q && c.R[q] ? c.R[q].net : 0 }; }
function fcMv(s, pid, rid, idx = rivalIndex(s), was) { const t = clone(s), p = t.planes.find(p => p.id === pid), q = p.r; if (p.out > 0) { p.out = 0; was = undefined; } if (was === undefined) was = compute(t, idx).flow; p.r = rid; return settle(t, rid, pid, idx, was, q); }
function fcTr(s, pid, m, how, idx = rivalIndex(s), was = compute(s, idx).flow) { const t = clone(s), p = t.planes.find(p => p.id === pid); if (!tradeQuote(t, p, m, how)) return null; if (!tradeQuote(t, p, m, how).ok) rich(t); const n = trade(t, p, m, how); return n && settle(t, n.r, n.id, idx, was); }
function whyFlow(O, N) { const t = clone(O), parts = []; let last = compute(t); const from = last.flow;
  const step = (k, f, note) => { f(); const c = compute(t), d = c.flow - last.flow, was = last; last = c; parts.push({ k, d, ...(note ? note(was, c) : {}) }); };
  const by = (L, k = 'id') => new Map(L.map(x => [x[k], x])), NR = by(N.routes), NP = by(N.planes), OR = by(O.routes), OP = by(O.planes), out = L => L.filter(p => p.out > 0).length;
  step('fuel', () => { t.fuel = N.fuel; }, () => ({ a: O.fuel, b: N.fuel }));
  step('eco', () => { t.eco = N.eco; t.week = N.week; }, () => ({ a: O.eco, b: N.eco }));
  step('events', () => { t.events = N.events; }, () => ({ L: N.events.map(e => e.label + ' in ' + e.city) }));
  step('rivals', () => { t.rivals = N.rivals; }, (a, b) => { const on = (q, X) => new Set(X.rivals.filter(v => v.routes.some(z => pk(z.a, z.b) === pk(q.a, q.b))).map(v => v.name)); return { L: O.routes.map(q => ({ id: q.id, a: q.a, b: q.b, d: b.R[q.id].net - a.R[q.id].net })).filter(x => Math.abs(x.d) > 5000).sort((x, y) => Math.abs(y.d) - Math.abs(x.d)).slice(0, 3).map(x => { const o = on(x, O), n = on(x, N); return { ...x, live: NR.has(x.id), nu: [...n].filter(z => !o.has(z)), gone: [...o].filter(z => !n.has(z)) }; }) }; });
  step('wear', () => { for (const p of t.planes) { const q = NP.get(p.id); if (q) { p.age = q.age; p.out = q.out; p.wear = q.wear; } } }, () => ({ a: out(O.planes), b: out(N.planes) }));
  step('rep', () => { t.rep = N.rep; }, () => ({ a: O.rep, b: N.rep }));
  step('ramp', () => { for (const r of t.routes) { const q = NR.get(r.id); if (q) r.age = q.age; } });
  step('loans', () => { const have = [...N.loans]; t.loans = t.loans.map(l => { const i = have.findIndex(x => x.p === l.p && x.rate === l.rate && x.left <= l.left + 1); return i < 0 ? (l.p && !NP.has(l.p) ? l : null) : have.splice(i, 1)[0]; }).filter(Boolean); });
  step('diff', () => { t.diff = N.diff; });
  step('fares', () => { for (const r of t.routes) { const q = NR.get(r.id); if (q) r.fare = q.fare; } }, () => ({ n: O.routes.filter(r => NR.has(r.id) && NR.get(r.id).fare !== r.fare).length }));
  step('fleet', () => { t.routes = N.routes; t.planes = N.planes; t.loans = N.loans; }, () => ({ ra: N.routes.filter(r => !OR.has(r.id)).length, rd: O.routes.filter(r => !NR.has(r.id)).length, pa: N.planes.filter(p => !OP.has(p.id)).length, pd: O.planes.filter(p => !NP.has(p.id)).length }));
  const c = compute(N); parts.push({ k: 'rest', d: c.flow - last.flow }); return { from, to: c.flow, parts }; }
// ---- group fixes: worked out one by one on a copy, each kept only if the airline's total goes up
function* fixes(s, kind, how) { let t = clone(s); const idx = rivalIndex(s), c0 = compute(s, idx), was = c0.flow, acts = []; let flow = was, skip = 0, i = 0, all = 0;
  const nm = r => r.a + '\u2013' + r.b, tryIt = f => { const u = clone(t), k = f(u); if (!k || u.cash < Math.min(0, t.cash)) return null; const r = u.routes.find(r => r.id === k.rid), z = r ? reprice(u, r, idx)[1] : compute(u, idx); if (r) k.fare = r.fare; return { ...k, u, flow: z.flow, d: z.flow - flow }; };
  const take = b => { t = b.u; flow = b.flow; acts.push({ t: b.t, x: b.x, d: b.d }); };
  if (kind === 'loss') { const L = s.routes.filter(r => c0.R[r.id].net < 0 && r.age > 17 && !c0.R[r.id].out).sort((a, b) => c0.R[a.id].net - c0.R[b.id].net); all = L.length; L.splice(15);
    for (const q of L) { const ps = u => u.planes.filter(p => p.r === q.id).sort((a, b) => b.age - a.age), O = [tryIt(() => ({ rid: q.id, t: nm(q), k: 'fare' }))];
      for (let n = 1; n < ps(t).length; n++) O.push(tryIt(u => { const g = ps(u).slice(0, n); for (const p of g) dropPlane(u, p); return { rid: q.id, t: nm(q), x: `Sell ${n} of ${g.length + ps(u).length} planes and reset the fare` }; }));
      if (t.routes.length > 1) O.push(tryIt(u => { const g = ps(u); for (const p of g) dropPlane(u, p); u.routes = u.routes.filter(r => r.id !== q.id); return { t: nm(q), x: g.length ? `Close it and sell ${g.length} plane${g.length > 1 ? 's' : ''}` : 'Close it' }; }));
      const b = O.filter(Boolean).sort((a, b) => b.flow - a.flow)[0]; if (b && b.d > 1000) { if (b.k === 'fare') b.x = `Change the fare to $${Math.round(refFare(s, dist(q.a, q.b)) * b.fare)}`; take(b); } else skip++; yield { i: ++i, n: L.length }; } }
  if (kind === 'old') { const L = s.planes.filter(p => p.age > 14 * YR).sort((a, b) => b.age - a.age); all = L.length; L.splice(20);
    for (const p of L) { const m = latest(t, M[p.m].series, legOf(t, p)), b = m && tryIt(u => { const q = u.planes.find(x => x.id === p.id), n = trade(u, q, m.id, how); if (!n) return null; const r = u.routes.find(r => r.id === p.r); return { rid: p.r, t: r ? nm(r) : 'Idle plane', x: `${M[p.m].name}, ${Math.floor(p.age / YR)} years old, to ${m.name}` }; }); if (b && b.u.cash > 0 && (b.d > 0 || p.age > 21 * YR)) take(b); else skip++; yield { i: ++i, n: L.length }; } }
  if (kind === 'full') { const L = s.routes.filter(r => { const q = c0.R[r.id]; return q.want + q.wantConn > q.cap * 1.3 && q.profit > 0 && !q.out; }).sort((a, b) => c0.R[b.id].profit - c0.R[a.id].profit); all = L.length; L.splice(12);
    for (const q of L) { const ty = {}; for (const p of t.planes) if (p.r === q.id) ty[p.m] = (ty[p.m] || 0) + 1; const m = Object.keys(ty).filter(k => offer(s, k)).sort((a, b) => ty[b] - ty[a])[0], b = m && canGet(t, m, 1, how) && tryIt(u => { addPlane(u, q.id, m, how); return { rid: q.id, t: nm(q), x: `Add ${/^[AE]/.test(M[m].name) ? 'an' : 'a'} ${M[m].name}` }; }); if (b && b.d > 2e4) take(b); else skip++; yield { i: ++i, n: L.length }; } }
  return { t, acts, skip, more: Math.max(0, all - acts.length - skip), all, was, flow, cash: t.cash - s.cash }; }
function applyFixes(s, z) { for (const k of ['routes', 'planes', 'loans', 'cash', 'nid', 'renewed']) if (k in z.t) s[k] = z.t[k]; }
const fcHub = (s, c) => forecast(s, t => { t.hubs = [...hubsOf(t), c]; }, 1).d;
const fcMove = (s, pid, rid, idx, base) => forecast(s, t => { t.planes.find(p => p.id === pid).r = rid; }, 1, idx, base).d;
function fcTrade(s, pid, m, how, idx, base) { return forecast(s, t => { const p = t.planes.find(p => p.id === pid); if (!tradeQuote(t, p, m, how).ok) rich(t); trade(t, p, m, how); }, 1, idx, base).d; }
function bestFareNew(s, a, b, m, n) { const idx = rivalIndex(s); return climb(x => { const p = proposal(s, a, b, m, n, x, idx, 0, 99); return p ? p.delta : -1e18; }, 1); }
function bestFare(s, id) { const t = clone(s), r = t.routes.find(q => q.id === id), idx = rivalIndex(s), ps = t.planes.filter(p => p.r === id); if (!ps.length) return r.fare; if (ps.every(p => p.out > 0)) ps.forEach(p => { p.out = 0; }); return climb(x => { r.fare = x; return compute(t, idx).op; }, r.fare); }
function withPlane(s, id, m) { const t = clone(s), idx = rivalIndex(s), b = compute(t, idx).op, idle = t.planes.find(p => !p.r && p.m === m); if (idle) idle.r = id; else free(t, id, m); return compute(t, idx).op - b; }

// Network-wide effect of moving one plane, or of putting a new one on a route
function moveGain(s, pid, rid, idx = rivalIndex(s), before = compute(s, idx).op) { const t = clone(s); t.planes.find(p => p.id === pid).r = rid; return compute(t, idx).op - before; }
function addGain(s, m, rid, idx, before) { const t = clone(s); free(t, rid, m); return compute(t, idx).op - before; }
const conts = s => s.routes.length ? new Set([...cities(s)].map(c => C[c].cont)).size : 0;
const ALLGOALS = [
  { id: 'black', t: 'Make a weekly profit', pay: 5e5, f: (s, c) => [c.profit > 0 ? 1 : 0, 1] },
  { id: 'five', t: 'Serve 5 cities', pay: 1e6, f: s => [s.routes.length ? cities(s).size : 0, 5] },
  { id: 'pass', t: 'Outgrow one rival', pay: 3e6, f: (s, c) => [s.rivals.some(r => r.pax < c.pax && elapsed(s) > 26) ? 1 : 0, 1] },
  { id: 'renew', t: 'Replace an aging plane', pay: 2e6, f: s => [s.renewed ? 1 : 0, 1] },
  { id: 'cont', t: 'Reach 3 continents', pay: 5e6, f: s => [conts(s), 3] },
  { id: 'slump', t: 'Come through a recession', pay: 5e6, f: s => [s.slump || 0, 1] },
  { id: 'half', t: 'Build a $500 million airline', pay: 0, f: s => [Math.max(0, netWorth(s)), 5e8] },
  { id: 'all', t: 'Reach all 6 continents', pay: 1.5e7, f: s => [conts(s), 6] },
  { id: 'one', t: 'Become the largest airline in the world', pay: 2e7, f: (s, c) => [elapsed(s) > 52 ? s.rivals.length + 1 - rank(s, c) : 0, s.rivals.length] }];

// Once a year the board offers three ideas and you back one. Each can be taken up to three times.
const PERKS = { fuel: ['Fuel deal', 'Fuel costs you 8% less, for good.'], crew: ['Quicker turnarounds', 'Airport costs per flight fall 12%, for good.'], loyal: ['Loyalty club', 'Passengers pick you 6% more often, for good.'], conn: ['Smoother connections', 'Carry 25% more connecting demand, for good.'], shop: ['In-house hangar', 'Plane upkeep falls 10%, for good.'], bank: ['Friendly bank', 'New loans cost 1 point less, for good.'], mech: ['Veteran mechanics', 'Breakdowns fall 30%, for good.'],
  brand: ['Ad campaign', 'Reputation jumps by 15 now, then slowly fades.'], cash: ['Investors', 'Cash in the bank today.'], order: ['Launch customer', '10% off every new plane for 30 weeks.'], freehub: ['Hub grant', 'Your next hub opens for free.'], tour: ['Tourism push', 'Demand at your main hub is 45% higher for 30 weeks.'] };
const investors = s => Math.max(small(s) ? 2e6 : 4e6, Math.round(0.04 * Math.max(0, netWorth(s)) / 1e5) * 1e5);
function callBoard(s, rnd) { const L = Object.keys(PERKS).filter(k => perk(s, k) < (k === 'freehub' ? 1 : 3) && !(k === 'freehub' && s.routes.length < 6) && !(k === 'bank' && s.tw === 'noloan') && !(k === 'order' && s.tw === 'used')), o = []; while (o.length < 3) o.push(L.splice(Math.floor(rnd() * L.length), 1)[0]); s.board = o; }
function backIdea(s, id) { s.board = null; if (id === 'brand') s.rep = Math.min(95, s.rep + 15); else if (id === 'cash') s.cash += investors(s); else if (id === 'order') s.off = s.week + 30; else if (id === 'tour') s.events = [...s.events, { city: s.hub, mult: 1.45, left: 30, label: 'Tourism push' }]; else s.perk = { ...s.perk, [id]: perk(s, id) + 1 }; }
const fcIdea = (s, id) => forecast(s, t => { backIdea(t, id); }, 0).d;
// ---------- contracts: one at a time, no penalty for missing it ----------
function newDeal(s, c, rnd) { const have = cities(s), pay = Math.round((1.5e6 + 2 * Math.max(0, c.flow)) / 1e5) * 1e5, wk = 16 + Math.floor(rnd() * 14), kinds = ['link', 'link', 'cities', 'pax', 'flow', ...(s.routes.some(r => c.R[r.id].comp.length && c.R[r.id].mk < 0.6) ? ['win'] : [])], k = kinds[Math.floor(rnd() * kinds.length)]; let d = null;
  if (k === 'link') { const L = map(s).filter(x => !have.has(x.id) && onSale(s).some(m => m.price * 0.2 < s.cash + 8 * Math.max(0, c.flow) && m.range >= dist(s.hub, x.id)) && pairOk(s, s.hub, x.id)).sort((a, b) => demand(s, s.hub, b.id) - demand(s, s.hub, a.id)).slice(0, 14); if (L.length) { const x = L[Math.floor(rnd() * L.length)]; d = { k, city: x.id, goal: 1, t: `Start flying to ${x.name} (${x.id})` }; } }
  if (k === 'cities' || !d && k === 'link') { const n = have.size + 2 + Math.floor(have.size / 12); if (n <= map(s).length) d = { k: 'cities', goal: n, t: `Serve ${n} cities` }; }
  if (k === 'pax' || !d) { const n = Math.ceil(c.pax * 1.25 / 500) * 500; d = d || { k: 'pax', goal: n, t: `Carry ${n.toLocaleString('en-US')} passengers a week` }; }
  if (k === 'flow' && c.flow > 5e4) { const n = Math.ceil(c.flow * 1.3 / 5e4) * 5e4; d = { k, goal: n, t: `Make $${n >= 1e6 ? +(n / 1e6).toFixed(2) + 'M' : n / 1e3 + 'k'} a week` }; }
  if (k === 'win') { const L = s.routes.filter(r => c.R[r.id].comp.length && c.R[r.id].mk < 0.6), r = L[Math.floor(rnd() * L.length)]; d = { k, rid: r.id, goal: Math.min(75, Math.round(c.R[r.id].mk * 100) + 15), t: '' }; d.t = `Win ${d.goal}% of ${r.a}–${r.b}`; }
  s.deal = { ...d, by: s.week + wk, pay }; }
const dealAt = (s, c) => { const d = s.deal; return !d ? 0 : d.k === 'link' ? +cities(s).has(d.city) : d.k === 'cities' ? cities(s).size : d.k === 'pax' ? Math.round(c.pax) : d.k === 'flow' ? Math.max(0, Math.round(c.flow)) : Math.round(100 * ((c.R[d.rid] || {}).mk || 0)); };
// ---------- route managers: from 20 routes ----------
const MGRAT = 20;
function manage(s, say) { const g = s.mgr; if (!g || s.routes.length < 1) return;
  if (g.renew) { let n = 0; for (const p of [...s.planes].sort((a, b) => b.age - a.age)) { if (n >= 2 || p.age < 17 * YR) break; if (p.out > 0) continue; const m = latest(s, M[p.m].series, legOf(s, p)); if (!m) continue; for (const how of ['cash', 'loan']) { const q = tradeQuote(s, p, m.id, how); if (q && q.ok && s.cash - q.up > 0.02 * fleetValue(s) + 3e6) { trade(s, p, m.id, how); n++; break; } } } if (n) say(`Fleet manager replaced ${n} old plane${n > 1 ? 's' : ''}.`, 'good'); }
  if (g.trim && s.eco > 0.92) { const R = compute(s).R; for (const r of [...s.routes]) { const q = R[r.id]; r.neg = q.net < 0 && r.age > 26 && !q.out ? (r.neg || 0) + 1 : 0; if (r.neg < 14) continue; r.neg = 0; const ps = s.planes.filter(p => p.r === r.id);
      if (ps.length < 2) { for (const p of ps) dropPlane(s, p); s.routes = s.routes.filter(x => x !== r); say(`Route manager closed ${r.a}–${r.b}, which kept losing money.`, 'good'); } else { dropPlane(s, ps.sort((a, b) => b.age - a.age)[0]); say(`Route manager took a plane off ${r.a}–${r.b}, which kept losing money.`, 'good'); } break; } } }
const LISTS = { daily: ['black', 'five', 'pass'], founder: null, regional: ['black', 'five', 'pass', 'slump', 'renew'], europe: ['black', 'five', 'pass', 'slump', 'renew'], islands: ['black', 'five', 'pass', 'slump'], legacy: ['renew', 'slump'], connector: ['pass', 'cont', 'all', 'one'] };
const TWISTS = { fuel: 'Fuel costs you 45% more', used: 'Only used planes are for sale', noloan: 'No bank loans, but twice the cash', boom: 'Demand is up 25%', small: 'No plane over 130 seats', lean: 'Half the cash, but two board ideas already backed' };
function dailyOf(date) { const h = hash('air' + date), H = SCN.daily.hubs, T = Object.keys(TWISTS); return { date, seed: h % 1e9 + 1, hub: H[h % H.length], tw: T[(h >>> 8) % T.length] }; }
function newDaily(date, name, color) { const D = dailyOf(date), s = newGame(name, D.hub, color, 'normal', 'daily', 2024); Object.assign(s, { seed: D.seed, date, tw: D.tw }); if (D.tw === 'noloan') { s.cash *= 2; s.pay = 'cash'; } if (D.tw === 'lean') { s.cash *= 0.5; s.perk = { fuel: 1, loyal: 1 }; } return s; }
const goals = s => { const L = LISTS[s.sc || 'founder'], small = sc(s).cash ? 0.3 : 1; return [...ALLGOALS.filter(g => !L || L.includes(g.id)).map(g => ({ ...g, pay: g.pay * small })), { id: 'dyn', pay: 0, ...sc(s).goal }]; };
const medalAt = (s, w) => { const y = w / YR, i = sc(s).medals.findIndex(m => y <= m); return i < 0 ? null : ['Gold', 'Silver', 'Bronze'][i]; };
// Between weekly steps, a day pays out a seventh of the current week
function day(s, flow) { s.cash += flow / 7; s.acc = (s.acc || 0) + flow / 7; }
const mul = n => () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = x => { let h = 2166136261; for (const c of String(x)) h = Math.imul(h ^ c.charCodeAt(), 16777619); return h >>> 0; };
// Pays out any goal or contract you have just met. Runs weekly, every day and after each thing you do
function claim(s, c, say) {
  for (const g of goals(s)) if (!s.goals[g.id] && !g.open) { const [a, b] = g.f(s, c); if (a >= b) { s.goals[g.id] = s.week; s.cash += g.pay; say(`Goal reached: ${g.t}.` + (g.pay ? ` Bonus $${g.pay < 1e6 ? Math.round(g.pay / 1e3) + 'k' : +(g.pay / 1e6).toFixed(1) + 'M'}.` : ''), g.id === 'dyn' ? 'win' : 'good'); } }
  if (s.deal && s.routes.length && !s.over) if (dealAt(s, c) >= s.deal.goal) { s.cash += s.deal.pay; s.dealn = (s.dealn || 0) + 1; say(`Contract done: ${s.deal.t}. You earn $${+(s.deal.pay / 1e6).toFixed(1)}M.`, 'good'); s.deal = null; s.dealw = s.week + 3; }
}
function check(s, c = compute(s)) { const out = []; if (!s.over) claim(s, c, (t, k) => { out.push({ t, k }); s.news.unshift({ w: s.week, t }); s.news.length = Math.min(s.news.length, 40); }); return out; }
function step(s, rnd = s.seed ? mul(s.seed + s.week * 7919) : Math.random) {
  const wr = s.seed ? mul(s.seed + s.week * 104729) : rnd, out = [], say = (t, k) => { out.push({ t, k }); s.news.unshift({ w: s.week, t }); s.news.length = Math.min(s.news.length, 40); };
  s.week++; s.fuel += (s.fuelT - s.fuel) * 0.1 + (wr() - 0.5) * 0.03; s.fuel = Math.max(0.6, Math.min(2, s.fuel)); s.fuelT += (1 - s.fuelT) * 0.015;
  // Boom and bust: a recession every 5 to 8 years lasting 12 to 20 months
  if (--s.cyc <= 0) { if (s.ecoT > 0.95) { s.ecoT = 0.79 + wr() * 0.09; s.cyc = 52 + Math.floor(wr() * 34); say('Recession: people are flying less and banks are lending less.', 'bad'); } else { s.ecoT = 1.03 + wr() * 0.06; s.cyc = 250 + Math.floor(wr() * 150); s.slump = 1; say('The economy is recovering.', 'good'); } }
  s.eco += (s.ecoT - s.eco) * 0.06; s.base += ((s.eco < 0.9 ? 0.032 : 0.05) - s.base) * 0.02 + (wr() - 0.5) * 0.0008;
  s.events = s.events.filter(e => --e.left > 0); for (const r of s.routes) r.age++;
  for (const m of MODELS) if (m.from === s.week && !m.core && allowed(s, m)) say(`Now on sale: the ${m.name}, ${m.seats} seats and ${m.range.toLocaleString('en-US')} km range.`, 'good');
  for (const m of MODELS) if (m.from === s.week && m.core && allowed(s, m)) { const b = MODELS.find(x => x.series === m.series && x.gen === m.gen - 1); if (b) say(`Now on sale: the ${m.name}, about ${Math.round(100 - 100 * m.eff / b.eff)}% cheaper to fly per seat than the ${b.name}.`, 'good'); };
  manage(s, say); let brk = 0, forced = 0;
  for (const p of [...s.planes]) { p.age++; const y = p.age / YR; if (p.out > 0) continue;
    if (p.age >= MAXAGE) { s.cash += planeValue(p); s.planes.splice(s.planes.indexOf(p), 1); forced++; continue; } if (!p.r) continue;
    p.wear += (1 + y * 0.03) / 80; if (p.wear >= 1) { p.wear = 0; p.out = 2; continue; }
    if (rnd() < 0.0011 * (1 + (y / 6) ** 2) * MX[s.mx].brk * (1 - 0.3 * perk(s, 'mech')) * (0.5 + p.wear)) { const c = M[p.m].price * 0.012 * (1 + y / 10); s.cash -= c; p.earn = (p.earn || 0) - c; p.out = 2; p.brk = (p.brk || 0) + 1; brk++; s.rep -= Math.max(0.25, 5 / Math.max(4, s.planes.length)); if (s.planes.length < 15) { const r = s.routes.find(r => r.id === p.r); say(`Breakdown on ${r.a}–${r.b}: a ${y < 1 ? 'new' : Math.floor(y) + '-year-old'} ${M[p.m].name} is out for 2 weeks. Repairs $${(c / 1e6).toFixed(1)}M.`, 'bad'); } } }
  if (forced) say(`${forced} plane${forced > 1 ? 's' : ''} hit the 25-year limit and had to retire.`, 'bad');
  if (elapsed(s) > 10 && s.routes.length && wr() < 0.045) { const mine = [...cities(s)], c = mine[Math.floor(wr() * mine.length)], q = wr();
    if (q < 0.35) { s.events.push({ city: c, mult: 1.45, left: 14, label: 'Tourism boom' }); say(`Tourism boom in ${C[c].name} (${c}): demand up 45% for 14 weeks.`, 'good'); }
    else if (s.sc === 'islands' && q < 0.7) { const L = mine.filter(isl), x = L[Math.floor(wr() * L.length)] || c; s.events.push({ city: x, mult: 0.12, left: 5, label: 'Hurricane' }); s.cash -= 4e5; say(`Hurricane hits ${C[x].name} (${x}): almost no traffic for 5 weeks.`, 'bad'); }
    else if (q < 0.65) { s.events.push({ city: c, mult: 0.35, left: 4, label: 'Strike' }); say(`Ground crew strike in ${C[c].name} (${c}): demand down 65% for 4 weeks.`, 'bad'); }
    else { const up = wr() < 0.62; s.fuelT = up ? 1.4 + wr() * 0.4 : 0.72; say(up ? 'Oil supply shock: fuel prices are climbing.' : 'Oil glut: fuel prices are falling.', up ? 'bad' : 'good'); } }
  // Rivals fly the week, and each rethinks its network every 4 weeks
  const idx = fullIndex(s); let top = null;
  for (const rv of [...s.rivals]) { let p = -3e4 - 7e3 * rv.routes.length - 1500 * rivPlanes(rv) ** 1.5 - rv.debt * (s.base + 0.03) / YR, px = 0;
    for (const r of rv.routes) { r.age++; r.old++; const z = rivalProfit(s, rv, r, (idx[pk(r.a, r.b)] || []).filter(x => x.who !== rv.id)); p += z.p; px += 2.3 * z.got; }
    rv.cash += p; const spare = rv.cash - 5e7 - 0.18 * rivFleet(rv); if (spare > 0) rv.cash -= spare * 0.04; rv.profit = p; rv.wk = (rv.wk || 0) + 1; rv.pax = px; if ((s.week + rv.t) % 4 === 0) { rivalThink(s, rv, idx, say, rnd); if (!top) { const R = compute(s).R; top = [...s.routes].sort((a, b) => R[b.id].profit - R[a.id].profit); } rivalHunt(s, rv, idx, top, say, rnd); }
    if (elapsed(s) > 100 && rv.debt > 1.15 * rivFleet(rv) + 1e7) { s.rivals.splice(s.rivals.indexOf(rv), 1); s.entry.push(s.week + 40 + Math.floor(rnd() * 60)); say(`${rv.name} has gone bankrupt. Its markets are open.`, 'good'); } }
  if (s.entry.length && s.entry[0] <= s.week) { s.entry.shift(); let P = (sc(s).pool || POOL).filter(p => !s.rivals.some(r => r.name === p[0])); if (!sc(s).pool) { const g = gaps(s, s.rivals.map(r => r.hub)), Q = P.filter(p => g.includes(ZONE(p[1]))); if (Q.length) P = Q; } const p = P[Math.floor(rnd() * P.length)]; const avg = s.rivals.reduce((t, r) => t + rivWorth(r), 0) / Math.max(1, s.rivals.length); mkRival(s, p, Math.max(sc(s).rcash ? 4e7 : 1.5e8, 0.45 * avg)); say(`New airline: ${p[0]} launches from ${C[p[1]].name} with deep pockets.`, 'bad'); }
  if (s.auto) { const x = rivalIndex(s), t = clone(s); for (const q of s.routes) if ((q.id + s.week) % 8 === 0 || (q.age < 20 && (q.id + s.week) % 3 === 0)) { const u = t.routes.find(z => z.id === q.id); u.fare = q.fare = climb(f => { u.fare = f; return compute(t, x).op; }, q.fare, 1); } }
  const c = compute(s, rivalIndex(s)); s.cash += c.flow - (s.acc || 0); s.acc = 0; for (const p of s.planes) { p.earn = (p.earn || 0) + (c.P[p.id] ? c.P[p.id].profit : 0); if (p.out > 0) p.out--; }
  for (const l of s.loans) l.left -= Math.min(l.left, l.pay - l.left * l.rate / YR); s.loans = s.loans.filter(l => l.left > 1);
  const n = s.planes.length, avg = n ? s.planes.reduce((t, p) => t + p.age, 0) / n / YR : 0, tgt = SVC[s.svc].rep - 1.6 * Math.max(0, avg - 5) - (s.mx ? 0 : 3); s.rep += (tgt - s.rep) * 0.025; s.rep = Math.max(5, Math.min(95, s.rep));
  s.pax += c.pax; s.conn += c.connPax; if (elapsed(s) > 52 && rank(s, c) === 1) s.top++; else s.top = Math.max(0, s.top - 3);
  if (s.week % 4 === 0) { s.hist.push([Math.round(c.flow), Math.round(netWorth(s))]); if (s.hist.length > 520) s.hist.shift(); }
  s.inrow = c.flow > 0 && (s.sc !== 'islands' || [...cities(s)].filter(isl).length > 15) ? (s.inrow || 0) + 1 : 0;
  claim(s, c, say);
  if (s.routes.length && !s.over) { const e = elapsed(s);
    if (s.deal) { if (s.week >= s.deal.by || s.deal.k === 'win' && !s.routes.some(r => r.id === s.deal.rid)) { say(`Contract expired: ${s.deal.t}.`, 'bad'); s.deal = null; s.dealw = s.week + 3; } }
    else if (s.week >= (s.dealw || 0) && e >= 2) { newDeal(s, c, rnd); say(`New contract: ${s.deal.t} for $${+(s.deal.pay / 1e6).toFixed(1)}M.`, 'deal'); }
    if (!s.board && (e === 13 || e > 0 && e % 52 === 0) && !(sc(s).days && e >= sc(s).days)) { callBoard(s, rnd); say('The board is meeting.', 'board'); } }
  if (sc(s).days && !s.done && elapsed(s) >= sc(s).days) { s.done = Math.round(netWorth(s)); say('Three years are up.', 'daily'); }
  if (!sc(s).days && !s.goals.dyn && !s.late && elapsed(s) >= sc(s).medals[2] * YR) { s.late = 1; say('Time is up for a medal.', 'time'); }
  const floor = -(4e6 + 0.04 * fleetValue(s)); if (s.cash < 0 && !s.warn) { s.warn = 1; say('You are overdrawn. Sell a plane, cut a route or borrow before the bank steps in.', 'bad'); } if (s.cash > 0) s.warn = 0;
  if (s.cash < floor) { let sold = 0; // the bank sells your worst earners at a discount before it gives up on you
    const val = p => p.r ? c.R[p.r].profit / c.R[p.r].n : -1e9 + p.age;
    for (const p of s.planes.filter(p => !p.lease).sort((a, b) => val(a) - val(b))) { if (s.cash > 0.03 * fleetValue(s) + 2e6) break; s.cash += planeValue(p) * 0.85; s.planes.splice(s.planes.indexOf(p), 1); sold++; }
    if (sold) { s.rep = Math.max(10, s.rep - 4); say(`The bank seized and sold ${sold} of your weakest planes to cover your overdraft.`, 'bad'); } }
  if (s.cash < floor || (s.cash < 0 && !s.planes.length)) { s.over = true; say('The bank has grounded your airline.', 'bad'); }
  return { c, out, brk };
}
root.Sim = { YR, CITIES, C, CONT, MODELS, M, Y0, legOf, SCN, sc, map, pairOk, elapsed, goals, medalAt, DIFF, MX, SVC, STY, POOL, onSale, latest, offer, market, costOf, tradeQuote, trade, tradeGain, service, serviceFee, rentOf, dist, refFare, demand, compute, rivalIndex, cities, openFee, planeValue, fleetValue, netWorth, debt, credit, creditLimit, leased, leaseCap, borrow, repay, upfront, weekly, rent, canGet, newNeeded, dropPlane, dropFee, replacePlane, routeOf, newGame, upgrade, quick, addRoute, addPlane, proposal, bestFareNew, bestFare, withPlane, rivFleet, rivPlanes, rivWorth, buyout, takeover, world, rank, day, GATES, hubsOf, isHub, routesAt, fullGate, hubMax, hubCost, hubWeek, hubWhy, openHub, fcHub, PERKS, perk, investors, callBoard, backIdea, fcIdea, dealAt, MGRAT, MGRFEE, TWISTS, dailyOf, newDaily, moveGain, addGain, baseFlow, fcAdd, worthOf, fcRoute, fcPlane, fcMove, fcTrade, fcMv, fcTr, landOf, landName, LANDS, ruled, rights, mayFly, rightsOk, landPrice, landDeal, whyFlow, fixes, applyFixes, refusal, check, landWhy, buyLand, fcLand, rivalPrice, madeHubs, step };
})(typeof window === 'undefined' ? globalThis : window);
