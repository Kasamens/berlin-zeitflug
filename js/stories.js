// Themed flights and the people of Berlin. Edit text here; the code is in more.js.
// A flight: five stops, each [place id, year index, what to notice]. Year index: 0 1910, 1 1928, 2 1945, 3 1978, 4 Nov 1989, 5 today.
export const FLIGHTS = [
  { id: 'wall', name: 'The Wall', col: '#c91f26', what: 'How a border cut the city, and how it opened.', end: 'You followed the Wall from a locked church to a painted gallery.',
    stops: [
      ['bernauer', 3, 'Here the border ran along the front of the houses. The homes were in the East, and the pavement outside was in the West.'],
      ['checkpoint', 3, 'Foreigners and Allied soldiers could cross here. Most East Berliners could not leave at all.'],
      ['gate', 4, 'Look at the people on the Wall. Only days before, anyone who came this close from the East risked being shot.'],
      ['oberbaum', 4, 'This bridge joins two neighbourhoods that were in two different countries. The river below belonged to the East.'],
      ['esg', 5, 'What once kept people in is now covered in paintings.']] },
  { id: 'jewish', name: 'Jewish Berlin', col: '#fffdf6', quiet: true, what: 'Life before, the crime, and remembrance and life today.', end: 'Thank you for taking the time. Jewish life is part of Berlin’s past and of its present.',
    stops: [
      ['synagoge', 0, 'Start with life, not with death. In 1910 Jewish Berliners are doctors, shopkeepers, artists, workers and scientists.'],
      ['wannseehaus', 2, 'A quiet villa by a lake. Here officials talked about murder as if it were ordinary office work.'],
      ['memorial', 5, 'There is no fixed path here. Everyone walks in alone and finds a way through.'],
      ['jmb', 5, 'The museum tells the whole story, with festivals, families and ideas, and not only the end of it.'],
      ['synagoge', 5, 'You are back where you began. The golden dome can be seen from far away again.']] },
  { id: 'night', name: 'Music and nightlife', col: '#e0559a', what: 'Why people have come to Berlin to stay up late for a hundred years.', end: 'From the Romanisches Café to techno: Berlin still doesn’t go to bed early.',
    stops: [
      ['kwg', 1, 'This is where the night begins in 1928. Look for the lights around the church.'],
      ['potsdamer', 1, 'One of the busiest squares in Europe. People change trains here, or go dancing.'],
      ['kotti', 3, 'Low rents near the Wall leave room for bands, bars and new ideas.'],
      ['mauerpark', 5, 'On Sundays anybody can be the star here. The audience claps for everyone.'],
      ['berghain', 5, 'An old power station became one of the best-known techno clubs in the world.']] },
  { id: 'build', name: 'How Berlin builds', col: '#1f6fb5', what: 'Five buildings, and what each one wanted to say.', end: 'Power, light, pride, height and glass: every building was also a message.',
    stops: [
      ['dom', 0, 'The message: the Kaiser is great. Everything here is large, heavy and decorated.'],
      ['hufeisen', 1, 'The message: workers deserve light and air. There is no decoration, only colour and good plans.'],
      ['kma', 3, 'The message: our state is strong. Homes for workers are made to look like palaces.'],
      ['tower', 3, 'The message: look how modern we are. You could see it from West Berlin too.'],
      ['reichstag', 5, 'The message: nothing to hide. Glass lets everyone look in.']] },
];

