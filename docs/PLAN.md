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
- Scrolling zooms as in Meridian: each notch is 1.6 times nearer or farther, glides for 0.42 seconds and goes toward the pointer. The same wheel goes all the way from the grass to the whole Earth and back, one notch at a time, with a moment of cloud between the ground and space.
- Only the player zooms (asked for by the owner on 23 December 2026). The camera never comes nearer or goes farther by itself: not when you scroll past the last step, choose a person, arrive in a town or walk behind a house. When something stands in the way it only looks down more steeply. The buttons See the Earth and Find them, the very first flight down and the scenes still move the camera, because you press for them.

Daily lives (`js/days.js`, asked for by the owner on 23 December 2026: "like I'm watching their daily lives, seeing progress, inventions"):
- From the first day people do many things: gather, fish, hunt, build, fetch wood and water, cook, shape tools, scrape hides, look for herbs, talk, teach their children, rest. They eat together, and sit round the fire in the evening. Babies are carried, small children stay close, older ones play and help.
- Building starts on the first morning (asked for by the owner on 23 December 2026: "why does it take so long to start building"): first a shelter of branches, then stone tools and a first hut within months. Before there is a village everyone puts part of each day into building, when there is food for tomorrow.
- They can be seen trying out the things they do not know yet. When something is found out, the one who found it shows the others by the fire, and everyone nearby comes to see. The same when a building is finished.
- Under each name stands what that person is doing. A building shows how far along it is. What has just happened is told on the screen, also with the panel hidden. The Timeline button counts the moments of this age.
- The feasts, the birth and the life of Christ and the promise are never told in these messages. They keep their own places.
- What you see is for show. How much is eaten, built and discovered comes from `js/life.js`.
- When a day takes a second, the light still turns slowly and people live by that light, so the camp stays alive while the seasons pass.

Sound (`js/sound.js`, asked for by the owner on 23 December 2026):
- Wind, leaves, water, birds, crickets, an owl, rain and thunder; the fire, people talking without words, mallets, sheep, footsteps on grass, snow and sand; cars, factories, steam trains with their whistle and fast trains with their horn; the big bang and a deep breath in space; a small chime when something is discovered.
- What is near the camera is loud, what is far is soft, and it comes from the side where it is. Birds sing most on spring mornings, crickets on warm nights.
- The church bell rings at six, noon and six, but not on the day of the cross.
- The scenes of the birth and the life of Christ are silent. No sound may be added to them before the owner has heard it.
- A button and the M key turn the sound off, and the World tab has a slider for how loud it is. Both are kept with the world. Above one day a minute only wind, water and weather are heard.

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
- Up to four more towns at first, and up to eleven later (see "New towns, exploration and conquest"). When the valley reaches 130 people, some families leave and found one. Everyone there has a name and a family, but lives by a monthly rule. They show on the globe and in the World tab, not up close.
- Roads to them bring news, goods and marriages. Partners from other towns take the place of strangers, who are now very rare.
- `S.census` counts everyone born, died and arrived in all towns, so nobody can be lost or counted twice.
- A valley full of life: builders carry logs and hammer while walls rise bit by bit, hunters stalk deer and throw spears, people fish, children chase each other, and there are rabbits, ducks, fish and butterflies.

The open world (`js/wild.js`, asked for by the owner on 23 December 2026):
- W, A, S and D or the arrow keys walk over the ground, Shift goes faster, and from higher up the same keys cover more ground. Walking stops the camera from following a person. A button brings you back to the people.
- There is no town wall any more, and none is ever built. An older world takes its wall down when it opens, and the journal says so.
- The ring of mountains is gone. Hills, woods and lakes go on in every direction for as long as you walk, with a mountain range here and there. The land is made in pieces around the place you look at and always comes out the same for one world, so nothing of it is saved. The valley itself did not change.
- Trees between the eye and the place you look at melt away.

