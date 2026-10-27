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
// Covers the 3- to 11-letter pools, including plurals and inflections, since
// the site runs every length.

// Kept deliberately tight. An over-broad list is its own failure: a word list
// missing KNOB or CRACKER is visibly wrong and costs the tool more credibility
// than the words ever cost in risk. Anything whose dominant modern sense is
// ordinary English stays out of this tier — see ANSWER_ONLY_LIST below for the
// middle ground.
/** Vulgar, slur, or clinical-anatomy. Hidden from lists and answer pools. */
const DISPLAY_LIST = `
arse arses arsed ass asses asshole
bastard bastards bestiality bitch bitches bitchy bollock bollocks boner boners boob boobs blowjobs bullshit
clit clitoris clits cock cocks cum cunt cunts
dick dicks dildo dildos douche
fag fags faggot fanny fannies fart farts felch foreskin fuck fucks fucked fucker
gangbang genitals
hooker hookers horny
jizz
labia
masturbate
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
raghead redskin redskins retard retarded retards testicles testicular spic spick spics squaw
tranny wetback wog wogs wop wops yid yids
`;

// Two kinds of word land here: everyday vocabulary that simply reads badly as
// the day's solution (SLAVE, QUEER), and biology/animal-husbandry terms whose
// primary sense is neutral but which are still not what anyone wants revealed
// as a puzzle answer (GONAD, TEAT, SPERM). Both stay in the word lists, because
// players search for them and expect to find them.
/** Ordinary words, kept in lists but never used as an answer. */
const ANSWER_ONLY_LIST = `
bimbo bondage bum
crack cracks
drunk
god gonad gonads gypsy gypsies
harem heroin hun hussy
jew junky junkie
mammy mammies
nazi nazis nip
opium
pee puss
queer queers
rape raped rapes rapist
sex shag shags sissy slave slaves sperm spunk
teat teats tramp tramps
welsh wench wenches
`;

// The 8- and 9-letter pools reach far deeper into a web-frequency list than
// the shorter pools do, and surface a band they never hit: sexual terms,
// violent death, cancers, hard drugs. Same rule as above — accepted as a
// guess, never handed out as the answer.
const ANSWER_ONLY_LIST_LONG = `
abortion
bisexual bombings breasted
cannabis cleavage crippled
diarrhea
erectile erection
genocide
homicide
killings
lesbians leukemia lymphoma
massacre melanoma morphine murdered murderer
narcotic
oriental overdose
plumpers pussycat
sexually spanking stripper suicidal suicides swingers syphilis
tortured
vibrator vomiting
abductions abduction abortions assassins assaulted
bisexuals brunettes
cancerous carcinoma crucified
diarrhoea
erections extremist
hijackers hijacking hillbilly holocaust
impotence
kidnapped lactating lactation
marijuana menopause menstrual methadone militants murderers murdering murderous
narcotics
ovulation
pantyhose perverted psychotic
seduction seductive sexuality slaughter spankings squirters squirting strippers
terrorism terrorist threesome
urination
vibrators virginity
aboriginal aborigines amputation atrocities
carcinomas castration centerfold
euthanasia
homophobia homophobic homosexual
jockstraps
kidnappers kidnapping
lesbianism lovemaking
menopausal mutilation
perversion prostitute
schoolgirl sensuality striptease
terrorists threesomes
undressing
voluptuous
aboriginals amphetamine amputations aphrodisiac assassinate
bisexuality
cannibalism centerfolds circumcised confederacy confederate crucifixion cunnilingus
decapitated defloration dismembered
ejaculating ejaculation
fornication
hemorrhoids hillbillies homosexuals
impregnated infanticide intercourse interracial
masochistic masturbates miscarriage molestation
orientalism
perversions pornography promiscuity promiscuous prostitutes
retardation
schoolgirls seductively slaughtered supremacist
terrorizing transsexual
masturbator masturbated sexualities voyeuristic
stillbirths mutilations abortionist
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
export const ANSWER_ONLY_BLOCKED = toSet(ANSWER_ONLY_LIST + ANSWER_ONLY_LIST_LONG);

/** Everything barred from answer pools. */
export const ANSWER_BLOCKED = new Set([...DISPLAY_BLOCKED, ...ANSWER_ONLY_BLOCKED]);

/** True if the word must not appear in a rendered word list. */
export const isDisplayBlocked = (w) => DISPLAY_BLOCKED.has(String(w).toUpperCase());

/** True if the word must not be used as a puzzle answer. */
export const isAnswerBlocked = (w) => ANSWER_BLOCKED.has(String(w).toUpperCase());
