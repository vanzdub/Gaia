# Gaia: instructions for Claude

Read `docs/PLAN.md` before building anything. The owner is Mark-Anthony. Explain things in plain words.

## How the code is laid out
Plain scripts, no build step, sharing globals. They load in this order (see `index.html`):
- `js/earthmap.js` and `js/earthpic.js`: the real Earth, as a small map for the life rules and as pictures for the globe. Made by `tools/make_earth.py`; never edit them by hand, and do not print them (they are large).
- `js/terrain.js`: noise, and reading the Earth map (where is land, where can people live). `js/space.js` repeats the same noise in its shader, so change both together.
- `js/life.js`: bodies, food, illness, birth, discovery, stories, belief, other towns, calendar and clock. No drawing.
- `js/christ.js`: his life, the cross and the resurrection (`LIFE`, words fixed, only the owner may change them), how the news spreads, baptism, the church and the feasts. No drawing.
- `js/eras.js`: everything after the birth: inventions, money, shops, kingdoms, wars, and the timeline (`ERAS`). No drawing.
- `js/firms.js`: how the towns grow past the people known by name (`S.more`, from the first iron on), and the machine age: companies, the bank, the newspaper. No drawing.
- `js/electric.js`: the age of electricity: what homes have, the radio, the work in the new companies. No drawing.
- `js/modern.js`: our own time: the new things in homes, what people share, the work in the newest companies. No drawing.
- `js/lives.js`: one life at a time: everyone's story and family (`S.kin`), children learning from elders, quarrels at the gate, belief in the other towns, stories that travel. No drawing.
- `js/fortunes.js`: weather, floods and hunger, sickness that spreads, family flocks, the mine and its metals, caravans, ships, the four festivals, and old places. No drawing.
- `js/recovery.js`: hard blows and the years after them: a great sickness, a war that reaches a town, houses mended one by one, help from other towns, the stones that remember. `S.woe` is what the valley is getting over and `t.woe` that of another town; `works('market')` is a building that can be used, `S.built.market` one that stands. No drawing.
- `js/will.js`: what the owner does from above: the powers and what they cost in belief (`usePower`), dreams (`sendDream`), the mood of each town (`moodOf`, worked out, never stored), and turning points and what-ifs. `crossroads()` is called just before something that could have gone another way and puts a copy of the world aside; `whatIf()` plays on such a copy with `S` swapped for a moment and `trying` set to 1, and always puts the real world back. A new turning point needs a `crossroads()` call and a line in `another()`. No drawing.
- `js/bonds.js`: the people and each other: what each of them is like (`natureOf`), friends and rivals (`S.ties`), growing up, the short lines they say (`SAY`, `speak`; nobody speaks while `hushed()`), the followed family (`S.hearth`) and the lines for each morning (`S.dawns`). `moment()` offers something just happening to be watched slowly. No drawing.
- `js/wander.js`: wild herds and tame animals (`S.herds`, `S.tame`), and when a river leaves its bed (`S.river`, `t.river`). No drawing.
- `js/strife.js`: quarrels between kingdoms that grow step by step into a war (`S.strife.feud`, `FEUD`, `declareWar`), the last battle (`S.strife.clash`) and protests (`S.strife.crowds`, `CAUSE`, `STREET`, `giveIn`). Battles, those who fall and the peace are in `js/eras.js`. Nothing of it happens on a holy day, while the birth or the life of Christ is told, or in Nazareth. No drawing.
- `js/expand.js`: how the known world grows: explorers (`S.seek`), towns founded far away and across the sea (`t.sea`, reached by ship: `byLand(t)` says whether a town has a road), a ruler who wants everything (`S.conquest`), towns that were taken (`S.held`, `t.held`), empires (`r.emp`) and the towns that rise against them. Up to twelve places (`TOWNS`); towns with `t.far` know fewer people by name (`capOf`), so that the save stays under the database's 256 KB. No drawing.
- `js/lore.js`: what people of old believed: the wise one, the star reader, the alchemist (`roleOf`), charms, omens, the comet, the fear of witches, accusations heard at the gate and the law against witchcraft (`S.lore`, years in `LOREAGE`). Nothing in it really works by magic: herbs help, charms comfort. It never speaks of the faith, the church or the feasts. No drawing.
- `js/minds.js`: AI decisions, and what they use of the owner's plan (`Used`, `perHour`), told on the first screen, beside every speed and in the World tab. One thought covers the whole valley: eight people by name (`people`), and everyone else by their work (`others`), who get a thought but no plan. Swap `connectMinds()` to use another AI.
- `js/save.js`: saving. Swap `readWorld()` and `writeWorld()` to use another store, and `writePast()` and `readPast()` for the twelve copies that what-ifs go back to (`world/past0` and so on).
- `js/space.js`: big bang, sun, moon, stars, Earth from orbit (three.js r128).
- `js/land.js`: the valley, people, animals, weather, roads and buildings up close. Hunting and building seen here are for show; the numbers come from `js/life.js`.
- `js/town.js`: how the later buildings look: shops, stone houses, smithy, school, mill, castle, carts.
- `js/city.js`: how the machine age looks: brick rows, factories, smoke, the railway and its train, gas lamps, hats and newspapers.
- `js/lights.js`: how the age of electricity looks: flats, towers, the store, the cinema, the power station, the radio mast, lamps, wires, streets, cars, people on the pavements, and the lights seen from space.
- `js/glass.js`: how our own time looks: glass towers, screens, shop fronts, the supermarket, solar panels, white mills, new cars, the fast train, aircraft and satellites.
- `js/wild.js`: the open land beyond the valley, made in pieces around the place you look at, grass underfoot, the roads that go on, and walking with W, A, S and D, or on a touch screen with the round pad (`Land.stick`).
- `js/travel.js`: the other towns at their true distance, the roads and railways to them, and journeys. A town is made in small steps (`Land.enter`, `Land.goOn`, and the generators `raise`, `raiseTown`, `planCity`, `planLate`), so that nothing stops when you come near it. `earth(x,z)` is the height of the real country, in metres from the first town's fire; `ground(x,z)` is the same in scene coordinates, whose zero (`Org`) moves along with you. `Land.asHere()` shows a town by putting a stand-in for `S` in its place for a moment (`S.guest` is then set): never save or change the world inside it.
- `js/nazareth.js`: Nazareth, a village to visit from the birth on (`S.naz`, placed by `findNazareth()` in `js/christ.js`; its hills are `hollow()` in `js/travel.js`). It is not one of `S.towns`: use `everyPlace()` for all places one can go to. Jesus and his family are never shown or spoken of there; the button "Watch his home" opens a painted scene (`HOMELIFE` in `js/christ.js`, `SCENE.home` in `js/gospel.js`), which is not one of the fifteen.
- `js/days.js`: everyday life in the camp: what each person is seen doing through the day (`Land.chore`), the words under their name (`u.say`), and how everyone comes to see a new discovery or building (`Land.moments`). All of it is for show and never changes the numbers.
- `js/church.js`: how the church and the feasts look in the valley.
- `js/folkways.js`: how the things in `js/lives.js` and `js/fortunes.js` look in the valley. New buildings find open ground with `Land.nook()`, and where they stand is kept in `S.spots`.
- `js/scars.js`: how the things in `js/recovery.js` look: ruins, empty houses, scaffolds, smoke, the ring of stones.
- `js/meadow.js`: how the land changes by itself: season colours and what falls through the air, where the river runs (`Land.findBed`, laid into the drawn ground only: `ground()` does not know it, so use `treadAt()` for feet), bridges, herds, and what people's natures look like. New buildings must pass `Land.riverRound()` to whatever looks for open ground.
- `js/banners.js`: how the things in `js/strife.js` look: the soldiers' camp, the battle (`fighter()` says where each soldier is at a second of it, so it can be watched again), the crowds, the lines and signs on the globe, their part of the World tab (`tensions`) and their sounds. It loads just before `js/keep.js`. Many small people at once are drawn with `Troop()`. No blood, and nobody known by name is shown in a battle.
- `js/charms.js`: how the things in `js/lore.js` look: the last house, the star tower, the alchemist's shed, rowan over doors, the lights by the lake. The death of someone condemned is never shown.
- `js/birth.js`: how the scenes of the birth of Christ look. Their words are fixed in `js/life.js` (`BIRTH`) and only the owner may change them.
- `js/gospel.js`: how the fifteen painted scenes of the life of Christ look, and the one of his home in Nazareth.
- `js/sound.js`: every sound, made from waves and noise, with no recordings. Beds go on all the time and only change loudness; `CALL` holds the single sounds, and `MIX` how much each is turned up or down (set by measuring; when you measure a short sound, let it start half a second in, or the volume is still fading in). The scenes of the birth and the life of Christ are silent, and nobody ever speaks a word.
- `js/main.js`: camera, screen controls and the main loop.
- `js/above.js`: the windows and marks for `js/will.js`: the Step in panel, the dream window, the moods on the globe, the what-ifs and their chart.
- `js/tools.js`: the windows and buttons: pick a person, stories, family tree, trade map, moments on the timeline, photos, picture quality, and the newer parts of the World tab. 
- `js/maps.js`: the map that grows on the globe: the haze over land nobody has seen, the good places explorers found, the ways of the ships, the land of each town and kingdom with its borders, roads as they are built, and the first houses of small towns. How far a place reaches is `reachOf()` in `js/eras.js`, worked out and never stored. Nazareth has no land and nobody claims it.
- `js/keep.js`: what the owner keeps and how they watch: families, bookmarks (`S.marks`), slow motion (`App.slow`, only what is seen, never the clock), the small cards at the side, the painted map of the places in the scenes (`HOLYPLACE`, only names from the scenes' own words), notes (`S.pins`, never sent to the AI), pictures of the family tree and the chronicle, and the keys (`KEYS`). It comes last and starts everything with `boot()`.

The world is the single object `S`. `S.clock` is in days, `S.hr` counts whole hours, `S.day` whole days. `speed` is world seconds per real second.

## Rules
- Never break a saved world. New fields on `S` get defaults in `repair()` in `js/life.js`.
- Run `node tests/life.test.js`, `node tests/folk.test.js`, `node tests/strife.test.js`, `node tests/expand.test.js` and `node tests/lore.test.js` (they can run at the same time) after any change to `js/life.js`, `js/christ.js`, `js/eras.js`, `js/firms.js`, `js/electric.js`, `js/modern.js`, `js/lives.js`, `js/fortunes.js`, `js/recovery.js`, `js/will.js`, `js/bonds.js`, `js/wander.js`, `js/strife.js`, `js/expand.js` or `js/lore.js`.
- Real time is the default: one day takes 24 real hours. Real time catches up after an absence; fast forward only runs while watched.
- The camera's distance changes only when the player turns the wheel or pinches.
- No births between close relatives. That is why strangers arrive.
- AI calls use the owner's plan. Keep them to at most one every 5 minutes (`THINK` in `js/minds.js`), and let the rules decide what is not big news. `urgent=true` asks for a thought: set it for big news only, never for births, ordinary illness or small things.
- No power, dream or what-if may change or show the birth, the life of Christ, the promise or the feasts. Nothing from a what-if may reach `S`, the save or the screen outside its own window.
- Text from the AI is shown with `textContent`, never as HTML.
- Never put API keys in this repo or in page code.
- Follow "The birth of Christ" and "The life of Christ, the cross and the resurrection" in the plan exactly. Show the owner each scene before adding it.
