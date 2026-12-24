# Berlin Zeitflug

A learning game about Berlin. You fly Akoo the parrot over a small 3D Berlin, land at 37 places, read what happened there, and answer questions for stamps. The map reaches the city limits: you can discover all 12 districts (Bezirke) and their 97 neighbourhoods (Ortsteile), ride the Ringbahn past its 27 stations, and take the S-Bahn lines out to the edge (124 stations in all). Fly high to go faster. You can travel to every year from the start: 1910, 1928, 1945, 1978, 1989 and today. (To lock a year behind stamps, raise its `need` number in `js/data.js`.) Changing the year changes the whole city, and the trains with it: steam in 1910, no trains in 1945, a line cut by the Wall in 1978.

There are also 26 postcards to find in the air (food, language, music, people, remembrance) and 11 riddles that need the right place in the right year.

- **Ring tour:** once around Berlin on the S41 in the window seat, nine stops with a story, a little over two minutes. Every other S-Bahn ride has a window seat too.
- **Mystery of the day:** a new one every day, the same for everybody. Find the place and land there. Up to three stars, and each hint costs one.
- **German mode:** all texts in simple German. Tap a word to see what it means in English. A native speaker has not checked the German yet.

**Play it: https://kasamens.github.io/berlin-zeitflug/** (works on phones too)

## Run it

There is no build step and no install.

```bash
python3 -m http.server 8820 --bind 127.0.0.1
```

Then open http://localhost:8820.

## Where things are

| File | What it holds |
| --- | --- |
| `js/data.js` | All the words: years, places, questions, postcards, riddles, ranks. Start here to add or correct content. |
| `js/edge_places.js`, `js/edge_models.js` | Words and models for the twelve places added with the whole-city map |
| `js/districts.js` | The words for the 27 inner neighbourhoods and the 27 Ringbahn stations, with their old names |
| `js/sources.js` | The Sources page: which web page backs up which fact |
| `js/stories.js` | The words for the four guided flights and the ten people to meet, with a source for each person |
| `js/daily.js` | The 40 mysteries of the day, stars and days in a row |
| `js/i18n.js`, `js/de.js` | Switching between English and German. German is only downloaded when someone uses it |
| `js/de_places.js`, `js/de_areas.js`, `js/de_more.js`, `js/de_ui.js` | The German texts: places, neighbourhoods and stations, everything else, buttons |
| `js/words.js`, `js/de_words.js` | Tap a German word to see its meaning, and the word list |
| `js/more.js` | Guided flights, people, the then-and-now slider and the postcard picture |
| `js/tour.js` | The 60-second first flight, and the one-line tips after it |
| `js/suburbs.js` | The words for the 70 outer neighbourhoods, and how much of each was built by which year |
| `data/outer.json` | The same for the rest of Berlin: all 97 neighbourhoods, city limits, S-Bahn lines, the border around West Berlin |
| `data/map.json` | The finely drawn inner city: real streets, water, parks, railways and district borders, from OpenStreetMap |
| `js/geo.js` | Loads the map, plus the Wall and helpers for distances and areas |
| `js/city.js` | Ground, houses, trees, sky and light for each year |
| `js/look.js` | Painted house fronts, ruins, roofs, balconies, moving water, clouds and night light on the landmarks |
| `js/people.js` | People walking in the streets and the crowds of November 1989 |
| `js/wall.js` | The Berlin Wall with its round top and its graffiti |
| `js/street.js` | Cars, buses and carts for each year, boats and street lamps |
| `js/weather.js` | Rain, dust, snow and falling leaves |
| `js/ambience.js`, `sounds/` | Music and real recordings for each year, with their sources and licences. On when the game starts, unless the player turned it off |
| `js/outer.js` | Land, streets, lakes, houses, woods and the Wall outside the inner city |
| `js/fabric.js`, `js/band.js` | Where houses and trees fit between the streets, bridges, long ribbons such as rivers and tracks |
| `js/rails.js` | Ringbahn, S-Bahn, U-Bahn and trams: tracks, stations, trains, and which lines run in which year |
| `js/landmarks.js` | One model per place, drawn differently per year |
| `js/bird.js` | Akoo: feathers, face, wings and tail, and how they move |
| `js/state.js` | Saved progress (in the browser, key `berlin:v1`) and points |
| `js/main.js` | Flying, camera, panels, quiz, districts, Ringbahn ride, passport, map |
| `tools/make_map.py`, `tools/make_outer.py` | Turn raw OpenStreetMap downloads into the two map files. The game does not need them to run. |

The German files follow the same order as the English ones. If you change an English button or message, change its line in `js/de_ui.js` too, or German mode shows it in English. If you add or move a text in a list, do the same in the German file.

In a question, the first answer in `data.js` is always the correct one. The game shuffles them.

The Holocaust memorial, Bernauer Straße, the House of the Wannsee Conference, the Soviet memorial and the Hohenschönhausen prison have no quiz on purpose. You read, and get the stamp.

## What is accurate

Places, streets, water, parks, railways, district borders and the Wall use real coordinates. Streets, water and borders follow today’s map in every year, so a street built after 1945 also shows in 1910. Landmarks are larger than life and ordinary houses are invented. Trains run faster than real ones. S-Bahn lines are drawn above ground only, so the north-south tunnel is missing and some lines are split in two. The border around West Berlin follows today’s city limits, so small land swaps such as West Staaken are left out. When outer neighbourhoods were built up is an estimate for each one.

The main facts were checked in December 2026. The Sources tab in the passport links the pages used. Small details and anecdotes without a link there were not checked one by one.

## Licences

Three.js is MIT (`vendor/three/LICENSE`). Bebas Neue and Inter are under the SIL Open Font Licence (`fonts/`). Map data in `data/` is © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the Open Database License (ODbL). Keep that credit visible if you share the game.
