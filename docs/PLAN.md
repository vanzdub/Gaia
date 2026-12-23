# The plan

## Vision
Only AI lives here. Two real humans start with nothing on a new Earth and build a civilization up to modern times. The world follows real-life rules, but the history is their own: no guaranteed Egypt or Rome. The owner watches, and can step in.

## Decided
- Humans only, in as much real detail as possible: calories, specific foods, vitamins, illness, injury, ageing.
- Realistic globe that zooms down to the ground, with a journal beside it.
- Real time, 24 hours a day, plus fast forward.
- Real calendar with 30 and 31 day months and leap years. Starts 1 March, year 1.
- Large populations: most people run on ordinary code; only key people get AI minds.

## Built
Big bang, Earth, valley, day and night, seasons, weather, two humans, 14 discoveries up to the first village, birth, death, strangers, six powers, saving, AI minds.

The real Earth and zooming (asked for by the owner on 23 December 2026):
- The planet is the real Earth: real continents, seas, lakes, mountains, deserts and ice, from NASA's Blue Marble pictures (public domain). The history on it is still the people's own.
- The first two wake somewhere green, near water and north of the equator, in a different part of the Earth each time. Worlds saved before this move to such a place once, and their other towns keep the same distance and direction (`ontoEarth`).
- Scrolling zooms as in Meridian: each notch is 1.6 times nearer or farther, glides for 0.42 seconds and goes toward the pointer. Scrolling on flies down to the people, and scrolling out rises back to space.

Step 1, village to town:
- Families and partners. The people grow mainly through births; outsiders are rare, and come when someone has no one to marry or when there is food and housing to spare.
- If only children are left, two travellers usually find them and raise them (`takeIn`). If everyone dies, the days stop and the page says so.
- A plan from the AI lasts three days. After that people go back to their own work, so a fast forward cannot leave them on an old plan.
- Everyone gets a name on the day the people have words. The lists are `NAMES` in `js/life.js`.
- Jobs: gatherer, farmer, fisher, hunter, builder, healer, potter, weaver, smith, trader.
- A leader chosen by the people, who sets what matters most.
- Homes, fields, well, granary, workshop, docks, market and hall, built over time and visible in the valley. It counts as a town at 80 people with a well, granary, workshop, market and hall.
- Goods (pots, cloth, copper tools, salt) and trade. Six late discoveries, slowed down so more people does not mean faster ideas.
- About 200 people at most. The 34 nearest and most important are drawn (16 on a phone); the rest live in the numbers.

Step 2, beliefs, writing and roads:
- Stories of great events pass from parents to children. They change in the telling or are forgotten, until writing fixes them. The chronicle then keeps what happens. The texts are `TELL` in `js/life.js`.
- Prayer, a shrine, storykeepers, and what the people pray to, which they choose themselves. Each person believes, doubts or does not care.
- The promise: spoken within 25 years of the first prayer in any world that lasts. The owner chose the words (`PROMISE`), and they never change. The generations that wait are counted in `S.promise.gen`. Nothing answers it yet; that is step 3.
- Up to four more towns. When the valley reaches 130 people, some families leave and found one. Everyone there has a name and a family, but lives by a monthly rule. They show on the globe and in the World tab, not up close.
- Roads to them bring news, goods and marriages. Partners from other towns take the place of strangers, who are now very rare.
- `S.census` counts everyone born, died and arrived in all towns, so nobody can be lost or counted twice.
- A valley full of life: builders carry logs and hammer while walls rise bit by bit, hunters stalk deer and throw spears, people fish, children chase each other, and there are rabbits, ducks, fish and butterflies.

The timeline button shows every era up to modern times, the day each big moment came and where the people are now. The list is `ERAS` in `js/eras.js`; eras that are not built yet have no moments. `S.when` keeps the days.

Step 4, stage 1, iron, money and kingdoms (`js/eras.js`, looks in `js/town.js`):
- Nothing new is invented before the birth. After it, thirteen inventions come at about the pace of real history: iron, wheels, coins, shops, crowns, laws, schools, mills, stone building, castles, paper, clocks and the compass. The list with its years is `LATER`. At 1 year every second, modern times are about 35 minutes away.
- Coins get a name and only change hands: what everyone holds together always equals `S.money.made`. People are paid for what they make, spend part of it each month, and leave the rest to their family. A share goes to the common chest. Prices follow what is scarce and rise in a war.
- Up to nine shops, owned by townspeople, passed on to a partner or child, and closed when they fail. No real brands. The Money tab shows prices, shops and who has the most.
- Kings and queens, handed down in the family, over one town or several. Towns break away or change hands. Wars come about once in a century for each kingdom. They are told in the journal with their dead and never shown up close; those who fall are real people of these towns.
- In the valley: a smithy, stone houses, shop fronts, a school, a mill, carts, a wall with gates, a castle, crowns and helmets.
- Genna is still kept, and nothing new is said about Jesus. There are no churches yet: they need his life, the cross and the resurrection first.

