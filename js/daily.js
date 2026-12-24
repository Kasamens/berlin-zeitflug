// One mystery a day. The date chooses it, so everybody gets the same one. No server: the calendar is the only clock.
// p: place id. e: the year it must be (leave out for any year). q: the mystery. h: two hints, each costs a star.
import { S } from './state.js';
import { ERAS } from './data.js';
export const MYSTERIES = [
  { p: 'teufelsberg', q: 'I am a mountain, but I am younger than your grandparents. Once I was thousands of houses.', h: ['Lorries carried me here after the war.', 'White domes stand on my top, in the Grunewald forest.'] },
  { p: 'gate', q: 'Napoleon stole my four horses. Eight years later they came home.', h: ['I have twelve columns and five passages.', 'I stand at the western end of Unter den Linden.'] },
  { p: 'mueggelturm', q: 'I burned down in 1958. People gave money and free time to build me again.', h: ['You climb 126 steps to see the largest lake in Berlin.', 'Look in the far south-east, in the hills by the Müggelsee.'] },
  { p: 'hbf', q: 'Trains run above your head and far below your feet, and I am all glass.', h: ['I opened for the World Cup in 2006.', 'I stand by the Spree, north of the Reichstag.'] },
  { p: 'tower', q: 'When the sun shines on me, a cross appears. The people who built me were not happy about that.', h: ['I am the tallest structure in Germany.', 'I stand by Alexanderplatz.'] },
  { p: 'hufeisen', q: 'I am a lucky charm made of 1920s flats. Workers got a bath, a balcony and a garden.', h: ['The architect Bruno Taut loved bright colours.', 'I am in Britz, in the south of Neukölln.'] },
  { p: 'potsdamer', e: ['45'], q: 'Three armies meet at my ruins, and you can buy almost anything here, if nobody is looking.', h: ['It is just after the war, and I am a black market.', 'Berlin’s first traffic lights stood on this square.'] },
  { p: 'kwg', q: 'My tower is broken, and people fought to keep it that way.', h: ['Berliners call me the “hollow tooth”.', 'I stand at the end of the Ku’damm, near the zoo.'] },
  { p: 'glienicke', q: 'I am painted in two different greens, because two countries looked after me.', h: ['Spies walked across me early in the morning.', 'I cross the Havel on the way to Potsdam.'] },
  { p: 'tempelhof', q: 'You can cycle on my runway, but you cannot take off.', h: ['In 1948 planes full of food and coal landed here.', 'I am a huge field south of Kreuzberg.'] },
  { p: 'synagoge', q: 'My golden dome looks as if it came from southern Spain.', h: ['I opened in 1866, for more than 3,000 people.', 'I stand on Oranienburger Straße in Mitte.'] },
  { p: 'zitadelle', q: 'An emperor kept his gold in my round tower. Now a giant head of Lenin lies in my hall.', h: ['I am a fortress with water all around.', 'Look in Spandau, where the Spree meets the Havel.'] },
  { p: 'olympia', q: 'In 1936 a runner from America won four gold medals here and spoiled the Nazis’ show.', h: ['The football team Hertha BSC plays here.', 'Fly west, almost to the Grunewald forest.'] },
  { p: 'checkpoint', q: 'I am named after a letter of the alphabet, and tanks once stared at each other here.', h: ['After Alpha and Bravo comes…', 'You find me on Friedrichstraße.'] },
  { p: 'berghain', q: 'I once made heat for homes. Now I make people sweat, and I keep a strict door.', h: ['My name comes from the ends of two district names.', 'Look near the Ostbahnhof, in Friedrichshain.'] },
  { p: 'charlottenburg', q: 'A lady on my roof turns with the wind. A queen who loved music and thinking gave me her name.', h: ['I am the largest palace in Berlin.', 'My garden runs down to the Spree in the west.'] },
  { p: 'schloss', e: ['28'], q: 'The Kaiser has moved out. Now anybody can buy a ticket and look at his rooms.', h: ['It is the 1920s, and I am a museum.', 'I stand on the island in the Spree, near the cathedral.'] },
  { p: 'gaerten', q: 'You can walk from China to Bali to Japan here in a few minutes.', h: ['A cable car floats above me.', 'Look in Marzahn, in the far east.'] },
  { p: 'oberbaum', q: 'I look like a castle from the Middle Ages, but yellow trains run over me.', h: ['I join Kreuzberg and Friedrichshain.', 'I am a bridge with two towers across the Spree.'] },
  { p: 'tegel', q: 'I have six sides, and nobody checks in any more.', h: ['Berliners called me TXL.', 'My last plane flew to Paris in 2020. Look in the north-west.'] },
  { p: 'kma', q: 'Workers got palaces here, with tiles and lifts. In 1953 they went on strike all the same.', h: ['Until 1961 I carried Stalin’s name.', 'Look for two towers with domes, east of Alexanderplatz.'] },
  { p: 'museum', q: 'A queen from Egypt lives here. She is about 3,300 years old and has never paid rent.', h: ['Five museums stand together, with water around them.', 'Look on the northern half of the island in the Spree.'] },
  { p: 'botanik', q: 'My skeleton is on the outside, and it is always summer inside me.', h: ['About 20,000 kinds of plants live here.', 'My great glasshouse stands between Dahlem and Steglitz.'] },
  { p: 'jmb', q: 'From above I look like a flash of lightning. Some of my rooms are empty on purpose.', h: ['The architect Daniel Libeskind designed me.', 'I am a museum in Kreuzberg about Jewish life.'] },
  { p: 'esg', q: 'I was built to be plain white. In 1990 artists from 21 countries changed my mind.', h: ['I am more than a kilometre of painted concrete.', 'I stand on the Spree near the Ostbahnhof.'] },
  { p: 'koepenick', q: 'Next door, a shoemaker in a borrowed role arrested the mayor and took the money.', h: ['I am a palace on an island.', 'Look in the south-east, where the Dahme meets the Spree.'] },
  { p: 'gendarmen', q: 'I have a French tower and a German tower, and music plays between them.', h: ['Soldiers on horses gave me my name.', 'Look in Mitte, between Friedrichstraße and the Spree.'] },
  { p: 'reichstag', q: 'In 1995 two artists wrapped me up like a present.', h: ['My glass dome is open to everyone.', 'Laws for all of Germany are made here.'] },
  { p: 'mauerpark', q: 'Guards once watched my strip of sand. Today strangers sing in front of hundreds of people.', h: ['Come on a Sunday for the flea market and karaoke.', 'My name has the word “Wall” in it. I lie by Prenzlauer Berg.'] },
  { p: 'column', q: 'I have moved house and grown taller. A golden lady stands on my head.', h: ['Berliners call her “Goldelse”.', 'I stand on a big roundabout in the Tiergarten.'] },
  { p: 'kotti', q: 'I was the end of the West, then suddenly the middle of the city. Trains rattle above my grocers.', h: ['Many families from Turkey made a home here.', 'My real name is Kottbusser Tor.'] },
  { p: 'dom', q: 'I am called a cathedral, but no bishop ever had his seat here. Kings sleep in my cellar.', h: ['Climb 270 steps to walk around my dome.', 'I stand between the Museum Island and the palace.'] },
  { p: 'tower', e: ['10', '28', '45'], q: 'Find the place where Germany’s tallest tower stands, before anyone had thought of it.', h: ['The square is named after a Russian Tsar.', 'Fly to Alexanderplatz in 1910, 1928 or 1945.'] },
  { p: 'tegel', e: ['10', '28', '45'], q: 'Before planes there were rockets and airships. Find me while I am still sand.', h: ['Wernher von Braun learned here as a young man.', 'Go to the airfield in the north-west, in 1910, 1928 or 1945.'] },
  { p: 'olympia', e: ['10'], q: 'I am a racecourse for horses, waiting for Olympic Games that will never come.', h: ['The Games of 1916 were cancelled because of the war.', 'Go to the stadium in the west, in 1910.'] },
  { p: 'glienicke', e: ['78'], q: 'They call me the Bridge of Unity, and for years nobody has been allowed to cross me.', h: ['A white line in my middle is a border.', 'Look on the way to Potsdam, in 1978.'] },
  { p: 'berghain', e: ['78'], q: 'I heat the “workers’ palaces” down the road. Nobody would queue all night for me yet.', h: ['I am a power station in East Berlin.', 'Today I am a famous club. Find me in 1978.'] },
  { p: 'teufelsberg', e: ['10', '28'], q: 'Find the mountain before it was a mountain. Bring a picnic.', h: ['There are only pine trees here, and the ground is flat.', 'Go to the Teufelsberg in 1910 or 1928.'] },
  { p: 'gate', e: ['78'], q: 'Every visitor knows me, but this year nobody can walk through me, from either side.', h: ['I stand alone in the closed border zone.', 'Find Berlin’s most famous gate in 1978.'] },
  { p: 'hbf', e: ['78', '89'], q: 'One day I will be a giant of glass. Now I am one small stop with a lot of empty land.', h: ['My name is Lehrter Stadtbahnhof.', 'Go to today’s central station, in 1978 or 1989.'] },
];

