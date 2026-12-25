/**
 * Original sample content for the demo seed (see seed.js).
 * Photos are free-to-use images from Unsplash (https://unsplash.com/license).
 * Writers are fictional demo personas; the articles are original writing.
 */
const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=75`;
const p = (...t) => t.map((x) => `<p>${x}</p>`).join('');
const h = (t) => `<h2>${t}</h2>`;
const quote = (t) => `<blockquote>${t}</blockquote>`;
const list = (...t) => `<ul>${t.map((x) => `<li>${x}</li>`).join('')}</ul>`;

const CATEGORIES = [
  ['Design', 'Visual culture, typography and the craft of making things look right.'],
  ['Technology', 'Tools, code and the ideas shaping how we build.'],
  ['Culture', 'Essays on art, books, food, film and everyday life.'],
  ['Travel', 'Places worth the detour, and the stories they hold.'],
  ['Wellbeing', 'Slow living, routines and looking after your mind.'],
  ['Lifestyle', 'Home, habits and the small decisions that shape a life.'],
  ['Personal Stories', 'First-person essays on change, family and finding your footing.'],
  ['Creativity', 'Making things badly, then better: practice, process and play.'],
  ['Food', 'Kitchens, markets and what it means to feed people well.'],
];

const AUTHORS = {
  maya: { name: 'Maya Linden', email: 'editor@demo.example', bio: 'Writer and designer exploring how things look, work and feel.' },
  arjun: { name: 'Arjun Rao', email: 'arjun@demo.example', bio: 'Software engineer in Bengaluru who writes about calm, maintainable systems.' },
  sofia: { name: 'Sofia Marin', email: 'sofia@demo.example', bio: 'Travel writer chasing slow routes, night trains and the best coffee in every town.' },
  daniel: { name: 'Daniel Okafor', email: 'daniel@demo.example', bio: 'Essayist writing about attention, family and the ordinary days in between.' },
  lena: { name: 'Lena Hoffmann', email: 'lena@demo.example', bio: 'Illustrator and teacher. Believes everyone can draw, given enough bad pages.' },
  priya: { name: 'Priya Nair', email: 'priya@demo.example', bio: 'Home cook and food writer. Most at ease with flour on her sleeves.' },
};

/** Existing stub articles are matched by title and enriched (cover, tags, longer text) only when they are still the untouched demo stubs. */
const ENRICH = {
  'The Quiet Return of Editorial Design on the Web': {
    cover: '1510442650500-93217e634e4c', views: 842,
    excerpt: 'After a decade of cards and carousels, the web is rediscovering print: confident serif headlines, generous margins and a clear sense of hierarchy.',
    content:
      p('For a decade the web optimised for speed of scanning: cards, carousels and endless feeds. Lately something quieter is happening. Designers are borrowing from print again — generous margins, confident serif headlines and a clear sense of hierarchy.',
        'The result is not nostalgia. It is a recognition that long-form reading deserves room to breathe, and that a page can have an editor’s hand in it even when no editor is in the room.') +
      h('Hierarchy is a promise') +
      p('A headline tells you what matters; a deck tells you why; the body rewards you for staying. When each layer is consistent, readers learn the rules in seconds and stop thinking about the interface at all.',
        'Magazines have understood this for a century. A section opener looks different from a sidebar, which looks different from a pull quote, and nobody needs a legend to tell them so. On the web we often flatten everything into identical rounded rectangles and then wonder why nothing stands out.') +
      quote('Good typography is invisible. Great typography is felt.') +
      h('Three things worth borrowing') +
      list('<strong>A real measure.</strong> Keep lines to roughly 60–75 characters. Wide text is tiring text.',
        '<strong>Scale with intent.</strong> Pick a handful of sizes and use them everywhere, instead of inventing a new one for every component.',
        '<strong>Silence.</strong> Whitespace is not wasted space. It is the pause that lets the next sentence land.') +
      h('Restraint is the whole trick') +
      p('Start with a restrained palette, one display typeface and one text typeface, and let whitespace do the heavy lifting. Add motion only where it explains something: a heading that eases in, a card that lifts when you reach for it.',
        'The sites that feel most editorial are rarely the ones with the most ideas. They are the ones that made a few decisions early, and then had the discipline to keep them.'),
  },
  'Building a REST API You Will Still Enjoy in a Year': {
    cover: '1562408590-e32931084e23', views: 615,
    excerpt: 'Most APIs fail because nobody remembers why a route behaves the way it does. Here is how to make the boring parts boring — and keep your future self grateful.',
    content:
      p('Most APIs do not fail because of a clever bug. They fail because nobody can remember why a route behaves the way it does.',
        'A year from now you will be the newest person on your own project. Everything you skipped documenting, every special case you handled “just for now”, will be waiting for you in a file you no longer recognise.') +
      h('Make the boring parts boring') +
      list('Validate input at the edge and fail with useful messages — the field, the rule, the example.',
        'Keep authorisation checks next to the data they protect, not scattered across handlers.',
        'Return the same error shape everywhere, so a client can handle failure once.') +
      p('Consistency is a feature. A new teammate should be able to guess the shape of an endpoint before reading its code. If <em>GET /articles</em> paginates one way and <em>GET /comments</em> another, you have built two APIs and called them one.') +
      h('Treat errors as part of the contract') +
      p('Clients spend half their lives in the unhappy path. Give them a stable status code, a short machine-readable reason and a human sentence they can show as-is. Never leak a stack trace; do log one, with enough context that you can find the request that caused it.') +
      h('Test the seams, not the framework') +
      p('You do not need a test for every line. You do need one for the places where decisions are made: who may edit this article, what happens when the token has expired, what a deleted user leaves behind. Those tests are cheap, fast and they are the ones that save you at 2am.') +
      quote('If the behaviour is surprising, it is a bug, even if the code is correct.') +
      p('Write the README as if the next reader is in a hurry, because they are. One page: how to run it, how to test it, what the environment variables mean. The best API is the one a stranger can start in five minutes.'),
  },
  'Why Slow Mornings Make Better Days': {
    cover: '1783930523805-45a34f8706ef', views: 1204,
    excerpt: 'The phone stays in another room for the first thirty minutes. Water, a window, something warm. It sounds trivial — and that is exactly the point.',
    content:
      p('The phone stays in another room for the first thirty minutes. Water, a window, something warm to drink. It sounds trivial, and that is the point.',
        'For years I treated mornings as a launch sequence: alarm, inbox, shower, rush. I was productive by 9 a.m. and exhausted by 3 p.m., and I assumed that was simply what adulthood cost.') +
      h('Protect the first hour') +
      p('What you do before the world reaches you sets the tone for everything that follows. Treat that hour as the one part of the day that belongs entirely to you. It does not need to be impressive. It needs to be yours.') +
      h('What a slow morning actually looks like') +
      list('Wake at the same time, even on weekends, within about half an hour.',
        'Open the curtains before you open any screen.',
        'Drink a glass of water, then make something warm — tea, coffee, soup if that is your thing.',
        'Spend ten minutes on something with no output: a page of a book, a walk to the corner, stretching.') +
      p('None of this is a productivity hack, and the moment you turn it into a checklist to optimise, it stops working. The value is in the unhurried transition: letting your mind arrive before asking it to perform.') +
      quote('You cannot pour from a cup you have not let fill.') +
      p('Some mornings it falls apart — a sick child, an early flight. That is fine. The habit is not a streak to protect; it is a place to return to. The days I come back to it, I notice the difference by lunchtime: fewer small irritations, longer patience, a clearer idea of what actually matters today.'),
  },
  'Three Days in Lisbon Without a Checklist': {
    cover: '1585208798174-6cedd86e019a', views: 530,
    excerpt: 'Lisbon rewards wandering. Climb a hill with no destination, stop where a tiled facade catches the light, and eat whatever the neighbourhood is eating.',
    content:
      p('Lisbon rewards wandering. Climb a hill with no destination, stop when a tiled facade catches the light, and eat whatever the neighbourhood is eating.',
        'I arrived with a spreadsheet of sights and abandoned it by lunchtime on the first day. The city is built on seven hills, and every one of them has a better idea than your itinerary.') +
      h('Day one: Alfama before the crowds') +
      p('Start early in Alfama, where the lanes are narrow enough that neighbours can pass salt across them. Follow the sound of the yellow tram, then ignore it and take the stairs instead. By ten the viewpoints fill up; at eight you will share them with cats and a man hosing down his step.') +
      h('Day two: drift downhill') +
      p('Cross to Baixa and Chiado, where bookshops share pavements with pastry counters. A <em>pastel de nata</em> is a fine breakfast and an excellent second breakfast. Afterwards, keep walking until you reach the river, and let the afternoon go slack on the waterfront.') +
      h('Day three: the other side') +
      p('Take the ferry across the Tagus. The view back at the city — pastel facades stacked up the hills in the late light — is the one the postcards were trying to be.') +
      quote('A city is best understood at walking pace, with no particular place to be.') +
      p('Go in shoulder season, wear shoes you do not mind scuffing on polished cobbles, and leave one afternoon completely empty. That empty afternoon will be the one you remember.'),
  },
  'Reading Slowly in a Fast Culture': {
    cover: '1577985051167-0d49eec21977', views: 388,
    excerpt: 'Finishing fewer books, but remembering them. That is the quiet promise of slow reading — and it is easier to start than you think.',
    content:
      p('Finishing fewer books, but remembering them. That is the quiet promise of slow reading.',
        'There is a quiet pressure to read faster: audiobooks at double speed, summaries of summaries, a yearly tally to beat. But a book is not a task to clear. It is a conversation, and conversations lose something when you rush them.') +
      h('Slow does not mean difficult') +
      p('Keep a pencil nearby, argue with the margins and let a good paragraph sit for a day before moving on. Read the sentence that made you pause twice. Write one line about each chapter in your own words; if you cannot, you probably have not finished it yet.') +
      h('A few small rules') +
      list('Read fewer things at once — one novel, one non-fiction at most.',
        'Stop books you are not enjoying without guilt. Life is short; so is attention.',
        'Re-read favourites. You will meet a different book each time.') +
      p('After a year of reading this way I had finished fewer books and remembered nearly all of them. I could tell you what I had thought on a train in March about a chapter I read in an armchair. That felt like the actual point of reading all along.'),
  },
  'A Practical Guide to Colour Palettes That Age Well': {
    cover: '1766083274393-e766c4b3d38a', views: 297,
    excerpt: 'Trends fade; relationships between colours do not. Pair one warm, earthy tone with a cool, quiet one — and give both plenty of room.',
    content:
      p('Trends fade; relationships between colours do not. Pair one warm, earthy tone with a cool, quiet one and give both plenty of neutral space.',
        'Open any design-trend roundup from five years ago and you can date it by the colours alone. The palettes that outlive their moment tend to share a few quiet habits.') +
      h('Start with contrast') +
      p('Check every text and background pair for legibility first, then decide how much personality the rest of the palette can carry. A beautiful colour that fails contrast is a decoration, not a design decision.') +
      h('The 60–30–10 habit') +
      list('<strong>60%</strong> a calm neutral that does most of the work — off-white, warm grey, deep ink.',
        '<strong>30%</strong> a supporting tone: a soft blue, a muted sage.',
        '<strong>10%</strong> your accent, used sparingly — a rust, a mustard, a clear coral.') +
      p('Earth tones age gracefully because they come from materials: clay, wood, linen, sand. A powder blue next to a burnt red feels familiar in a way that a neon gradient never will, because you have seen that pairing on old enamel signs and ceramic tiles all your life.') +
      quote('Choose colours you would be happy to see on a wall for ten years.') +
      p('Finally, write your palette down with names and roles — “accent”, “quiet surface”, “ink” — not just hex codes. A palette with a purpose is much harder to water down.'),
  },
};

const NEW_ARTICLES = [
  {
    title: 'The Case for a Smaller, Calmer Home',
    author: 'priya', category: 'Lifestyle', tags: ['home', 'minimalism', 'slow-living', 'decluttering'], views: 764, daysAgo: 1, featured: false,
    cover: '1632830025328-cce71800b9ec',
    excerpt: 'We moved from a three-bedroom house to a one-bedroom flat and got more time, more money and, oddly, more space. Here is what we learned.',
    content:
      p('Two years ago my partner and I swapped a three-bedroom house for a one-bedroom flat with good windows. People asked if we were downsizing because of money. We were not. We were downsizing because we had noticed how much of our lives we spent maintaining rooms we barely entered.') +
      h('The arithmetic of rooms') +
      p('Every room has a quiet cost: cleaning, heating, furnishing, the low-level guilt of an unused desk. When we added it up, the spare room alone took roughly four hours a month to keep presentable. For a room that hosted guests twice a year.') +
      h('What we kept') +
      list('Anything we used weekly, or loved enough to have out in the open.',
        'Books, but only the ones we would re-read or lend.',
        'One good chair each, a table that seats six when extended, and plants that forgive us.') +
      p('The hardest part was not the objects; it was the stories attached to them. A box of old cables is never about cables. We gave ourselves a rule: photograph it, thank it, pass it on. Nearly everything went to someone who wanted it.') +
      h('What changed') +
      p('The first surprise was how small spaces focus a day. The kitchen is ten steps from the sofa, so we cook more. There is nowhere to hide a pile of laundry, so it gets folded. Our rent fell by a third and our weekends filled up with things that happen outside.') +
      quote('A home is not a storage unit for the person you might become.') +
      p('It is not for everyone, and a good small home needs light, storage and a neighbourhood worth walking in. But if you have ever stood in a room you do not use and felt a flicker of tiredness, it might be worth asking what that room is costing you.'),
  },
  {
    title: 'What Happened When I Started Walking Without Headphones',
    author: 'daniel', category: 'Lifestyle', tags: ['walking', 'attention', 'habits', 'city-life'], views: 912, daysAgo: 3, featured: false,
    cover: '1562793440-5e60349d130d',
    excerpt: 'For a month I left the earbuds at home. The city got louder, my head got quieter, and I remembered how many small things I had been missing.',
    content:
      p('I walk about forty minutes to work. For nearly a decade, every one of those minutes had a soundtrack: a podcast, an album, an audiobook I was sure I would finish. Then, one Monday in October, I forgot my earbuds and decided not to go back for them.') +
      h('Week one: the noise') +
      p('The first surprise was how <em>loud</em> everything was. Buses, scaffolding, a stranger’s phone call about a boiler. I felt a bit raw, like I had taken off a coat in cold weather. By Wednesday I was enjoying it, in the way you enjoy a cold swim: mostly because it was over.') +
      h('Week two: the details') +
      p('I started noticing things. A baker who whistled the same four notes every morning. A crack in a wall that had been repaired with a different shade of paint. A tree on my route that turned out to be a fig. I had walked past it for six years.') +
      h('Week three: my own thoughts') +
      p('This was the part I had not expected. With the audio gone, my mind began to wander, and wandering turned out to be useful. I solved a problem at work somewhere near the canal. I remembered to call my sister. I had an idea for an essay — this one — that arrived fully formed at a crossing.') +
      quote('Boredom is not an empty space. It is where your own mind finally gets a turn.') +
      p('I have not given up podcasts, and I do not think headphones are the enemy. But now I choose them, the way I choose a book, instead of using them to fill every gap. Some walks are for listening to someone else. Some are for hearing yourself think. The trick is knowing which kind you need today.'),
  },
  {
    title: 'Kyoto After Dark: A Slow Walk Through Gion and Higashiyama',
    author: 'sofia', category: 'Travel', tags: ['japan', 'kyoto', 'city-guide', 'night-walks'], views: 1311, daysAgo: 0, featured: true,
    cover: '1771773600646-2130f5c67294',
    excerpt: 'When the day-trippers leave, Kyoto’s old lanes fill with lantern light and quiet. A walking route for the hour after dusk.',
    content:
      p('Kyoto at midday is a lovely city shared with several thousand people holding phones. Kyoto after dark belongs to the lanterns, the cobbles and the occasional bicycle. If you only have one free evening, spend it on foot in Higashiyama.') +
      h('Start at the pagoda') +
      p('Begin near Yasaka Pagoda just before sunset. The five storeys rise at the end of a narrow street, and as the light fades the paper lanterns come on one by one. It is the kind of view you stop talking in. Stay until the street empties, which it will, almost suddenly, around seven.') +
      h('Down the stone lanes') +
      p('Follow Ninenzaka and Sannenzaka downhill. The wooden machiya houses lean in on both sides; shopfronts close early and their shutters become part of the scenery. Move slowly, speak softly, and remember that many of these houses are homes.') +
      h('Into Gion') +
      p('Cross to Gion, where the lanes around Hanamikoji are lit by small lamps. You may glimpse a geiko or maiko on her way to an appointment. Do not follow, do not photograph at close range; the neighbourhood has asked visitors, kindly, for this courtesy and it is worth honouring.') +
      h('Practical notes') +
      list('Wear shoes you can walk in for two hours, and a layer in cooler months.',
        'Tea houses close early; eat first, or choose a counter-seat izakaya for later.',
        'Spring and autumn evenings are busiest. A weekday in winter is almost private.') +
      quote('The reward of the night walk is not what you see, but how quietly you see it.') +
      p('End at the river. The Kamo is shallow and wide, and in summer the restaurants build wooden terraces over it. Buy something warm from a konbini, sit on the steps and watch the city settle into itself. You will leave later than you meant to. Everyone does.'),
  },
  {
    title: 'Seven Days on the Dolomites High Route',
    author: 'sofia', category: 'Travel', tags: ['hiking', 'italy', 'dolomites', 'mountains', 'adventure'], views: 1046, daysAgo: 2, featured: true,
    cover: '1786352260444-20539d92fee0',
    excerpt: 'Seven days, one backpack, and a different mountain hut every night. What I packed, what I got wrong, and why I would walk it again tomorrow.',
    content:
      p('Hut-to-hut walking is the most civilised way to be uncomfortable. You carry only what you need, you arrive each evening at a warm room with a hot meal, and in between you walk through some of the most dramatic rock in Europe.') +
      h('The shape of the week') +
      p('Our route followed the classic high path through the Dolomites: roughly five to seven hours of walking a day, with long climbs to passes and knee-testing descents into valleys. The days start early. By two in the afternoon the weather often turns, so the mountains train you to be a morning person.') +
      h('What worked') +
      list('A pack under eight kilos. I regretted every item I did not use, and I regretted nothing I left behind.',
        'Trekking poles. They turned long descents from punishing to merely tiring.',
        'Booking huts months ahead. Summer fills fast, and halfboard dinners are part of the joy.') +
      h('What I got wrong') +
      p('I underestimated the sun and overestimated my boots. Break yours in before you go, and carry blister plasters like they are currency. On day three, a stranger gave me one, and I owe her a glass of wine for the rest of my life.') +
      h('The evenings') +
      p('Nothing prepares you for a hut at nine thousand feet. Long tables, six languages, bowls of barley soup, a shelf of boots drying by the stove. People swap routes and weather forecasts, then fall asleep before it is properly dark.') +
      quote('You do not conquer a mountain. You are permitted, briefly, to walk across it.') +
      p('On the last morning we crossed a pass at sunrise. The valley below was full of cloud and the peaks stood out of it like an archipelago. I have seen a lot of views. That one still comes back when I am on a crowded train, and for a moment, it is quiet.'),
  },
  {
    title: 'Why the Night Train Is Still the Best Way to Cross a Continent',
    author: 'sofia', category: 'Travel', tags: ['trains', 'europe', 'slow-travel', 'sustainable-travel'], views: 521, daysAgo: 6, featured: false,
    cover: '1615378611657-19a2e6d281d0',
    excerpt: 'No airport queues, no lost hotel night, and a window onto a continent going dark. A romantic case for sleeping your way across Europe.',
    content:
      p('Flying is efficient. It is also forgettable. You are lifted out of one city, set down in another and handed a baggage ticket in between. The night train takes the same journey and turns it into the best part of the trip.') +
      h('A hotel that moves') +
      p('You board in the evening, in the middle of a city, with a ticket that includes a bed. You watch the suburbs thin, then the fields, then your own reflection in the window. By morning you wake somewhere unfamiliar with a coffee and a view you did not plan.') +
      h('How to do it well') +
      list('Book a couchette or a sleeper rather than a seat; the extra comfort is worth it.',
        'Pack light and keep valuables on you — a small cross-body bag is ideal.',
        'Bring earplugs, an eye mask and your own snacks. Dining cars are rarer than they used to be.',
        'Check connections: a late arrival can undo the whole trick.') +
      h('The case on paper') +
      p('For journeys of up to about twelve hours, a night train usually emits far less carbon than a flight, and it saves a night of accommodation. It also lets you arrive in the centre of a city instead of an hour out.') +
      quote('There is no jet lag on a journey you were awake for.') +
      p('Is it perfect? No. Services get cancelled, carriages can be old and the rhythm of the rails will not suit every sleeper. But it remains one of the few forms of travel where the going is as good as the getting there. If you have a spare evening and somewhere to be tomorrow, try it once.'),
  },
  {
    title: 'What Pair Programming With an AI Actually Taught Me',
    author: 'arjun', category: 'Technology', tags: ['ai', 'programming', 'productivity', 'craft'], views: 1128, daysAgo: 4, featured: false,
    cover: '1738255654134-1877cb984a8f',
    excerpt: 'Six months of coding alongside an AI assistant. It made me faster at some things, lazier at others — and a better reviewer of my own work.',
    content:
      p('I was sceptical about AI coding assistants for a long time. Then my team adopted one, and for six months I used it daily. I did not become ten times more productive. I did become a different kind of programmer, and mostly a better one.') +
      h('Where it genuinely helps') +
      list('Boilerplate and glue: the config, the tests’ scaffolding, the thing you have written fifty times.',
        'Explaining unfamiliar code. Pasting a gnarly function and asking “what is this doing?” is a superb first step.',
        'A second pair of eyes at 6 p.m. when your own have stopped working.') +
      h('Where it quietly hurts') +
      p('The risk is not wrong code. Wrong code fails loudly. The risk is plausible code: something that compiles, passes the tests you thought to write and is subtly off. Early on I accepted a suggestion that handled time zones in a way that looked fine and was not. It cost a customer a day.') +
      h('The habits that helped') +
      p('I started treating suggestions as a junior colleague’s pull request: read every line, run it, ask why. I also began writing the test first, which turned out to be an excellent way to say precisely what I wanted.') +
      quote('The tool amplifies your judgement. If you have none, it amplifies that, too.') +
      h('The unexpected benefit') +
      p('Explaining a problem in plain language to a machine forces you to understand it. Several times I solved something halfway through typing the question. That rubber-duck effect might be the most valuable feature, and it is free.') +
      p('So: use it, but stay the author. The craft has not moved. It is still understanding the problem, choosing the simplest design, and being able to explain every line to the person who has to maintain it next year. Even if that person is you.'),
  },
  {
    title: 'The Year I Finally Learned to Ask for Help',
    author: 'daniel', category: 'Personal Stories', tags: ['mental-health', 'family', 'growth', 'honesty'], views: 689, daysAgo: 5, featured: false,
    cover: '1623697899811-f2403f50685e',
    excerpt: 'I was raised to believe that coping alone was a virtue. It took a bad winter, a patient friend and a very long phone call to unlearn it.',
    content:
      p('I come from a family of people who say “I’m fine” in the same tone other families say “good morning”. It was a reflex and a point of pride. You handled things. You did not trouble people. If you were drowning, you did it quietly so as not to splash anybody.') +
      h('The winter it stopped working') +
      p('Two years ago I lost a job, a relationship and about eight kilos within the same ten weeks. I kept going to the places I was supposed to go. I kept saying I was fine. One evening I sat in the car outside my own flat for forty minutes, unable to go in, and realised that “fine” had stopped being a description and become a lie I was telling very well.') +
      h('The phone call') +
      p('I rang an old friend, Tomás, and did not say anything important for about a minute. He did not fill the silence. Eventually I said, “I think I’m not okay.” He said, “I know. I was wondering when you’d tell me.”') +
      p('That sentence changed more than any therapy technique would later do, though the therapy helped too. The thing I had feared — being a burden — turned out to be a story I had made up. People did not want less of me. They wanted me to stop hiding.') +
      h('What I understand now') +
      list('Asking for help is a skill, and like any skill it gets easier with practice.',
        'Specific requests work better than vague ones: “Could you come over Thursday?” beats “I’m struggling.”',
        'Letting people help gives them something too — a chance to be useful and close.') +
      quote('Independence is lovely. Isolation just wears its clothes.') +
      p('I still catch myself reaching for “I’m fine”. Now I treat that as a cue rather than an answer. If you are reading this and recognising yourself: you do not have to wait for a bad winter. Ring the Tomás in your life. Chances are they have been waiting by the phone.'),
  },
  {
    title: 'Everything My Grandmother’s Kitchen Taught Me About Patience',
    author: 'priya', category: 'Personal Stories', tags: ['family', 'food', 'memory', 'traditions'], views: 835, daysAgo: 9, featured: false,
    cover: '1581600140682-d4e68c8cde32',
    excerpt: 'She never wrote a recipe down. She taught by letting me stand next to her, stirring, for years. A love letter to slow cooking and the people who hand it on.',
    content:
      p('My grandmother cooked without measuring cups, without timers and, as far as I could tell, without ever being in a hurry. When I asked how much salt, she said, “Enough.” When I asked how long, she said, “Until it is ready.” At nine, this infuriated me. At thirty-four, I think it was the best teaching I have ever received.') +
      h('Standing next to her') +
      p('Her method was proximity. I was handed a wooden spoon and told to keep stirring. I stirred for what felt like my whole childhood. Meanwhile she talked about the neighbours, the weather, the price of onions. The cooking happened in the gaps. So, I realise now, did the teaching.') +
      h('The spice tin') +
      p('A round steel tin lived beside her stove, with seven small bowls inside: mustard seed, cumin, turmeric, red chilli, coriander, fenugreek, asafoetida. She could tell what a dish needed by the smell of the oil. “Listen,” she would say, as the mustard seeds began to pop. “It tells you when.”') +
      h('What patience tastes like') +
      p('There is a particular sweetness that onions get only when you let them go golden in their own time. Rush it with high heat and you get a bitter, browned imitation. I learned this the hard way many times before I remembered her saying it.') +
      quote('You cannot hurry a dal. You can only wait with it, and stir.') +
      p('She is gone now, and I have notebooks full of my attempts to reconstruct her dishes. They are close, never exact. But last winter my niece, who is six, stood on a stool beside me and stirred a pot for an hour while I talked about nothing at all. I did not measure the salt. I said, “Enough.” She rolled her eyes. I smiled. Some recipes only travel by standing next to someone.'),
  },
  {
    title: 'Fifteen Minutes of Watercolour a Day, for a Year',
    author: 'lena', category: 'Creativity', tags: ['watercolour', 'painting', 'habits', 'art'], views: 702, daysAgo: 7, featured: false,
    cover: '1777537953490-b01138e9e91c',
    excerpt: 'I had not painted since school. A year of small daily sketches taught me more about consistency than any course — and made a drawer full of lovely mistakes.',
    content:
      p('I stopped painting at sixteen, when a teacher called my landscape “nice”. I understood this to mean I was not good, and for twenty years I believed it. Last January, I bought a pocket watercolour set and made a promise so small it could not fail: fifteen minutes a day.') +
      h('Why fifteen minutes') +
      p('Big goals invite big excuses. Fifteen minutes fits between the kettle boiling and the bath running. It is too short to be precious and long enough to finish a small thing. By day ten, I had stopped thinking about it. By day thirty, I was missing it on days I skipped.') +
      h('What I painted') +
      list('Whatever was on the table: lemons, a mug, a half-eaten loaf.',
        'The view from the window, in every weather.',
        'Colour swatches — just stripes and puddles, learning what blue does when it meets yellow.') +
      h('What I learned') +
      p('Watercolour punishes control and rewards surrender. The harder I fought a wash, the muddier it got. The paintings I loved were the ones where I let the water make decisions. That felt like a lesson about more than paint.') +
      p('I also learned that improvement is invisible day to day and obvious month to month. In June I lined up the first fifty paintings on the floor. The early ones were stiff and anxious; the later ones had air in them.') +
      quote('Skill is mostly the accumulation of fifteen-minute sessions you did not skip.') +
      p('I have not become a great painter. I have become someone who paints. That, it turns out, was all I needed. If you have a creative thing you stopped doing because someone said “nice”, I would gently suggest: buy the small set. Start with fifteen minutes. Be terrible, happily.'),
  },
  {
    title: 'How to Keep a Sketchbook You Will Actually Use',
    author: 'lena', category: 'Creativity', tags: ['sketching', 'drawing', 'process', 'notebooks'], views: 455, daysAgo: 11, featured: false,
    cover: '1501618669935-18b6ecb13d6d',
    excerpt: 'Most sketchbooks die half-full because they are too precious. Here is how to make one that lives in your bag, gets messy and teaches you something.',
    content:
      p('Everyone owns an expensive, beautiful, nearly empty sketchbook. It sits on a shelf, silently reproaching its owner. The problem is rarely talent. The problem is that we made the book too precious to ruin.') +
      h('Start with a cheaper book') +
      p('Buy a sketchbook you would not mind losing. Plain paper, a sturdy cover, small enough for a coat pocket. The goal is for it to be scruffy within a month. A scruffy sketchbook means a used sketchbook.') +
      h('Rules that help') +
      list('<strong>No page is final.</strong> Tear it out, cover it, draw over it. The book belongs to you, not to a future exhibition.',
        '<strong>Date every page.</strong> Not for posterity — for the pleasure of flipping back and seeing yourself improve.',
        '<strong>Draw what is in front of you.</strong> Not what you think a thing looks like. Your coffee cup, your shoe, the stranger on the train who will never know.',
        '<strong>Time-box it.</strong> Five minutes is plenty. A timer removes the pressure to produce something good.') +
      h('Beat the blank page') +
      p('Begin each session with a warm-up that cannot fail: draw a spiral, a row of circles, your hand. By the time you reach the real subject, your wrist is loose and your inner critic has been politely bored into silence.') +
      quote('A sketchbook is a place to think with a pencil, not to impress anyone.') +
      p('Keep it where you will trip over it: the table by the door, the side pocket of your bag. After six months, give yourself ten minutes with the old pages. You will find a handful you are proud of, and a hundred that taught you something. That is the book doing exactly what it was made for.'),
  },
  {
    title: 'Write Badly on Purpose',
    author: 'daniel', category: 'Creativity', tags: ['writing', 'creativity', 'process', 'habits'], views: 618, daysAgo: 13, featured: false,
    cover: '1505682634904-d7c8d95cdc50',
    excerpt: 'The fastest way out of a blank page is to give yourself permission to be terrible. A defence of the awful first draft.',
    content:
      p('Every writing teacher has a version of the same advice, and most of us ignore it: write badly first. We know it is true. We still sit with a cursor blinking at us, composing perfect opening sentences in our heads and typing none of them.') +
      h('Why perfect openings are a trap') +
      p('A good first line feels like a promise you now have to keep. So we hold back, tweak, delete, and go and make tea. Meanwhile, the real work — working out what we think — is not happening. We are polishing something that does not yet exist.') +
      h('The awful-draft method') +
      list('Set a timer for twenty minutes and write without stopping, correcting or looking back.',
        'Aim to write something deliberately mediocre. Clichés are welcome. Typos are welcome.',
        'When the timer rings, close the document. Do not read it. Come back tomorrow.') +
      p('It sounds ridiculous, and it works for a quiet reason. Bad drafts are cheap. When nothing is at stake, you take risks you would never take on a “good” draft: odd phrasings, tangents, sentences you did not know you had.') +
      h('The magic of tomorrow') +
      p('The next day, you read it with fresh eyes, and something curious happens. Among the clumsy paragraphs there are two or three sentences that are alive. They were buried in the mess. You would never have found them if you had been editing as you went.') +
      quote('You can fix a bad page. You cannot fix a blank one.') +
      p('Most of this essay began as a bad draft, incidentally. The first version had a paragraph about my cat that went nowhere and an opening that was nearly unreadable. I kept the cat out and the idea in. Nobody will ever see the first draft — and that is exactly why it was worth writing.'),
  },
  {
    title: 'A Beginner’s Honest Guide to Sourdough',
    author: 'priya', category: 'Food', tags: ['baking', 'sourdough', 'bread', 'recipes', 'beginners'], views: 977, daysAgo: 8, featured: true,
    cover: '1603984042729-a34adc2ac9d0',
    excerpt: 'Your first loaf will probably be a brick. That is fine. A calm, no-nonsense guide to starters, shaping and the patience that makes bread good.',
    content:
      p('I have baked a lot of terrible sourdough. Loaves you could use as doorstops. Loaves that spread out like pancakes. A loaf so sour it made my eyes water. If you are starting out, I want you to know that this is a normal part of learning, and that the bread is still edible, usually with enough butter.') +
      h('Your starter is a pet, not a recipe') +
      p('A starter is flour and water that has been left alone long enough for wild yeast and bacteria to move in. Feed it regularly — equal weights of flour and water — and keep it somewhere warm. It will bubble, smell faintly of apples and yoghurt and, if you are lucky, double in size within a few hours.') +
      h('A simple rhythm') +
      list('<strong>Evening:</strong> mix flour, water and a spoonful of active starter. Rest overnight.',
        '<strong>Morning:</strong> add salt, fold the dough every half hour for a couple of hours.',
        '<strong>Afternoon:</strong> shape the loaf and tuck it into the fridge overnight for a slow, flavourful rise.',
        '<strong>Next day:</strong> bake hot, in a preheated Dutch oven, with the lid on for the first half.') +
      h('Common beginner mistakes') +
      p('Using starter that has not risen yet, cutting the proof short, and impatience at the cutting board. A loaf needs at least an hour to cool, because the crumb is still setting. Slice early and you will get gummy bread and a lesson in self-control.') +
      quote('Bread is mostly time, with a little flour in it.') +
      p('Keep notes: the temperature of your kitchen, how long the dough rested, what the crumb looked like. After six or seven loaves you will start to read the dough rather than the recipe. That is when it becomes a hobby rather than a project. Start Friday. Eat Sunday. Forgive yourself everything in between.'),
  },
  {
    title: 'The Five-Spice Drawer: Cooking Well With Almost Nothing',
    author: 'priya', category: 'Food', tags: ['spices', 'cooking', 'pantry', 'weeknight-dinners'], views: 540, daysAgo: 15, featured: false,
    cover: '1716816211590-c15a328a5ff0',
    excerpt: 'You do not need forty jars. Five spices, used well, will carry you through most weeknights. A short guide to building a drawer that works.',
    content:
      p('A well-meaning relative once gave me a rack of forty-two spices for my birthday. Within a year, thirty of them had faded to dust. What I actually used, again and again, would have fit in a small drawer. This is that drawer.') +
      h('The five') +
      list('<strong>Cumin seed</strong> — earthy and warm. Toast it in oil until it crackles, and a plain pot of lentils becomes dinner.',
        '<strong>Smoked paprika</strong> — instant depth for eggs, potatoes, roast vegetables and soups.',
        '<strong>Turmeric</strong> — a little goes a long way; colour, gentle bitterness and an anchoring warmth.',
        '<strong>Coriander seed</strong> — floral and citrusy, wonderful ground fresh over roasted carrots.',
        '<strong>Black peppercorns</strong> — freshly ground, always. Pre-ground pepper is a different, sadder ingredient.') +
      h('Buy whole, grind small') +
      p('Whole spices keep their flavour for years; ground ones lose theirs in months. A cheap blade grinder, or an old mortar and pestle, is a very good investment. Toast in a dry pan for thirty seconds first and the smell alone will tell you you have done it right.') +
      h('A dinner from the drawer') +
      p('Heat a little oil. Add cumin seeds, then chopped onion, and cook slowly until sweet. Stir in turmeric and paprika, a tin of tomatoes and a tin of chickpeas. Simmer for twenty minutes. Finish with salt, pepper, a squeeze of lemon and ground coriander. It costs less than a takeaway coffee and feeds four.') +
      quote('Good cooking is less about more ingredients and more about knowing a few of them very well.') +
      p('Start with these five, learn what each one does, and add a sixth only when you notice a gap. Your drawer will end up as individual as your cooking — and, crucially, none of it will have faded to dust.'),
  },
  {
    title: 'Night Markets and the Quiet Art of Eating Together',
    author: 'sofia', category: 'Culture', tags: ['food-culture', 'street-food', 'travel', 'community'], views: 648, daysAgo: 10, featured: false,
    cover: '1769352030615-dd6f7bb99ae9',
    excerpt: 'Plastic stools, shared tables, smoke and noise. Night markets might be the world’s most democratic restaurants — and a lesson in how to eat with strangers.',
    content:
      p('Somewhere between the first skewer and the third, you stop being a visitor. That is the quiet magic of a night market. The lights, the noise, the smoke curling around the lanterns: it all conspires to make you part of something, whether you speak the language or not.') +
      h('No menu, no problem') +
      p('The best strategy is to follow the queue. A line of locals in front of a small stall is a better review than any star rating. Point, smile, hold up the right number of fingers. Most vendors have a gift for understanding exactly what you want from remarkably little.') +
      h('The architecture of the table') +
      p('Seating is usually communal, low stools around a shared surface. You find yourself elbow to elbow with a family, a group of office workers, a student on her own. It is hard to stay anonymous in a place where the soup arrives in the same breath as your neighbour’s advice.') +
      h('A few etiquette notes') +
      list('Carry small bills and cash; many stalls do not take cards.',
        'Watch how others eat before you start — some dishes involve dipping, wrapping or sharing.',
        'Do not linger on a packed table once you are done; leave room for the next hungry person.',
        'Try one thing that unsettles you. It is often the best bite of the night.') +
      quote('A shared table is the oldest social network there is.') +
      p('Night markets are also, increasingly, endangered. Rents rise, city regulations tighten and the stalls get replaced by tidier things. If there is one near you, go. Go hungry, go curious and go with people you would like to talk to. Order too much, and finish it all.'),
  },
];

module.exports = { CATEGORIES, AUTHORS, ENRICH, NEW_ARTICLES, img };