// Real people, each with a year and a place. No invented quotes: everything is told from outside, and src is where to check it.
export const FOLK = [
  { id: 'kollwitz', name: 'Käthe Kollwitz', what: 'Artist', era: 0, ll: [52.5362, 13.4176], coat: '#3d4348', hair: '#8b8780',
    t: 'She lives here in Prenzlauer Berg with her husband Karl, a doctor who often treats people without payment. She draws and prints the poor of the city: tired mothers, hungry children, workers. She stays in this street from 1891 to 1943. Today the square nearby carries her name.', src: ['Pankow district office', 'https://www.berlin.de/ba-pankow/politik-und-verwaltung/aemter/strassen-und-gruenflaechenamt/gruenflaechen/ausstellung/artikel.1513005.php'] },
  { id: 'beese', name: 'Melli Beese', what: 'Pilot', era: 0, ll: [52.4335, 13.5140], coat: '#7a5a34', hair: '#4a3020', hat: '#7a5a34',
    t: 'In November 1910 a young sculptor comes to Johannisthal airfield and wants to learn to fly. Few of the men want to teach her, and some of them even tamper with her plane. On 13 September 1911, her 25th birthday, she becomes the first woman in Germany with a pilot’s licence.', src: ['Wikipedia: Amelie Beese', 'https://en.wikipedia.org/wiki/Amelie_Beese'] },
  { id: 'kaestner', name: 'Erich Kästner', what: 'Writer', era: 1, ll: [52.4995, 13.3538], coat: '#5a6472', hair: '#2a211b',
    t: 'He came from Leipzig in 1927. Here in the west of the city he sets a story about children who chase a thief from Zoo station to Nollendorfplatz: “Emil and the Detectives”. In May 1933 he stood in the crowd when the Nazis burned his books.', src: ['Goethe-Institut: Kästner’s Berlin', 'https://www.goethe.de/ins/cz/de/m/kul/the/eka/25934900.html'] },
  { id: 'waldoff', name: 'Claire Waldoff', what: 'Singer', era: 1, ll: [52.5202, 13.3885], coat: '#26262b', hair: '#a8431f', tie: '#c91f26',
    t: 'She sings in Berlin dialect, wears a shirt and tie, and smokes and swears on stage. In the 1920s she fills the city’s biggest variety theatres, the Scala and the Wintergarten. She shares her life with the woman she loves, Olly von Roeder. In 1936 Goebbels banned her from the Scala.', src: ['German Historical Museum: Claire Waldoff', 'https://www.dhm.de/lemo/biografie/claire-waldoff'] },
  { id: 'khaldei', name: 'Yevgeny Khaldei', what: 'War photographer', era: 2, quiet: true, ll: [52.5204, 13.3718], coat: '#5d5f3c', hair: '#2a211b', hat: '#5d5f3c',
    t: 'On 2 May 1945 he takes the most famous picture of the end of the war: Soviet soldiers with a red flag on the Reichstag. It is staged. He brought the flag with him, asked soldiers to pose, and later added smoke and removed a second watch from one man’s arm. The Nazis had murdered his father and three of his sisters.', src: ['Radio Free Europe on the photo', 'https://www.rferl.org/a/1120676.html'] },
  { id: 'andreas', name: 'Ruth Andreas-Friedrich', what: 'Journalist who helped people hide', era: 2, quiet: true, ll: [52.4585, 13.3330], coat: '#4b4f57', hair: '#6b4a2c',
    t: 'During the Nazi years she and her friends in Steglitz found hiding places, food and false papers for Jews. The group was later called “Uncle Emil”. She secretly kept a diary, which was published after the war. Israel’s memorial Yad Vashem named her Righteous Among the Nations.', src: ['Silent Heroes Memorial Center', 'https://www.gedenkstaette-stille-helden.de/en/silent-heroes/biographies/biographie/detail-544'] },
  { id: 'jaehn', name: 'Sigmund Jähn', what: 'The first German in space', era: 3, ll: [52.4860, 13.4765], coat: '#e9e6dc', hair: '#5b4630', hat: '#e9e6dc',
    t: 'On 26 August 1978 this East German pilot flies to the Soviet space station Salyut 6. He goes round the Earth 124 times in almost eight days. He even takes the Sandman along, the puppet from children’s television. A bust of him stands at the observatory here in Treptow.', src: ['European Space Agency', 'https://www.esa.int/About_Us/ESA_history/Sigmund_Jaehn_the_first_German_in_space'] },
  { id: 'jaeger', name: 'Harald Jäger', what: 'Border officer', era: 4, ll: [52.5547, 13.3992], coat: '#59604f', hair: '#4a3a2a', hat: '#59604f',
    t: 'He is an officer of the Stasi, the secret police, on duty at Bornholmer Straße. On the evening of 9 November 1989 thousands of people want to cross. He rings his superiors again and again and gets no clear answer. Then he opens the gate without orders. It is the first crossing inside the city to open completely.', src: ['Wikipedia: Harald Jäger', 'https://en.wikipedia.org/wiki/Harald_J%C3%A4ger'] },
  { id: 'rostropovich', name: 'Mstislav Rostropovich', what: 'Cellist', era: 4, ll: [52.5092, 13.3880], coat: '#2b2b33', hair: '#c9c4b8', cello: true,
    t: 'On 11 November 1989 he flies in from Paris and plays Bach in front of the Wall, near Checkpoint Charlie. He left the Soviet Union in 1974 and lost his citizenship in 1978. He also plays one slow piece for the people who died at the Wall. The cello you hear in this year is Bach too.', src: ['Christian Science Monitor, 14 November 1989', 'https://www.csmonitor.com/1989/1114/ocro.html'] },
  { id: 'friedlaender', name: 'Margot Friedländer', what: 'Survivor and witness', era: 5, quiet: true, ll: [52.4995, 13.4243], coat: '#8c2f39', hair: '#e6e2da',
    t: 'She was born in Berlin in 1921. In 1943 the Gestapo arrested her brother, and her mother went with him. Both were murdered. Margot hid in the city until 1944, was caught, and survived the Theresienstadt camp. At 88 she came back from New York to live here, and told her story in schools until she died in May 2025, aged 103. Her message was: “Be human.”', src: ['Berlin.de', 'https://www.berlin.de/en/news/9646198-5559700-holocaust-survivor-margot-friedlaender-d.en.html'] },
];

