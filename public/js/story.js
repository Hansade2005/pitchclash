// World Tour story: the crew, a rival boss per country, and the talk scenes between races.
// Pure data (no imports) so tools/voices/build_voices.mjs can read it to record every line.
// Spoken lines never use the player's name; subtitles show it where {name} appears in `show`.

export const CAST = {
  player: { name: '{name}', role: 'Driver', person: 'hans', voice: 'am_liam', speed: 1.0, color: '#35f0ff' },
  kofi: { name: 'Kofi', role: 'Crew chief', person: 2, voice: 'am_onyx', speed: 0.95, color: '#ffc21f' },
  lena: { name: 'Lena', role: 'Crew driver', person: 9, voice: 'af_heart', speed: 1.0, color: '#ff7ab8' },
  rex: { name: 'Rex Vance', role: 'Three-time World Tour champion', person: 8, voice: 'am_fenrir', speed: 0.95, color: '#ff4a3d' },
};

// one boss per country, in World Tour order (data.js COUNTRIES). tier picks their ride: 0 = cheapest of the class, 1 = the best.
export const BOSSES = {
  cm: { name: 'Serge "Le Lion" Ekambi', voice: 'am_puck', person: 0, tier: 0.15, city: 'Douala' },
  us: { name: 'Jax Turner', voice: 'am_eric', person: 4, tier: 0.2, city: 'New York' },
  br: { name: 'Rafaela Santos', voice: 'af_nova', person: 1, tier: 0.25, city: 'Rio' },
  fr: { name: 'Margaux Vidal', voice: 'bf_isabella', person: 3, tier: 0.3, city: 'Paris' },
  uk: { name: 'Oliver Grant', voice: 'bm_daniel', person: 6, tier: 0.35, city: 'London' },
  ae: { name: 'Zayd Al-Fahim', voice: 'am_echo', person: 4, tier: 0.45, city: 'Dubai' },
  jp: { name: 'Ren Takeda', voice: 'am_adam', person: 0, tier: 0.5, city: 'Tokyo' },
  it: { name: 'Luca Bellini', voice: 'bm_lewis', person: 6, tier: 0.55, city: 'Rome' },
  ng: { name: 'Tunde "Eko" Bakare', voice: 'am_michael', person: 4, tier: 0.6, city: 'Lagos' },
  mx: { name: 'Valeria Cruz', voice: 'af_kore', person: 5, tier: 0.65, city: 'Mexico City' },
  de: { name: 'Klaus Brenner', voice: 'bm_george', person: 6, tier: 0.75, city: 'Berlin' },
  za: { name: 'Thabo Mokoena', voice: 'am_puck', person: 0, tier: 0.8, city: 'Cape Town' },
  eg: { name: 'Amira Haddad', voice: 'af_bella', person: 7, tier: 0.85, city: 'Cairo' },
  cn: { name: 'Wei Long', voice: 'am_adam', person: 4, tier: 0.9, city: 'Shanghai' },
  au: { name: 'Rex Vance', voice: 'am_fenrir', person: 8, tier: 1.0, city: 'Sydney', rex: true },
};

