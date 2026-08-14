// Content blocklist for the word data.
//
// Why this exists: the programmatic word-list pages render every matching word
// as a large tile. A dictionary-complete list therefore prints slurs and
// vulgarities at display size on pages that carry ads — an AdSense
// Publisher-Restrictions problem (ADS-REST-01/02) and an
// ADS-PUB-03 "derogatory content" problem for the ethnic and sexual-orientation
// slurs specifically. Separately, nothing here should ever be handed to a player
// as the day's answer.
//
// Two tiers, because the right treatment differs:
//
//   DISPLAY_BLOCKED — vulgarities, slurs, and clinical anatomy. Removed from the
//     rendered word lists AND from every answer pool. Deliberately NOT removed
//     from valid-guesses: a player who types one still gets it accepted, so the
//     game never feels broken or preachy. The words simply are not printed.
//
//   ANSWER_ONLY_BLOCKED — ordinary English words that are entirely fine to list
//     (players need them accepted and expect to find them) but land badly as the
//     day's solution. Removed from answer pools only; the word lists keep them,
//     because a list missing CRACK or TRAMP is visibly incomplete and undermines
//     the tool's credibility.
//
// Covers 4-, 5-, 6- and 7-letter pools, including plurals and inflections, since
// the site runs all four lengths.

// Kept deliberately tight. An over-broad list is its own failure: a word list
// missing KNOB or CRACKER is visibly wrong and costs the tool more credibility
// than the words ever cost in risk. Anything whose dominant modern sense is
// ordinary English stays out of this tier — see ANSWER_ONLY_LIST below for the
// middle ground.
/** Vulgar, slur, or clinical-anatomy. Hidden from lists and answer pools. */
const DISPLAY_LIST = `
arse arses arsed ass asses asshole
bastard bitch bitches bitchy bollock bollocks boner boners boob boobs
clit clits cock cocks cum cunt cunts
dick dicks dildo dildos douche
fag fags faggot fanny fannies fart farts felch fuck fucks fucked fucker
hooker hookers horny
jizz
labia
minge
nads nutsack
orgasm orgy orgies
pecker penes penis penises phallus piss pissed pisser porn porno pube pubes pubic
pussy queef quim quims
rimjob
scrote scrotum semen shat shit shite shits shitty skank slut sluts
smegma
testes testis tit tits titty turd turds twat twats
vagina vulva
wank wanks wanker whore whores
chink chinks coolie coon coons dago dagos darkie dyke dykes
gook gooks gyp gypped honky injun jap japs kike kikes
mong mongs negro negroes nigga nigger paki pakis
raghead redskin retard retards spic spick spics squaw
tranny wetback wog wogs wop wops yid yids
`;

// Two kinds of word land here: everyday vocabulary that simply reads badly as
// the day's solution (SLAVE, QUEER), and biology/animal-husbandry terms whose
// primary sense is neutral but which are still not what anyone wants revealed
// as a puzzle answer (GONAD, TEAT, SPERM). Both stay in the word lists, because
// players search for them and expect to find them.
/** Ordinary words, kept in lists but never used as an answer. */
const ANSWER_ONLY_LIST = `
bimbo bondage
crack cracks
drunk
gonad gonads gypsy gypsies
harem heroin hussy
junky junkie
nazi nazis
opium
puss
queer queers
rape raped rapes rapist
shag shags sissy slave slaves sperm spunk
teat teats tramp tramps
welsh wench wenches
`;

const toSet = (s) =>
  new Set(
    s
      .trim()
      .split(/\s+/)
      .map((w) => w.toUpperCase())
  );

/** Never rendered in a word list, never an answer. */
export const DISPLAY_BLOCKED = toSet(DISPLAY_LIST);

/** Never an answer, but still listed and still an accepted guess. */
export const ANSWER_ONLY_BLOCKED = toSet(ANSWER_ONLY_LIST);

/** Everything barred from answer pools. */
export const ANSWER_BLOCKED = new Set([...DISPLAY_BLOCKED, ...ANSWER_ONLY_BLOCKED]);

/** True if the word must not appear in a rendered word list. */
export const isDisplayBlocked = (w) => DISPLAY_BLOCKED.has(String(w).toUpperCase());

/** True if the word must not be used as a puzzle answer. */
export const isAnswerBlocked = (w) => ANSWER_BLOCKED.has(String(w).toUpperCase());