// The ring tour: one lap clockwise in the window seat, with nine stops. s: number of the station in RING (districts.js).
export const RINGTOUR = [
  { s: 0, t: 'You sit on the city side of the train. While the Wall stood, this was the last ring stop in the West. One stop north of here is Bornholmer Straße, where the first crossing opened completely on 9 November 1989.' },
  { s: 3, t: 'The park on the city side was a gasworks until 1981. The GDR blew up the old gasometers in 1984, although people protested, and built homes and a park. A bronze head of the communist Ernst Thälmann, 14 metres high, has stood there since 1986.' },
  { s: 7, t: 'Look for the dark tower with a roof like an old army helmet. It was finished in 1912 and held water for steam engines. It worked until the 1980s, and nobody has used it since.' },
  { s: 8, t: 'You have just crossed the Spree. In the river stand three giant figures full of holes, the Molecule Man of 1999. They are 30 metres tall and mark the point where Friedrichshain, Kreuzberg and Treptow meet. The next part of the ring was cut by the Wall for 36 years.' },
  { s: 12, t: 'You have passed a field larger than Monaco. It was a parade ground, then an airport, and now people fly kites on the runway. In 1948 and 1949 planes landed there every few minutes to feed West Berlin.' },
  { s: 16, t: 'The motorway now runs beside the train. It was planned in the 1950s, when people thought that everyone would drive. Under some of these stations lie U-Bahn lines that rich towns built before they had to join Berlin.' },
  { s: 19, t: 'This is the top of the Ku’damm. From 1904 to 1933 people got off here for the Lunapark, with its water slides, dance halls and boxing matches. The lake is still there. The park is gone.' },
  { s: 21, t: 'The silver giant is the ICC, a congress centre from 1979 that looks like a spaceship. It has been closed since 2014. Behind it stands the radio tower of 1926, which has a restaurant about 50 metres up.' },
  { s: 25, t: 'Berlin’s largest port has been here since 1923. Ships brought grain, coal and building materials. One of the old grain stores now holds the newspaper collection of the State Library.' },
];