// per country: arrival (Kofi sets the scene, the boss taunts, you answer, the boss names the bet),
// the Grand Final pink-slip challenge, and the boss conceding.
const C = {
  cm: { kofi: 'Home soil. Douala streets, Yaoundé hills. Everybody here knows this crew.', taunt: 'Kofi brought a new driver to my city? In Cameroon, the lion eats first.', reply: 'Then I hope you are hungry. I am.', bet: 'Put your credits where your mouth is. Beat me, and I pay double.', lena: 'Serge brakes late into every corner. Let him. Pass him on the exit.', slip: 'Grand Final. Winner takes the loser\'s ride. Pink slips, my friend.', concede: 'The lion bows. Take the keys. You earned them.' },
  us: { kofi: 'New York. Big lights, bigger egos. Miami waits after that.', taunt: 'Nice garage. Shame the World Tour ends for you in Manhattan.', reply: 'Funny. I was about to say the same thing.', bet: 'Here in America we bet big. Let us see if you can cover it.', lena: 'Jax lives on nitro. Make him burn it early, then sit in his slipstream.', slip: 'Final race, rookie. My car against yours. Sign the slip.', concede: 'Okay. Okay. You can drive. The keys are yours.' },
  br: { kofi: 'Rio by the beach, São Paulo in the rain. Watch the puddles.', taunt: 'You came all the way to Rio to lose? Very brave.', reply: 'I came for the sunshine. The trophy is a bonus.', bet: 'Make it interesting. A bet on who reaches the flag first.', lena: 'Rafaela is fast in the wet. Take the shortcut before she does.', slip: 'The Grand Final. Pink slips. No crying when you lose your car.', concede: 'Obrigada for the race. Take my car. Drive it with style.' },
  fr: { kofi: 'Paris boulevards and the Riviera coast. Elegant. Also very fast.', taunt: 'Your racing line is so... enthusiastic. How charming.', reply: 'Charming and fast. Watch the back of my car.', bet: 'A small wager between professionals, then.', lena: 'Margaux never misses an apex. So beat her down the straights.', slip: 'For the final, we raise the stakes. Your car against mine.', concede: 'Magnifique. I did not think it possible. The car is yours.' },
  uk: { kofi: 'London, and it is raining. Of course it is raining.', taunt: 'Lovely weather for losing, isn\'t it?', reply: 'Rain or shine, I will be ahead of you.', bet: 'Fancy a flutter on the result? Gentleman\'s bet.', lena: 'Oliver hates traffic. Stay close and let the city slow him down.', slip: 'Grand Final. Pink slips on the table, old sport.', concede: 'Jolly well driven. Take her. Look after her.' },
  ae: { kofi: 'Dubai. Gold, glass and sand. And very expensive cars.', taunt: 'I have six cars faster than yours. Parked. In my lobby.', reply: 'Then bring the fastest one. I want a real race.', bet: 'Money is not a problem for me. Is it a problem for you?', lena: 'The desert track is wide open. Draft him on the long straights.', slip: 'For the final, I will bet my car. Will you bet yours?', concede: 'Impressive. Keep the car. I have six more.' },
  jp: { kofi: 'Tokyo at night, and the mountain road at Fuji. Respect both.', taunt: 'Speed is easy. Control is everything. You have neither.', reply: 'Then this will be a short lesson.', bet: 'A bet, then. The road will decide.', lena: 'Ren drifts every corner. Fill your nitro in his smoke.', slip: 'The Grand Final. We race for pink slips, as tradition says.', concede: 'You drove with honour. The car is yours.' },
  it: { kofi: 'Rome, then Monza. The temple of speed. Do not embarrass me.', taunt: 'In Italy, we invented the fast car. You only borrowed one.', reply: 'Then I will return it. After I win.', bet: 'Andiamo. Put your money down and we race.', lena: 'Monza is all straights. Save your nitro for the last one.', slip: 'Grand Final. My car or yours. Firma qui, sign here.', concede: 'Bravo. Bravissimo. Take the car, and take care of it.' },
  ng: { kofi: 'Lagos. The busiest streets in Africa. Eyes open, champ.', taunt: 'Lagos traffic eats drivers like you for breakfast.', reply: 'Then I hope Lagos likes fast food.', bet: 'Talk is cheap here. Credits are not. Let us bet.', lena: 'Tunde knows every gap in this city. Watch where he goes.', slip: 'Final race. Winner takes the car. No wahala, no excuses.', concede: 'Ah, you try. You really try. The car is yours.' },
  mx: { kofi: 'Mexico City, then the coast at Cancún. Fiesta time.', taunt: 'Everybody comes to Mexico for the party. You came to lose.', reply: 'I came for the party. Winning is the party.', bet: 'Then let us bet on it, amigo.', lena: 'Valeria takes the dirt trail every lap. Our bikes love that trail too.', slip: 'The Grand Final. Pink slips, and the winner drives home.', concede: 'Increíble. You are the real thing. Take the keys.' },
  de: { kofi: 'Berlin, and the Black Forest. Precise people. Precise cars.', taunt: 'Your car is noisy. Your driving is noisier. Neither is fast.', reply: 'Noisy is fine. You will hear me coming.', bet: 'A wager. I prefer my bets... efficient.', lena: 'Klaus never makes mistakes. So make him race in traffic.', slip: 'Final race. I offer my car. You will offer yours. Agreed?', concede: 'Ja. Good. Very good. The car is yours.' },
  za: { kofi: 'Cape Town by the mountain, then Johannesburg. Big skies here.', taunt: 'The Cape winds will blow you right off my track.', reply: 'Then I will ride the wind past you.', bet: 'Lekker. Let us make a bet on it.', lena: 'Thabo is strong in the jumps. Land straight and you will catch him.', slip: 'Grand Final, my friend. We race for the cars.', concede: 'Sharp, sharp. You beat me fair. Take her.' },
  eg: { kofi: 'Cairo and the pyramids. Five thousand years old. Still watching.', taunt: 'The pyramids have seen every challenger fall. You are next.', reply: 'The pyramids have never seen me drive.', bet: 'Then bet on it. The desert keeps every promise.', lena: 'Amira saves her nitro for the final straight. Save yours too.', slip: 'For the Grand Final, the stakes are our cars.', concede: 'You are faster than the desert wind. The car is yours.' },
  cn: { kofi: 'Shanghai lights, then the Great Wall pass in the snow. Last stop before Rex.', taunt: 'Rex Vance trained me. You will not get past me to reach him.', reply: 'Then tell Rex I said hello. Right after this race.', bet: 'A wager. Rex likes to hear about my winnings.', lena: 'Wei drives like Rex. Clean lines. Be cleaner.', slip: 'Final race. Pink slips. Rex is watching.', concede: 'Rex was wrong about you. Take the car. Go and find him.' },
  au: { kofi: 'Sydney. The end of the World Tour. And he is waiting for us.', taunt: 'Fourteen countries. Not bad, rookie. But this is my house.', reply: 'You said I would be seeing your tail lights. Let us find out.', bet: 'I will even let you bet against me. I like taking money.', lena: 'This is it. Everything we learned. Everything. Go.', slip: 'The final race of the World Tour. My car, my title, against everything you have.', concede: 'I... lost. You are the champion now. The car is yours. So is the crown.' },
};