The way to the other towns (`js/travel.js`, asked for by the owner on 23 December 2026):
- Every other town is a real place at its true distance, usually 100 to 200 km from the first valley. Each has its own valley with a lake, houses, shops, people with their own names, and a station once it has a railway. Its buildings follow from what the world already knows about it, so nothing new is saved.
- A road and a railway go all the way there, over long, easy slopes through a pass, never under water. Trains, carts and later cars travel on them. Railways to different towns part on a ring outside the first valley.
- You can walk there with the keys. At real time that takes days, as it would. When time is sped up, you walk faster too once you are out in the open, and slow down again before the next town. Names in the distance show where the towns lie.
- The World tab has buttons for each town, to walk or to take the train, with how long it takes. You see a few places on the way, and the world's own time passes: days on foot, hours by train. Whoever walks rests at night. A button stops the journey anywhere.
- From space, pressing a town's name goes down to it.
- While you are in another town the People tab shows its people. The world's own rules still count only the first town in full; nothing you see in another town changes the world.
- The birth of Christ and the scenes of his life always bring you back to the first valley.

Nazareth (`js/nazareth.js`, asked for by the owner on 23 December 2026: "why can't I see the village Jesus is in, Nazareth, when he comes back home"):
- From the birth on, Nazareth stands in the world, about 150 km from the first valley. It was an ordinary village before the family came home to it. The button "Watch his home" comes only after the return home in year 6. (At first the village came with the return home, so it was missing from a world in year 4.) Its place is found once for each world, on dry land and away from the ways to the other towns, and kept in `S.naz`. Worlds that are already past the birth get it when they open.
- It is on the globe and in the World tab, and one walks there like to any other town, about four days by road.
- A small village on a hillside: stone houses with flat roofs, a spring, terraces with olive trees, a threshing floor, fields and sheep. It stays a village through all the ages.
- Ordinary people live there. Jesus, Mary and Joseph are never among them, nobody speaks of them, and no house is marked as theirs. He is seen only in the painted scenes.
- While you are in the village, a button "Watch his home" opens one more painted scene, asked for by the owner on 23 December 2026: the child in the yard with Joseph at his bench and Mary spinning. It is silent, the world does not stop for it, and it is not one of the fifteen. Its words are under "The words of the scenes".
- Someone who looks for Jesus, Mary or Joseph under "Pick a person" reads: Jesus, Mary and Joseph are seen only in the painted scenes. In Nazareth the button stands there too.
- It takes no part in kingdoms, wars, trade, the counts of people or the newspaper, and the AI is never told of it.

The timeline button shows every era up to modern times, the day each big moment came and where the people are now. The list is `ERAS` in `js/eras.js`; eras that are not built yet have no moments. `S.when` keeps the days.

Step 4, stage 1, iron, money and kingdoms (`js/eras.js`, looks in `js/town.js`):
- Nothing new is invented before the birth. After it, thirteen inventions come at about the pace of real history: iron, wheels, coins, shops, crowns, laws, schools, mills, stone building, castles, paper, clocks and the compass. The list with its years is `LATER`. At 1 year every second, modern times are about 35 minutes away.
- Coins get a name and only change hands: what everyone holds together always equals `S.money.made`. People are paid for what they make, spend part of it each month, and leave the rest to their family. A share goes to the common chest. Prices follow what is scarce and rise in a war.
- Up to nine shops, owned by townspeople, passed on to a partner or child, and closed when they fail. No real brands. The Money tab shows prices, shops and who has the most.
- Kings and queens, handed down in the family, over one town or several. Towns break away or change hands. Wars come about once in a century for each kingdom. They are told in the journal with their dead, and since "Wars, quarrels and protests" below they can also be watched; those who fall are real people of these towns.
- In the valley: a smithy, stone houses, shop fronts, a school, a mill, carts, a castle, crowns and helmets.
- Genna is still kept.

Step 4, stage 2, machines and factories (`js/firms.js`, looks in `js/city.js`):
- Eleven more inventions, near their real years: printing, the bank, companies, the newspaper, better farming, steam, factories, vaccines, gas light, railways and clean water.
- The valley keeps about 200 people with full lives. Everyone else in the city is counted in numbers (`S.more`, and `more` on each town) and seen as houses, brick rows and lights. The city passes 10,000 people between about 1820 and 1850.
- Growth never stops (asked for by the owner on 23 December 2026: "its been about 2 years and population hasnt grow nor the belief system"). Once there is iron after the birth and the valley is full, families leave the old houses for new ones outside (`moveOutside` in `js/firms.js`), and the other towns do the same. From then on they are counted. Each early invention makes room for more (`ROOMFOR`): about 700 people by the year 100, 1,600 by 300 and 3,000 by 1700. In the full valley children are born every year.
- Belief that he is risen grows with the years: the more people around someone believe, the sooner a doubter thinks again, most of all where there is a church. Some always doubt.
- Companies have an owner, workers, a product, coins and sometimes a debt. They grow, open in other towns, pass to an heir, fail or go bankrupt. All names are invented. Coins still only change hands: `held()` counts the city, the companies and the bank too.
- One bank. It lends to companies, and closes for a while when too many loans go bad.
- The newspaper prints what is really in the journal, once a month, or a small notice when nothing happened. Its words never come from the AI, and it never carries anything holy.
- Better medicine and clean water mean fewer deaths; smoke makes people a little less well.
- In the valley: a printing house, a bank, a hospital, up to four factories with smoke, brick rows outside the old town, gas lamps, a paved square, a station and a train, new clothes and hats, and people reading the paper. From space, cities are grey patches joined by rails.
- Genna and the other feasts are still kept. The new words say nothing about Jesus.