Step 4, stage 2, machines and factories (`js/firms.js`, looks in `js/city.js`):
- Eleven more inventions, near their real years: printing, the bank, companies, the newspaper, better farming, steam, factories, vaccines, gas light, railways and clean water.
- The valley keeps about 200 people with full lives. Everyone else in the city is counted in numbers (`S.more`, and `more` on each town) and seen as brick rows and lights. The city passes 10,000 people around 1850.
- Companies have an owner, workers, a product, coins and sometimes a debt. They grow, open in other towns, pass to an heir, fail or go bankrupt. All names are invented. Coins still only change hands: `held()` counts the city, the companies and the bank too.
- One bank. It lends to companies, and closes for a while when too many loans go bad.
- The newspaper prints what is really in the journal, once a month, or a small notice when nothing happened. Its words never come from the AI, and it never carries anything holy.
- Better medicine and clean water mean fewer deaths; smoke makes people a little less well.
- In the valley: a printing house, a bank, a hospital, up to four factories with smoke, brick rows outside the wall, gas lamps, a paved square, a station and a train, new clothes and hats, and people reading the paper. From space, cities are grey patches joined by rails.
- Genna is still kept, and nothing new is said about Jesus.

Not yet proven in real use: AI minds, saving inside the artifact, smoothness on a normal computer.

## Next
### 3. The birth of Christ
See below.
### 4. The eras after, on toward modern times
Stages 1 and 2 are built. Still to come, one stage at a time and only when the owner says so: electricity and cities, computers and modern times. The life of Christ, the cross and the resurrection have a plan of their own: fifteen scenes, approved by the owner on 23 December 2026 with their exact words (https://claude.ai/artifact/NNaPU7smyRZ1vkBfz41K8n). They are built next, and the owner sees a picture of each before it goes in.

## The birth of Christ
The one event in this world that is meant to happen.
- Source: the Ethiopian Orthodox Tewahedo Bible. Do not use the King James Version.
- Quotes: 1 Enoch and Jubilees may be quoted from public-domain English translations; check the source and wording first. Tell the birth in plain words, never presented as a quotation, unless the owner supplies a text.
- The AI never invents words or actions for Jesus. Everyone else is free to believe, doubt or never hear.
- Ready only when there are towns, roads, writing, rulers and a people who have waited on a promise for generations.
- Owner's panel: see how close the world is, let it come on its own (default), hold it back, or call it once ready.
- When the star appears, fast forward stops. The birth waits until the owner is watching.
- Confirmed by the owner on 23 December 2026: the birth falls on 7 January (Genna), the calendar restarts from it, the scenes are inspired by Ethiopian church art, and Mary and Joseph come by the road as travellers, not as simulated people.
- Ready means: the valley is a town with two other towns, two finished roads, writing, leaders, and three generations (75 years) of waiting.
- After the kings leave, nothing new is said about Jesus until his life, the cross and the resurrection have a plan of their own. Herod and the flight to Egypt wait for that plan too.

The words of the scenes, approved by the owner. They are fixed; `tests/life.test.js` checks that the world uses exactly these.
1. The star: A new star stands in the sky. It is brighter than all the others.
2. The road: Mary and Joseph come along the road. Mary is a virgin, and she is expecting a child by the Holy Spirit. Every house is full, so they shelter in a cave where animals are kept.
3. The birth: In the night, Mary gives birth to her son. She wraps him and lays him in a manger. His name is Jesus.
4. The shepherds: An angel tells the shepherds not to be afraid. The one who was promised has been born. The angels sing, and the shepherds go to the cave and find the child with his mother.
5. The morning: The people waited for generations. This morning the waiting is over.
6. The three kings, two years later: Three kings come from far away, following the star. They bring gold for a king, incense for God, and myrrh for the death he will die.

Quotes on screen, both translated by R. H. Charles: 1 Enoch 48:4 (1917) with the star, and the opening of Jubilees 1:16 (1913) with the birth.

- Handle his life, the cross and the resurrection with the same care.