const L = (who, text, extra = {}) => ({ who, text, ...extra });
// every scene: { id, banner (country flag on the garage wall), cast (who stands in the scene), boss, lines }
export function sceneTourIntro() {
  return { id: 'intro', banner: 'cm', cast: ['player', 'kofi', 'lena', 'rex'], lines: [
    L('kofi', 'Welcome to the crew, champ. This garage is home now.'),
    L('lena', 'Fifteen countries. Thirty circuits. One World Tour.'),
    L('rex', 'So this is the rookie Kofi keeps talking about.'),
    L('player', 'And you are?'),
    L('rex', 'Rex Vance. Three-time World Tour champion. Learn the name. You will be seeing my tail lights.'),
    L('kofi', 'Ignore him. Win in Cameroon first. Then we talk about Rex.'),
    L('lena', 'Before every race you can bet your credits. Win the bet and the money multiplies. Lose it, and it is gone.'),
    L('kofi', 'And in every Grand Final, the boss puts their car on the line. Win, and it is ours.'),
  ] };
}
export function sceneArrive(cid) {
  const c = C[cid]; return { id: cid + '_in', banner: cid, cast: ['player', 'kofi', 'lena', 'boss'], boss: cid, lines: [
    L('kofi', c.kofi), L('boss', c.taunt), L('player', c.reply), L('boss', c.bet), L('lena', c.lena),
  ] };
}
export function sceneFinal(cid) {
  const c = C[cid]; return { id: cid + '_fin', banner: cid, cast: ['player', 'kofi', 'boss'], boss: cid, lines: [
    L('boss', c.slip), L('player', 'Deal. Keys on the table.'), L('kofi', 'Careful, champ. Lose this one and it costs us.'),
  ] };
}
export function sceneWon(cid, nextName) {
  const c = C[cid], last = !nextName; return { id: cid + '_won', banner: cid, cast: ['player', 'kofi', 'lena', 'boss'], boss: cid, lines: last ? [
    L('boss', c.concede), L('lena', 'We did it. World Tour champions!'), L('kofi', 'I knew it from the first day, champ. The whole world knows your name now.'),
  ] : [
    L('boss', c.concede), L('lena', 'Another flag for the wall!'), L('kofi', 'Pack the truck, crew. Next stop, ' + nextName + '.', { next: true }),
  ] };
}
// every scene that exists, for the voice recorder
export function allScenes(countryIds, names) {
  const out = [sceneTourIntro()];
  countryIds.forEach((cid, i) => { out.push(sceneArrive(cid), sceneFinal(cid), sceneWon(cid, names[i + 1] || null)); });
  return out;
}
// speaker voice for a line in a scene
export function voiceOf(sc, line) { return line.who === 'boss' ? { voice: BOSSES[sc.boss].voice, speed: 1.0 } : { voice: CAST[line.who].voice, speed: CAST[line.who].speed }; }
// file name of a recorded line: scene id + line index + a hash of voice and text, so edited lines get re-recorded
export function lineFile(sc, i) { const l = sc.lines[i], v = voiceOf(sc, l); let h = 2166136261; for (const ch of v.voice + '|' + l.text) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return `${sc.id}_${i}_${h.toString(36)}.mp3`; }