Step 4, stage 3, electricity and cities (`js/electric.js`, looks in `js/lights.js`):
- Twelve more inventions, near their real years: department stores, steel, the telephone, electric light, tall buildings, cars, X-rays, moving pictures, cars for everyone, radio, cold boxes and medicine from mould.
- The World tab shows how many homes have electric light, a telephone, a car, a radio and a cold box (`S.homes`). They spread a little every month.
- New companies: department stores, telephone, power, cars, pictures and radios. Gaslight goes out as electric light comes in. All names are invented.
- The city passes 100,000 people around 1920. Cold boxes keep food longer, and X-rays and the new medicine mean far fewer deaths.
- The radio tells what is really in the journal, and the weather, once a month. Its words never come from the AI, and it never carries anything holy.
- In the valley: a power station, a department store, a cinema, a radio station, flats and towers, streets with cars, lorries, buses and people on the pavements, electric lamps, wires on poles, lit windows, new clothes and hats. Flats and towers take the place of rows of houses, so nothing older moves.
- From space the cities shine on the night side. Once there is electric light, the sun goes round the globe with the clock of the valley.

Step 4, stage 4, computers and modern times (`js/modern.js`, looks in `js/glass.js`):
- Seventeen more inventions, near their real years: flying, television, supermarkets, computers, journeys by air, satellites, very small computers, a walk on the moon, seeing inside the body, solar power, a computer for every home, wind power, the internet, phones in the pocket, a computer in the pocket, electric cars and machines that answer.
- The World tab also shows how many homes have a television, a computer, the internet, a phone in the pocket, solar panels and an electric car. What is no longer needed, such as the telephone on the wall, slowly goes away.
- New companies: supermarkets, airlines, computers, software, internet and solar. All names are invented. Films, printed paper and engines sell less as the new things come.
- The city passes 400,000 people around 2000. Hunters and gatherers stop once there is a supermarket. Once there are trains, they bring fruit in every season, so city people no longer fall ill for want of it.
- When most homes have a television, the monthly news is told there. Once homes are on the internet, the Journal shows short notes that people share (`S.feed`). Each is made in the code from what is true of that person. They never come from the AI, and they never carry anything holy.
- In the valley: glass towers that show the sky, new flats, big screens with the news and the companies, lit shop fronts with the shops' names, a supermarket with a car park, solar panels on roofs, white mills on the hills, new cars, buses and lamps, a fast train, new clothes, people looking at phones, less smoke. New towers take the place of older towers, so nothing older moves. The old town stays.
- In the sky: first a small aeroplane, then airliners with propellers, then jets that draw white lines, with lights at night. Satellites cross the stars, and go round the Earth when seen from space.
- The timeline marks the day their calendar reaches our own year (`THISYEAR`). After that no new inventions come.

Five repairs (asked for by the owner on 24 December 2026):
- Coming into a big city no longer stops the picture. The town is made in small steps while you come near. Its streets and houses stand exactly where they stood before.
- Every older world has Nazareth and a way to every town.
- On a phone or tablet a round pad walks: push it a little to walk, further to run, and turn the view with another finger. The button "Towns" lists every place, with walking and the train. The pad never changes the camera's distance.
- The sounds have a new mix. The murmur of people was far too loud and covered everything, the festival music most of all. It was set by measuring; nobody has listened to it by ear yet.
- What the minds use is told before the world starts, beside every speed, and in the World tab: how often they think is under "Fewer thoughts" below. The page counts thoughts and words. It cannot see the plan, so it never names a price or a share of it.