const two = n => String(n).padStart(2, '0'), keyOf = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, back = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - n);
export const Daily = {
  now: () => new Date(), // the tests change this
  get key() { return keyOf(this.now()); },
  get m() { const d = this.now(); return MYSTERIES[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % MYSTERIES.length]; },
  get s() { const s = S.d.day; if (s.on !== this.key) { s.on = this.key; s.hints = 0; } return s; },
  get stars() { return this.s.done[this.key] || 0; },
  hint() { const s = this.s; if (s.hints < 2) { s.hints++; S.save(); } },
  // days in a row up to today. A streak is still alive if only today is missing
  get streak() { const d = this.now(), done = this.s.done; let n = done[keyOf(d)] ? 0 : 1, c = 0; while (done[keyOf(back(d, n))]) { n++; c++; } return c; },
  hit(place, era) { const m = this.m; return !this.stars && m.p === place && (!m.e || m.e.includes(ERAS[era].k)); },
  solve() { const s = this.s; s.done[this.key] = 3 - s.hints; s.best = Math.max(s.best, this.streak); S.save(); return 3 - s.hints; },
  hours() { const d = this.now(); return Math.max(1, Math.ceil((back(d, -1) - d) / 36e5)); },
  week(n = 14) { const d = this.now(); return Array.from({ length: n }, (_, i) => { const x = back(d, n - 1 - i); return { day: x.getDate(), stars: this.s.done[keyOf(x)] || 0, today: i === n - 1 }; }); },
};
