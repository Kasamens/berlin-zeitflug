import { FOLK } from './stories.js';
import { tr } from './i18n.js';
const MORE = [['Yevgeny Khaldei’s family', 'https://en.wikipedia.org/wiki/Yevgeny_Khaldei'], ['Ruth Andreas-Friedrich, Righteous Among the Nations', 'https://collections.yadvashem.org/en/righteous/4065948'], ['Claire Waldoff and Olly von Roeder', 'https://en.wikipedia.org/wiki/Claire_Waldoff'], ['Sigmund Jähn and the Sandman', 'https://de.wikipedia.org/wiki/Sigmund_J%C3%A4hn'], ['Margot Friedländer’s family', 'https://en.wikipedia.org/wiki/Margot_Friedl%C3%A4nder'], ['Rostropovich and his citizenship', 'https://www.dailymaverick.co.za/article/2019-11-09-on-tearing-down-this-wall-and-playing-bach/'], ['Erich Kästner at the book burning', 'https://www.deutschland.de/en/topic/culture/erich-kaestner-author-portrait']];
import { CLIPS } from './ambience.js';
// The Sources page: where the facts in the texts were checked, December 2026.
// [topic, [[what it backs up, address], ...]]
export const CHECKED = 'December 2026';
export const SOURCES = [
  ['The city in numbers', [
    ['Population: 3.7 million at the end of 2025', 'https://www.statistik-berlin-brandenburg.de/presse/2026/73-bevoelkerungsfortschreibung-2025-berlin'],
    ['How 20 districts became 23, then 12', 'https://www.berlin.de/politische-bildung/politikportal/politik-in-berlin/hauptverwaltung-und-bezirksverwaltung/entstehung-und-entwicklung-der-bezirke/'],
    ['The Ringbahn', 'https://en.wikipedia.org/wiki/Berlin_Ringbahn'],
  ]],
  ['The Wall and the divided city', [
    ['Length of the Wall', 'https://www.berlin.de/sehenswuerdigkeiten/3561866-3558930-berliner-mauer.html'],
    ['People who died at the Wall', 'https://www.deutschland.de/de/mauerfall'],
    ['Tanks at Checkpoint Charlie, 1961', 'https://www.stiftung-berliner-mauer.de/en/node/223'],
    ['Oberbaum Bridge as a crossing', 'https://berlin.de/mauer/en/sites/former-checkpoints/oberbaumbruecke'],
    ['Agents exchanged on Glienicke Bridge', 'https://www.chronik-der-mauer.de/grenze/184496/the-glienicke-bridge'],
    ['Demonstration on Alexanderplatz, 4 November 1989', 'https://www.bundesregierung.de/breg-de/schwerpunkte/deutsche-einheit/demo-alexanderplatz-337004'],
    ['The spy tunnel in Rudow and Altglienicke', 'https://www.cia.gov/stories/story/berlin-tunnel-americas-ear-behind-the-iron-curtain'],
    ['The boy from Eiskeller', 'https://www.berliner-zeitung.de/article/113442'],
    ['West Staaken and Gatow', 'https://www.tagesspiegel.de/berlin/eben-west-berlin-jetzt-sowjetzone-5458207.html'],
    ['East Side Gallery', 'https://www.stiftung-berliner-mauer.de/en/node/112'],
  ]],
  ['Nazi rule, war and remembrance', [
    ['Platform 17, Grunewald station', 'https://www.berlin.de/sehenswuerdigkeiten/4193712-3558930-mahnmal-gleis-17.html'],
    ['House of the Wannsee Conference', 'https://www.ghwk.de/en/conference/protocol-and-documents'],
    ['The Soviet camp in Hohenschönhausen', 'https://www.stiftung-hsh.de/en/themen/geschichte-des-ortes/special-camp'],
    ['The Köpenick Week of Blood', 'https://www.berlin.de/museum-treptow-koepenick/gedenkstaette/artikel.943622.php'],
    ['Forced labour in Schöneweide', 'https://www.bpb.de/themen/holocaust/erinnerungsorte/503004/dokumentationszentrum-ns-zwangsarbeit-berlin-schoeneweide/'],
    ['Soviet memorial in Treptow', 'https://www.berlin.de/sen/uvk/natur-und-gruen/stadtgruen/friedhoefe-und-begraebnisstaetten/sowjetische-ehrenmale/treptower-park/'],
    ['The protest there in January 1990', 'https://www.bundesregierung.de/breg-de/schwerpunkte/deutsche-einheit/kraftprobe-am-verhandlungstisch-und-auf-der-strasse-388808'],
    ['Magnus Hirschfeld’s institute', 'https://germanhistorydocs.org/en/nazi-germany-1933-1945/institute-for-sexual-research-un-german-and-unnatural-literature-is-sorted-out-may-6-10-1933'],
    ['Stolpersteine in Berlin', 'https://parlament-berlin.de/das-haus/ausstellungen-im-parlament/2018-2019/stolpersteine'],
  ]],
  ['Landmarks', [
    ['Traffic lights on Potsdamer Platz, 1924', 'https://www.berlin.de/sen/uvk/presse/pressemitteilungen/2024/pressemitteilung.1512202.php'],
    ['Victory Column', 'https://www.visitberlin.de/en/siegessaule'],
    ['Olympic Stadium', 'https://www.berlin.de/ba-charlottenburg-wilmersdorf/ueber-den-bezirk/bauwerke/sportanlagen/stadien-und-sportplaetze/artikel.154614.php'],
    ['Hertha’s match after the Wall opened', 'https://www.herthabsc.com/en/news/2019/10/1187-commemorative-jersey-to-celebrate-the-fall-of-the-berlin-wall'],
    ['Pergamon Museum, opening in 2027', 'https://www.smb.museum/nachrichten/detail/das-pergamonmuseum-kehrt-zurueck-eroeffnung-am-4-juni-2027/'],
    ['Berlin Cathedral', 'https://www.berlin.de/sehenswuerdigkeiten/3559744-3558930-berliner-dom.html'],
    ['New Synagogue', 'https://www.bpb.de/themen/zeit-kulturgeschichte/geteilte-geschichte/340136/neue-synagoge-berlin-an-der-oranienburger-strasse'],
    ['TV Tower', 'https://www.berlin.de/sehenswuerdigkeiten/3560707-3558930-fernsehturm.html'],
    ['Bernstein on Gendarmenmarkt, 1989', 'https://www.bundesregierung.de/breg-de/schwerpunkte/deutsche-einheit/freiheit-schoener-goetterfunken-450796'],
    ['Karl-Marx-Allee', 'https://www.visitberlin.de/en/stalinallee'],
    ['The roof of the central station', 'https://www.berlin.de/aktuell/ausgaben/2006/dezember/ereignisse/artikel.223559.php'],
    ['Tempelhof Field', 'https://en.wikipedia.org/wiki/Tempelhofer_Feld'],
    ['Teufelsberg', 'https://www.berlin.de/ba-charlottenburg-wilmersdorf/bezirk/lexikon/teufelsberg.html'],
    ['How Berlin bought its forests', 'https://en.wikipedia.org/wiki/Permanent_Forest_Contract'],
    ['Botanical Garden, the great glasshouse', 'https://www.berlin.de/en/attractions-and-sights/3561850-3104052-great-tropical-greenhouse.en.html'],
    ['Spandau Citadel', 'https://www.zitadelle-berlin.de/en/fortress/architecture'],
    ['Lenin’s head', 'https://www.berlin.de/en/exhibitions/3779924-5202331-unveild-berlin-and-its-monuments.en.html'],
    ['Horseshoe Estate', 'https://www.berlin.de/landesdenkmalamt/welterbe/siedlungen-der-berliner-moderne/grosssiedlung-britz-654617.php'],
    ['Gardens of the World, cable car', 'https://www.berlin.de/en/attractions-and-sights/5094238-3104052-seilbahn-an-den-gaerten-der-welt.en.html'],
    ['Müggelturm and its fire in 1958', 'https://en.wikipedia.org/wiki/M%C3%BCggelturm'],
    ['Lake Müggelsee', 'https://igb-berlin.de/en/monitoring/mueggelsee'],
    ['Tegel Airport', 'https://corporate.berlin-airport.de/en/company-media/history/berlin-tegel-airport.html'],
  ]],
  ['Neighbourhoods', [
    ['Wittenau, once Dalldorf', 'https://www.berlin.de/ba-reinickendorf/ueber-den-bezirk/ortsteile/wittenau/artikel.85025.php'],
    ['Waidmannslust and its forester', 'https://www.berlin.de/ba-reinickendorf/ueber-den-bezirk/ortsteile/waidmannslust/artikel.85024.php'],
    ['Lübars', 'https://www.berlin.de/ba-reinickendorf/ueber-den-bezirk/ortsteile/luebars/artikel.84994.php'],
    ['Borsigwalde', 'https://www.berlin.de/ba-reinickendorf/ueber-den-bezirk/ortsteile/borsigwalde/'],
    ['White City, Reinickendorf', 'https://www.berlin.de/landesdenkmalamt/welterbe/siedlungen-der-berliner-moderne/weisse-stadt-654620.php'],
    ['The Buddhist House in Frohnau', 'https://www.visitberlin.de/en/buddhistisches-haus'],
    ['Hannah Höch in Heiligensee', 'https://www.visitberlin.de/en/hannah-hoch-haus'],
    ['Lankwitz', 'https://www.berlin.de/ba-steglitz-zehlendorf/ueber-den-bezirk/ortsteile/lankwitz/lankwitz-1321006.php'],
    ['The first electric tram, Lichterfelde', 'https://www.deutschlandmuseum.de/en/history/calendar/1881-05-16-the-first-electric-trams/'],
    ['Lilienthal’s hill', 'https://berlin.de/mauer/en/wall-trail/southern-route/from-lichtenrade-to-lichterfelde-sued/lilienthal-memorial-472971.en.php'],
    ['The Wandervogel in Steglitz', 'https://www.dhm.de/lemo/rueckblick/die-gruendung-des-wandervogels-1901.html'],
    ['The lido at Wannsee', 'https://www.visitberlin.de/en/strandbad-wannsee'],
    ['Marienfelde reception centre', 'https://www.bpb.de/themen/migration-integration/kurzdossiers/239167/das-notaufnahmelager-marienfelde-in-berlin-ein-historischer-und-aktueller-ort-der-migration/'],
    ['The people’s park in Lichtenrade', 'https://www.berlin.de/ba-tempelhof-schoeneberg/aktuelles/pressemitteilungen/2026/pressemitteilung.1666541.php'],
    ['Melli Beese in Johannisthal', 'https://en.wikipedia.org/wiki/Amelie_Beese'],
    ['Späth’s trees in Baumschulenweg', 'https://www.biologie.hu-berlin.de/en/groupsites/arboretum-en/arboretum/history'],
    ['Falkenberg garden city', 'https://www.berlin.de/landesdenkmalamt/welterbe/siedlungen-der-berliner-moderne/gartenstadt-falkenberg-654609.php'],
    ['The Captain of Köpenick', 'https://www.berlin.de/ba-treptow-koepenick/ueber-den-bezirk/historisches/hauptmanngeschichte-1695077.php'],
    ['Friedrichshagen', 'https://www.berlin.de/ba-treptow-koepenick/ueber-den-bezirk/ortsteile/friedrichshagen/artikel.449363.php'],
    ['The rowed ferry F24', 'https://www.berlin.de/en/public-transportation/ferries/3902835-7322324-ferry-f24.en.html'],
    ['Gropiusstadt', 'https://www.berlin.de/special/stadtteile/neukoelln/908316-5170841-gropiusstadt.html'],
    ['Schönhausen Palace', 'https://www.visitberlin.de/en/schonhausen-house-and-estate'],
    ['Französisch Buchholz', 'https://www.berlin.de/ba-pankow/ueber-den-bezirk/ortsteile/'],
    ['The mosque in Heinersdorf', 'https://en.wikipedia.org/wiki/Khadija_Mosque'],
    ['Jewish cemetery, Weißensee', 'https://www.berlin.de/landesdenkmalamt/denkmale/highlight-gartendenkmale/juedischer-friedhof-weissensee/'],
    ['“Caligari”, filmed in Weißensee', 'https://en.wikipedia.org/wiki/The_Cabinet_of_Dr._Caligari'],
    ['Storks in Malchow and Falkenberg', 'https://www.berlin.de/ba-lichtenberg/auf-einen-blick/freizeit/gruen/wildtiere/artikel.1304967.php'],
    ['Malchow’s church', 'https://www.berlin.de/ba-lichtenberg/auf-einen-blick/freizeit/gruen/wandern/artikel.1404477.php'],
    ['Halensee and the Lunapark', 'https://www.berlin.de/ba-charlottenburg-wilmersdorf/ueber-den-bezirk/freiflaechen/gewaesser/artikel.111007.php'],
    ['Sonnenallee station', 'https://en.wikipedia.org/wiki/Berlin_Sonnenallee_station'],
  ]],
  ['The ring tour', [
    ['Thälmann-Park and the old gasworks', 'https://www.berlin.de/ba-pankow/politik-und-verwaltung/aemter/strassen-und-gruenflaechenamt/gruenflaechen/ausstellung/artikel.1513035.php'],
    ['The gasometers, blown up in 1984', 'https://www.berlin.de/museum-pankow/aktuelles/historie-ausstellungen/2014/artikel.288652.php'],
    ['The water tower at Ostkreuz', 'https://www.entwicklungsstadt.de/wasserturm-am-ostkreuz-was-wird-aus-dem-markanten-berliner-wahrzeichen/'],
    ['Molecule Man', 'https://www.berlin.de/en/attractions-and-sights/3559829-3104052-molecule-man.en.html'],
    ['The ICC', 'https://www.berlin.de/ba-charlottenburg-wilmersdorf/ueber-den-bezirk/kultur-und-wissenschaft/veranstaltungsorte/artikel.1182217.php'],
    ['The Westhafen', 'https://www.visitberlin.de/en/westhafen-west-harbour-behala'],
  ]],
  ['Culture and daily life', [
    ['Currywurst, and who invented it', 'https://www.dpma.de/english/our_office/publications/background/food-drink/spirit-currywurst/index.html'],
    ['Ampelmännchen', 'https://www.ampelmann.de/en/a-brand-with-a-history/the-development-of-the-east-german-ampelmaennchen'],
    ['Berlinale, 1951', 'https://www.berlinale.de/en/archive/yearbooks/1951.html'],
    ['Karneval der Kulturen', 'https://karneval.berlin/umzug/'],
    ['Techno on Germany’s heritage list, 2024', 'https://www.kmk.org/aktuelles/pressearchiv/mitteilung/sechs-neuzugaenge-auf-deutschlands-liste-des-immateriellen-kulturerbes.html'],
    ['Allotment gardens', 'https://www.berlin.de/sen/uvk/natur-und-gruen/stadtgruen/gaertnern-in-der-stadt/kleingaerten/'],
    ['Litfaß and his columns', 'https://www.stadtmuseum.de/en/article/ernst-litfas'],
    ['Huguenots in Berlin', 'https://www.evangelisch.de/inhalte/248833/25-10-2025/neuer-blick-auf-potsdam-edikt-als-verfolgte-protestanten-zuflucht-fanden'],
    ['May Ayim', 'https://www.tagesspiegel.de/berlin/strassenumbenennung-das-groebenufer-ist-geschichte/1691980.html'],
    ['Anton Wilhelm Amo', 'https://www.berlin.de/kunst-und-kultur-mitte/geschichte/erinnerungskultur/strassenbenennungen/artikel.1066742.php'],
  ]],
];
export function sourcesHtml(esc) {
  return `<div class="src"><p>${tr('The main facts in the texts and quiz answers were compared with these pages in December 2026. Mistakes that turned up were corrected.')}</p>
<p><b>${tr('What to be careful with.')}</b> ${tr('Small details and anecdotes without a link here come from general knowledge and were not checked one by one. Sources sometimes disagree, for example about crowd sizes, or who made the first currywurst. Then the text says “about” or “is said to”. The ordinary houses, and how fast each outer neighbourhood grew, are estimates.')}</p>
<p>${tr('The German texts are a translation in simple German. A native speaker has not checked them yet.')}</p>
${SOURCES.map(([t, l]) => `<h3 class="boro">${esc(tr(t))}</h3><ul>${l.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a> <small>${u.split('/')[2].replace(/^www\./, '')}</small></li>`).join('')}</ul>`).join('')}
<h3 class="boro">${tr('People to meet')}</h3><ul>${[...FOLK.map(w => [w.name, w.src[1]]), ...MORE].map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a> <small>${u.split('/')[2].replace(/^www\./, '')}</small></li>`).join('')}</ul>
<h3 class="boro">${tr('Sounds')}</h3><p>${tr('These are real recordings. Most were made later or in other places than the year you see, and each line says so. They were shortened, and their volume was changed.')}</p><ul>${CLIPS.map(([y, t, who, u, l]) => `<li>${esc(y)}: <a href="${u}" target="_blank" rel="noopener">${esc(t)}</a> <small>${esc(who)}, ${l ? `<a href="${l}" target="_blank" rel="noopener">${l.includes('zero') ? 'CC0' : 'CC BY 4.0'}</a>` : 'public domain'}</small></li>`).join('')}</ul>
<h3 class="boro">${tr('Map')}</h3><ul><li><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Streets, water, railways and borders: © OpenStreetMap contributors</a> <small>ODbL licence</small></li></ul></div>`;
}