Fewer thoughts (asked for by the owner on 24 December 2026):
- Never two thoughts within 5 minutes, so at most 12 an hour (it was 80).
- Big news always gets a thought: inventions, disasters, wars, new leaders, new towns, the owner stepping in. Births, ordinary illness, strangers and most deaths are left to the rules.
- One thought covers the whole valley and all that has happened since the last one. Eight people choose for themselves what to do. Everyone else gets a thought that fits their work, and the rules decide what they do.
- An ordinary day gets at most one thought, and only when something happened. After three quiet days they think once anyway. When a day lasts less than 5 minutes, only big news gets one.

Not yet proven in real use: AI minds, saving inside the artifact, smoothness on a normal computer.

## Next
### 3. The birth of Christ
See below.
### 4. The eras after, on toward modern times
All four stages are built, up to our own time. The life of Christ, the cross and the resurrection are built; see below.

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
- After the kings leave comes his life, the cross and the resurrection, as told in the next part.

The words of the scenes, approved by the owner. They are fixed; `tests/life.test.js` checks that the world uses exactly these.
1. The star: A new star stands in the sky. It is brighter than all the others.
2. The road: Mary and Joseph come along the road. Mary is a virgin, and she is expecting a child by the Holy Spirit. Every house is full, so they shelter in a cave where animals are kept.
3. The birth: In the night, Mary gives birth to her son. She wraps him and lays him in a manger. His name is Jesus.
4. The shepherds: An angel tells the shepherds not to be afraid. The one who was promised has been born. The angels sing, and the shepherds go to the cave and find the child with his mother.
5. The morning: The people waited for generations. This morning the waiting is over.
6. The three kings, two years later: Three kings come from far away, following the star. They bring gold for a king, incense for God, and myrrh for the death he will die.

Quotes on screen, both translated by R. H. Charles: 1 Enoch 48:4 (1917) with the star, and the opening of Jubilees 1:16 (1913) with the birth.

## The life of Christ, the cross and the resurrection
Fifteen scenes, approved by the owner on 23 December 2026 with their exact words, days and quotes (https://claude.ai/artifact/NNaPU7smyRZ1vkBfz41K8n). Rules and words are in `js/christ.js`, the painted scenes in `js/gospel.js`, the church and the feasts up close in `js/church.js`.
- The same rules hold as for the birth. Jesus never speaks: the words tell what happened. He, Mary, the disciples, Herod, Judas and Pilate are never simulated people. The scenes are painted in the manner of Ethiopian church art. The wounds are not dwelt on.
- The world stops seven times and waits for the owner: Egypt; Home again; The Jordan and after; The mountain; The holy week; The Mount of Olives; The Holy Spirit. Fast forward ends there.
- In the World tab the owner can let the next days come or hold them back. Each year held back moves all that follows by a year.
- A told scene can be watched again from the timeline. A world that was already past these days finds them in its chronicle and its timeline.
- After the Holy Spirit comes, nothing new is ever told about Jesus. Only the feasts remember him.

The words of the scenes. They are fixed; `tests/life.test.js` checks that the world uses exactly these.
1. Into Egypt, 1 June, year 3: King Herod hears of the child and wants him dead. An angel warns Joseph in a dream, and the family flees by night to Egypt. Herod has many small children killed, but he does not find him.
2. Home again, 15 November, year 6: Herod is dead. After more than three years in Egypt, an angel tells Joseph that it is safe to go home. The child grows up in Nazareth.
3. The Jordan, 19 January, year 31: Jesus is thirty years old. He comes to the river Jordan, and John baptises him. The heavens open, the Holy Spirit comes down like a dove, and the voice of the Father calls him his beloved Son.
4. The wilderness, 28 February, year 31: He goes alone into the wilderness and eats nothing for forty days. The devil tempts him, and he does not give way.
5. The wedding at Cana, 2 March, year 31: At a wedding in Cana the wine runs out, and his mother tells him. He turns water into wine. It is the first of his wonders.
6. Teaching and healing, 3 March, year 31: He chooses twelve disciples and goes from village to village. He teaches about the Kingdom of God, heals the sick, gives sight to the blind, feeds the hungry and raises the dead.
7. The mountain, 19 August, year 33: He takes Peter, James and John up Mount Tabor. His face shines like the sun and his clothes turn white as light. Moses and Elijah stand beside him, and the voice of the Father comes from a bright cloud.
8. Hosanna, 31 March, year 34: He rides into Jerusalem on a donkey. The people lay their clothes and palm branches on the road before him, and shout Hosanna.
9. The last supper, 4 April, year 34: On the last evening he washes his disciples’ feet. Then he gives them bread and wine, his body and his blood.
10. The garden and the judgement, 4 April, year 34: He prays in a garden while his disciples sleep. Judas, one of the twelve, hands him over. He is beaten and judged, though he has done nothing wrong, and Pilate, the governor, sends him to be crucified.
11. The cross, 5 April, year 34: Jesus is crucified between two thieves. His mother stands by the cross with John. At noon the sun goes dark. At three in the afternoon he dies, for everyone.
12. The tomb, 5 April, year 34: Joseph of Arimathea and Nicodemus wrap his body and lay him in a new tomb, and a great stone closes it. His soul goes down to Sheol, and he sets free Adam and all who were waiting there.
13. The resurrection, 7 April, year 34: On the third day, before sunrise, the women come to the tomb. The stone is rolled away and the tomb is empty. An angel tells them he is not there. Mary Magdalene sees him alive. Christ is risen.
14. The Mount of Olives, 16 May, year 34: For forty days he comes to his disciples. Thomas, who doubted, sees his wounds and believes. Then, on the Mount of Olives, he blesses them and is taken up to heaven. Two men in white say he will come again in the same way.
15. The Holy Spirit, 26 May, year 34: The disciples are together in one house. A sound like a great wind fills it, and tongues of fire rest on each of them. The Holy Spirit fills them, and they tell the news in every language. That day about three thousand people are baptised.
- Apart from the fifteen, watched from Nazareth, his home (Luke 2:40 and 2:51, Matthew 13:55): Joseph is a carpenter, and the family lives in Nazareth. The child obeys Mary and Joseph. He grows strong and full of wisdom, and the grace of God is on him. Mary keeps all these things in her heart.

Quotes on screen:
- With The Jordan: And in him dwells the spirit of wisdom, And the spirit which gives insight, And the spirit of understanding and of might, And the spirit of those who have fallen asleep in righteousness. (1 Enoch 49:3, translated by R. H. Charles, 1917)
- With The tomb: And in those days shall the earth also give back that which has been entrusted to it, And Sheol also shall give back that which it has received, And hell shall give back that which it owes. (1 Enoch 51:1, translated by R. H. Charles, 1917)
- With The resurrection: For in those days the Elect One shall arise (1 Enoch 51:5, translated by R. H. Charles, 1917)

What the people do with it:
- The news reaches the valley about two to four months after the last scene, and the other towns by road after that. Everyone hears, believes, doubts or never hears on their own. Children of believers often believe, and some people change their mind.
- Those who believe say one of these: They say he is alive. I believe the women. My family still tells of the star. Now I know why it came. I was afraid of dying. I am less afraid now. I went down to the water with my children, and we were baptised. He died and he is risen. I say it to myself while I work.
- Those who doubt say one of these: I buried my own brother. The dead stay where we put them. I was not there. How can I know? I would like it to be true. Someone moved a stone. That is all I can say. People need hope. I need rain.
- About once a year the new believers are baptised.
- When at least twenty people, and one in four, believe, they build a church. Those who believe build a church. It is round, with a cross on its roof.
- The feasts, each kept with one line in the journal and seen in the valley in real time and at an hour every second. Fasika is reckoned as the Ethiopian Church does; Siklet and Fasika need the church.
  - It is Timkat. The people go down to the water in white and remember his baptism.
  - It is Hosanna. The people carry palm branches and tie palm crosses on their heads.
  - It is Siklet, the day of the cross. The church is hung with black, and the people bow down and fast until evening.
  - It is Fasika. The people pray through the night with candles, and at cockcrow the bells ring out. Christ is risen.
  - It is Buhe. Young people crack whips and sing from house to house, and the people give them bread.

## Twenty ideas
Asked for by the owner on 24 December 2026, with the wish that nothing is made twice. Rules are in `js/lives.js` and `js/fortunes.js`, how they look in `js/folkways.js`, buttons and windows in `js/tools.js`, and checks in `tests/folk.test.js`.
- New: a story for every person from birth to death; family trees; four festivals (12 January, 28 May, 21 June, 10 October) that belong to the seasons and never fall on a holy day; a trade map; caravans on foot; old places that are found again; a button to pick a person; photos.
- Added to what was there: weather now comes by itself and brings floods, dry years and hunger; sickness spreads and people care for the sick; herding grew into family flocks with sheep; metals got a mine, ore and bronze; children really learn crafts and reading; quarrels are settled at a gate (it stands alone, without a wall); towns build their own shrines; boats move and ships go to sea; stories travel between towns; moments on the timeline can be pressed; picture quality joined the sound slider.
- Left as it was: coins and markets.
- Nothing here speaks of Jesus, the feasts or the promise. Nazareth has a small flock of its own, and none of the festivals.

## Disasters and recovery
Asked for by the owner on 24 December 2026. Rules are in `js/recovery.js`, how they look in `js/scars.js`, and checks in `tests/life.test.js`.
- It builds on the floods, hunger, sickness and wars that were already there. Most of those still pass as before. Only a grave one leaves a place that has to recover.
- A great sickness comes at most once in about fifty years. It goes from town to town by road. The leader may close the roads, and nearly always does once a town has been through it before. Better medicine makes it rarer and milder.
- After a lost battle a war may reach one of the loser's towns: houses and a building or two burn, and grain is lost. A castle halves the harm.
- Nobody lives in a broken house, and a broken granary, workshop or market does no work until it is mended. Builders mend them one by one, which takes about one to seven years. Other towns send grain and hands, and families move into empty houses.
- For those who died a tall stone is set up in a ring near the town, one for each blow.
- Other towns are struck and recover by the same rules, and it can be seen when you visit them. Nazareth is left out.
- No great blow falls from the day the world is ready for the birth until the last scene of the life of Christ has been told, unless the owner holds the birth back.

## Powers, dreams, moods and what-ifs
Asked for by the owner on 24 December 2026 ("do 1 2 4 5"). A separate sandbox world was on the same list and was not chosen. Rules are in `js/will.js`, windows in `js/above.js`, and checks in `tests/life.test.js`.
- Gentle powers under Step in: soft rain (4), a good harvest (8), a quiet season (10), healing (12) and a gift of food (3). The number is what it costs in belief, for everyone who prays in that place; it comes back over some years. Harvest, quiet and healing can be sent to another town. Where nobody prays yet they are free. Drought, storm, sickness and the sign cost nothing, as before.
- Only how strongly people pray is spent. Whether someone believes the news of the birth or the resurrection is never touched, though people who pray less are a little less ready to believe news they have yet to hear.
- A dream is sent to one grown person of the first town. Within the hour they decide for themselves; those who believe listen more. A dream that is followed lasts a month. A leader can be sent a dream about what matters most, or about peace in a war. It is written in their story.
- Seen from space, every town has a colour and a word for how it feels, the reasons, its belief, and what changed since the owner last stepped in. Nazareth is left out.
- What if: a copy of the world is kept just before the owner steps in or a dream is decided, and before a new leader, a new town, a war, a dry summer or a sickness. Twelve are kept; the oldest always stays. Another outcome is played for ten years on the copy and shown beside what really happened. Moments from before this was built cannot be replayed.
- While the world waits for the birth or a scene of the life of Christ, no power works and no dream is sent. A what-if stops before any of those days and tells nothing of them or of the promise.

## Fifteen ideas
Asked for by the owner on 24 December 2026 ("add all"). Rules are in `js/bonds.js` and `js/wander.js`, how they look in `js/meadow.js`, windows and keys in `js/keep.js`, and checks in `tests/folk.test.js`.
- People: everyone has two natures (brave, shy, funny, stubborn, kind, curious, calm, proud), often one from a parent. They show in what people do, how they talk, a little in how they decide, and in what Claude is told about them. Friendships and rivalries grow from working and quarrelling together. A first hunt, coming of age at sixteen and a first marriage are written in their story.
- Short lines are said at big moments, all from a fixed list. Nobody says one for the birth, the life of Christ, the promise or the feasts, or on those days.
- Watching: the camera can stay with one family, and goes on with the children. Bookmarks sit on the timeline with a small picture; going there does not turn back time. Slow motion slows only what is seen in the valley, not the clock. Each morning tells of the day before, or of the whole time you were away.
- Land: colours, light and what falls through the air follow the year. Wild dogs, horses and cattle wander from town to town, and some are tamed. A river runs past every town and finds a new bed every few decades, round everything that stands. Nazareth has none.
- The map of the places in the life of Christ is painted, not to scale, and shows a place only once its scene has been told. It uses only names from the approved words.
- Notes on a person or a town are the owner's own and are never sent to Claude. The family tree and the chronicle can be saved as pictures. Every main button has a key; the list is under K.

## Witchcraft and magic
Asked for by the owner on 24 December 2026. The owner chose "Believed, as in real history": people believe in magic, but nobody has real power. Rules are in `js/lore.js`, how it looks in `js/charms.js`, and checks in `tests/lore.test.js`.
- From about the year 400 a wise man or woman lives in the last house, with herbs, a kettle and a wishing tree. Herbs can help the sick. Charms only comfort. Some doors have rowan over them against bad luck.
- From about 1000 a star reader has a tower. The readings come true about half the time, by chance. A comet comes about every 76 years and frightens people. From about 1080 somebody tries to turn lead into gold, and never does.
- People tell of omens, and of lights by the lake on some nights.
- When times are hard, fear of witches grows and someone may be blamed. They are heard at the gate. From about 1430 to 1500 there is a law against witchcraft. Most are let go; some are sent away, and a few are put to death. It is told in the journal and never shown. The law ends between about 1690 and 1740, and the names of the dead are read aloud.
- The owner can send the leader a dream to let the accused go, and can try a what-if on a judgement.
- Nothing here speaks of the birth, the life of Christ, the church or the feasts. Claude is told that nobody has real powers.

## Wars, quarrels and protests
The owner asked to see wars, escalations and protests. This replaces the earlier rule that a war is never shown up close.
- A war no longer falls from the sky. Two kingdoms first quarrel, then stop their trade, then gather soldiers at the border, then send a last warning. Each step takes one to two months. At every step it can be talked out, and about six in ten are. A dream of peace or a quiet season also ends it.
- While trade is stopped no caravan goes to the other kingdom, and prices rise a little.
- When soldiers gather, a camp with tents and a fire stands outside the town until the peace.
- The last battle near a town can be watched, again and again for a year: about a minute, by daylight. How they fight follows what they know: spears and shields, then rifles and cannon, then tanks.
- No blood is shown. Those who fall lie down. The soldiers on the field stand for many, and nobody known by name is shown among them. The numbers still come from the rules.
- People protest against hunger, high prices, a war, long working days, smoke, their leader, too few homes, rule from far away, or for a vote. A protest goes from a gathering to a march, a strike and a riot, and may end at any step: the leader gives in, the people go home, or soldiers clear the square. Nobody is killed.
- What they win is real: a new leader, peace, lower prices, a vote, a shorter working day, or a kingdom of their own.
- The valley has a protest about every six years, more often when something is badly wrong. Other towns have them too.
- On the globe a line joins two kingdoms that have fallen out, from yellow to red, and a small sign stands over a battle or a protest.
- Under "Step in" the owner can start a quarrel or unrest, free, like a storm. Each press takes a quarrel one step further.
- None of this happens in Nazareth, on a holy day, or while the birth and the life of Christ are being told.

## New towns, exploration and conquest
The owner asked for more cities, wider territory, conquest and exploration, and for a map on the globe that grows.
- The globe shows what people know. Everything else lies in a light haze. It starts with the land around the valley and grows with every journey, until aircraft show the whole Earth.
- Now and then two or three people set out to where nobody has been. They can be followed on the globe. Most come home and tell what they saw; a few never do. With the compass they also cross the sea.
- They find good places to live. Any full town can send families there. A new town begins with a few huts and grows. There are never more than twelve places besides Nazareth, and they are founded at least 45 years apart.
- About eight lie on land. The others lie across the sea: they have no road, and one travels there by ship.
- Every town has land with a border. It widens with years, people and roads. Kingdoms have a colour each. Where two of them meet, they fall out more often.
- Sometimes a ruler wants every town. They start one quarrel after another, with some years of rest between wars, and take what they win. It ends when they die, lose or grow old. Dreams of peace and quiet seasons still work.
- Who rules four places or more for long enough rules an empire. When the one who held it together dies, it may fall apart.
- A town that was taken remembers it. It may rise and be free again, or fail, with a few dead. The memory fades over the generations.
- A rising is a turning point that can be played another way.
- Nazareth is never found, claimed or conquered, and none of this happens while the birth and the life of Christ are being told.
- An older world opens as it was and goes on from there.
