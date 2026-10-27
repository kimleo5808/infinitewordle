// Generate answer + valid-guess word lists for a given word length.
//
// Strategy:
//   valid-guesses[N] = every length-N lowercase a-z word in a large English
//                      dictionary (dwyl/english-words words_alpha.txt).
//   answers[N]       = the most COMMON length-N words — the intersection of
//                      the dictionary set with a frequency list
//                      (Norvig count_1w.txt), ranked by frequency and capped.
//                      Profanity/slur blocklist applied to BOTH.
//   For N >= 8 the answer pool must ALSO be in ENABLE (a lowercase-only
//   word-game lexicon). At these lengths the frequency list is dominated by
//   proper nouns (SCOTLAND, DECEMBER, MICHIGAN) the name DBs miss, and ENABLE
//   simply has no capitalised words.
//   For N <= 3 ENABLE replaces the dictionary outright, for guesses too: the
//   short end of both lists is mostly abbreviations (USA, DEC, FAQ, CPU) that
//   ENABLE leaves out. The 4- to 7-letter pools are left exactly as shipped.
//
// Sources are downloaded once and cached under scripts/.cache/.
//
// Run:  node scripts/generate-wordlists.mjs 6        (length, default 6)
//       node scripts/generate-wordlists.mjs 6 3000   (length, answer cap)
// Output: src/data/answers-<N>.json, src/data/valid-guesses-<N>.json

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const CACHE = join(__dirname, '.cache');

const LENGTH = parseInt(process.argv[2] || '6', 10);
const ANSWER_CAP = parseInt(process.argv[3] || '3000', 10);

const SOURCES = {
  dict: {
    url: 'https://raw.githubusercontent.com/dwyl/english-words/master/words_alpha.txt',
    file: join(CACHE, 'words_alpha.txt'),
  },
  freq: {
    url: 'https://norvig.com/ngrams/count_1w.txt',
    file: join(CACHE, 'count_1w.txt'),
  },
  firstNames: {
    url: 'https://raw.githubusercontent.com/smashew/NameDatabases/master/NamesDatabases/first%20names/all.txt',
    file: join(CACHE, 'names-first.txt'),
  },
  surnames: {
    url: 'https://raw.githubusercontent.com/smashew/NameDatabases/master/NamesDatabases/surnames/all.txt',
    file: join(CACHE, 'names-sur.txt'),
  },
  enable: {
    url: 'https://raw.githubusercontent.com/dolph/dictionary/master/enable1.txt',
    file: join(CACHE, 'enable1.txt'),
  },
};

const ENABLE_MIN_LENGTH = 8;
const SHORT_MAX_LENGTH = 3;
const USE_ENABLE = LENGTH >= ENABLE_MIN_LENGTH || LENGTH <= SHORT_MAX_LENGTH;

// Proper-noun handling for the ANSWER pool (NOT valid-guesses).
// A candidate flagged by BOTH the first-name AND surname databases is treated
// as a proper noun (high precision). These ~20 are legit common words that
// happen to also be names — keep them as answers.
const NAME_WHITELIST = new Set([
  'SILVER', 'SPRING', 'WINTER', 'FOREST', 'CHANCE', 'MARINE', 'MARINA',
  'GOLDEN', 'PORTAL', 'HUNTER', 'JUNIOR', 'PRINCE', 'BRIGHT', 'TEMPLE',
  'CHERRY', 'MODEST', 'VIOLET', 'CORONA', 'AUGUST', 'LATINO', 'PASTOR',
  'SULTAN', 'SHEIKH',
  // 3-letter
  'SUN', 'RAM', 'PAN', 'JOY', 'HUG', 'JAY', 'DIN', 'FAN', 'MAN', 'CAN',
  'RAN', 'VAN', 'SON', 'ION', 'COY', 'GUY', 'ERA', 'ALE', 'BUD', 'DOT',
  'GAL', 'HUE', 'KIN', 'LOT', 'MAY', 'PAL', 'PAT', 'POP', 'RAY', 'RIM',
  'ROB', 'SEE', 'SOW',
]);

// Geographic proper nouns common enough to surface in the frequency list but
// not always double-flagged by the name DBs. Removed from answers.
const GEO_BLOCKLIST = new Set([
  'EUROPE', 'AFRICA', 'VENICE', 'MEXICO', 'CANADA', 'RUSSIA', 'BRAZIL',
  'POLAND', 'NORWAY', 'SWEDEN', 'GREECE', 'TURKEY', 'ATHENS', 'LONDON',
  'VIENNA', 'MUNICH', 'ZURICH', 'NAPLES', 'OTTAWA', 'BOSTON', 'DENVER',
  'QUEBEC', 'ALASKA', 'HAWAII', 'NEVADA', 'OREGON', 'KANSAS', 'KUWAIT',
  'TAIWAN', 'TAIPEI', 'MOSCOW', 'ANGOLA', 'MALAWI', 'ZAMBIA', 'GUINEA',
  'PANAMA', 'GENEVA', 'PRAGUE', 'WARSAW', 'DUBLIN', 'NORWAY', 'TUCSON',
  'FRESNO', 'NASSAU', 'MANILA', 'BERGEN', 'DARWIN', 'CANCUN', 'BIKINI',
  // residual place/brand/ethnonym stragglers surfaced during review
  'BERLIN', 'MADRID', 'MONACO', 'TOLEDO', 'DURHAM', 'SURREY', 'SUSSEX',
  'HAVANA', 'MALAGA', 'DURBAN', 'RAMADA', 'DORADO', 'NAVAJO', 'NGUYEN',
  'SUZUKI', 'HUDSON', 'ALAMOS', 'OBISPO', 'POMONA', 'BLAINE', 'CASPER',
  'DUNLOP', 'HARMAN', 'BLANCO', 'PADRES', 'BRUINS', 'SOLEIL', 'LAGUNA',
  'ASIANS', 'KAISER', 'MERCER', 'BECKER', 'HOLDEN', 'MADDEN', 'ABBOTT',
  'TALBOT', 'CROSBY', 'LAWSON', 'REEVES', 'HUGHES', 'WATSON', 'GIBSON',
  'MURPHY', 'DAWSON', 'RHODES', 'STEELE', 'FRASER', 'PIERCE', 'CLARKE',
  // short/long proper-noun stragglers surfaced in 4- and 7-letter pools
  'SEAN', 'RAVI', 'OPEC', 'ORLEANS',
  // 8-letter words ENABLE lists in lowercase but whose dominant sense is a
  // place, person, brand or programme
  'COLORADO', 'FLORENCE', 'SHANGHAI', 'SOMERSET', 'MIDLANDS', 'EMIRATES',
  'EGYPTIAN', 'BETHESDA', 'SHETLAND', 'GUERNSEY', 'BORDEAUX', 'PIEDMONT',
  'BILLINGS', 'HOLLANDS', 'FLINDERS', 'PRINCIPE', 'CATHOLIC', 'EINSTEIN',
  'JOHANNES', 'VERONICA', 'CLARENCE', 'PRENTICE', 'SHERLOCK', 'HERCULES',
  'BENEDICT', 'NAPOLEON', 'ROUSSEAU', 'SCHILLER', 'WARCRAFT', 'SLIPKNOT',
  'AVENGERS', 'MEDICARE', 'MEDICAID', 'DIAZEPAM', 'AYURVEDA', 'ESCALADE',
  'TECHNICS', 'SPRINGER', 'NOUVELLE',
  // 9-letter
  'CHARLOTTE', 'MANHATTAN', 'MACINTOSH', 'FRANKFURT', 'DAVENPORT', 'INVERNESS',
  'SASKATOON', 'CHAMPAIGN', 'GREENWOOD', 'DOMINIQUE', 'MADELEINE', 'ARGENTINE',
  'EGYPTIANS', 'BYZANTINE', 'ANDROMEDA', 'FIRESTONE', 'GLADSTONE', 'LETTERMAN',
  'NEWMARKET', 'BLACKWOOD', 'UNDERWOOD', 'HILLCREST', 'BELVEDERE', 'COLUMBINE',
  'CATHOLICS', 'METHODIST', 'EPISCOPAL', 'UNITARIAN', 'MAYFLOWER', 'BILLABONG',
  'EUCLIDEAN', 'SAMARITAN', 'CHOWHOUND', 'COLOSSEUM', 'WHITEHEAD', 'MAGDALENE',
  // 10-letter
  'GRENADINES', 'PRUDENTIAL', 'MAIDENHEAD', 'COROMANDEL', 'CHAUTAUQUA',
  'EVERGLADES', 'WAINWRIGHT', 'GREENBRIER', 'MARGUERITE', 'EURYTHMICS',
  'ILLUMINATI', 'FANTASTICO', 'HAUSFRAUEN', 'COLEOPTERA', 'DROSOPHILA',
  'PROTESTANT', 'MIDWESTERN', 'OCCIDENTAL', 'HIGHLANDER', 'TELECASTER',
  // 11-letter
  'REPUBLICANS', 'THUNDERBIRD', 'NICKELODEON', 'CHAMBERLAIN', 'PROTESTANTS',
  'HIGHLANDERS', 'EUCHARISTIC', 'FRANCOPHONE', 'EMBARCADERO', 'MEADOWLANDS',
  'FREEMASONRY', 'SUPERSONICS', 'BODHISATTVA', 'TRINITARIAN', 'EVANESCENCE',
  'PROCLAIMERS', 'CHRISTIANIA', 'JABBERWOCKY',
]);

// Real words that are unfair as a solution: web-crawl artefacts the frequency
// list over-ranks, and lab or legal jargon few players would ever reach for.
// Answers only — all of them stay accepted guesses.
const OBSCURE_BLOCKLIST = new Set([
  'KEYWORDS', 'RESELLER', 'RELISTED', 'REPRINTS', 'POSTINGS', 'CONGRATS',
  'UNFRAMED', 'CYSTEINE', 'TYROSINE', 'ARGININE', 'ISCHEMIA', 'ISCHEMIC',
  'APPELLEE', 'SECTORAL', 'GRANTEES', 'ZIRCONIA', 'NEOPLASM', 'ETIOLOGY',
  'CYTOLOGY', 'STENOSIS', 'FIBROSIS', 'SQUAMOUS',
  // 9-letter: site furniture, software, legal boilerplate, lab and clinic
  'COPYRIGHT', 'DIRECTORY', 'SUBSCRIBE', 'DOWNLOADS', 'DATABASES', 'THUMBNAIL',
  'ANTIVIRUS', 'CONFIGURE', 'CUSTOMIZE', 'BOOKMARKS', 'UNDEFINED', 'SCRIPTING',
  'PERSONALS', 'SOFTWARES', 'REFERRERS', 'RESELLERS', 'OVERSTOCK', 'CLOSEOUTS',
  'UNBRANDED', 'DISCLAIMS', 'DEBUGGING', 'AFFILIATE', 'OPTIMISED', 'OPTIMIZER',
  'REINSTALL', 'LICENSORS', 'LICENSEES', 'PERMITTEE', 'SUBMITTAL', 'FEEDBACKS',
  'ENDPOINTS', 'DELIMITER', 'DELIMITED', 'FORMATTER', 'SUBSYSTEM', 'TRAININGS',
  'REQUESTER', 'UNAUDITED', 'HEREUNDER', 'THEREWITH', 'THEREFROM', 'AFORESAID',
  'APPELLANT', 'APPELLATE', 'INDEMNIFY', 'LICENSURE', 'COVERAGES', 'CONVERTOR',
  'RENCONTRE', 'RECHERCHE', 'CONNEXION', 'EXCELSIOR', 'CHEVALIER', 'CABALLERO',
  'SUBFAMILY', 'RIBOSOMAL', 'REDUCTASE', 'HYDROLASE', 'THREONINE', 'GLUTAMINE',
  'GLUTAMATE', 'ADENOSINE', 'CARNITINE', 'ESTRADIOL', 'EPHEDRINE', 'CHROMATIN',
  'NEOPLASMS', 'SCLEROSIS', 'HEPATITIS', 'CIRRHOSIS', 'EMPHYSEMA', 'PERTUSSIS',
  'DYSPLASIA', 'DYSTROPHY', 'PSORIASIS', 'GAZETTEER', 'ISOTROPIC', 'CONFORMAL',
  'CYTOTOXIC', 'DENDRITIC', 'EXOGENOUS', 'ENZYMATIC', 'OXIDATIVE', 'PHENOTYPE',
  'GENOTYPES', 'HISTOLOGY', 'METROLOGY', 'AUDIOLOGY', 'PERINATAL', 'SUBSTRATE',
  'SYNTACTIC', 'INVARIANT', 'WAVEGUIDE', 'ANNEALING', 'ESTUARINE', 'TURBIDITY',
  'RESECTION', 'PERFUSION', 'OCCLUSION', 'CUTANEOUS', 'EPIDERMAL', 'PROSTATIC',
  'IDEOGRAPH', 'TELLURIDE', 'CHAIRMANS', 'ASPARTATE', 'HISTIDINE', 'PROPYLENE',
  'RETICULUM', 'PHYLOGENY', 'MULTIMODE', 'INTERLINK', 'ALLOCATOR', 'MASSAGERS',
  'SINUSITIS', 'ESTROGENS', 'CATHETERS',
  // 10-letter: site and software terms, legal boilerplate, lab and clinic
  'DISCLAIMER', 'THUMBNAILS', 'COPYRIGHTS', 'AFFILIATES', 'POLYPHONIC',
  'MONOPHONIC', 'CUSTOMIZED', 'CONFIGURED', 'IDENTIFIER', 'REPOSITORY',
  'SUBSECTION', 'ANNOTATION', 'MODERATORS', 'ITALICIZED', 'COSPONSORS',
  'DEPRECATED', 'MAINTAINER', 'SEARCHABLE', 'UNCENSORED', 'UNTHREADED',
  'UNBUFFERED', 'PAGINATION', 'PROGRAMING', 'SUBROUTINE', 'INITIALIZE',
  'SERIALIZED', 'DESELECTED', 'ENUMERATOR', 'ENUMERATED', 'RENUMBERED',
  'UNNUMBERED', 'SELECTABLE', 'SWITCHABLE', 'EXTENSIBLE', 'CONFIGURES',
  'SUBCLASSES', 'SUPERCLASS', 'INTEGRABLE', 'COMPUTABLE', 'PREDEFINED',
  'SUBCHAPTER', 'THEREUNDER', 'HERETOFORE', 'CERTIORARI', 'TRANSFEREE',
  'TRANSFEROR', 'FRANCHISOR', 'FRANCHISEE', 'APPELLANTS', 'REGISTRANT',
  'DEBENTURES', 'PREPAYMENT', 'REMORTGAGE', 'RENCONTRES', 'EQUIPMENTS',
  'PRERELEASE', 'FEATURETTE', 'UNCREDITED', 'MINDEDNESS', 'ACCIDENTLY',
  'VERMILLION', 'NUCLEOTIDE', 'POLYMERASE', 'CYTOCHROME', 'SYNTHETASE',
  'METHIONINE', 'TRYPTOPHAN', 'CREATININE', 'PEROXIDASE', 'PROTEINASE',
  'SUPEROXIDE', 'FIBROBLAST', 'LYMPHOCYTE', 'MACROPHAGE', 'NEUTROPHIL',
  'LEUKOCYTES', 'FIBRINOGEN', 'CEPHALEXIN', 'AMPICILLIN', 'PREDNISONE',
  'INTERFERON', 'ADENOVIRUS', 'MYCOPLASMA', 'PLASMODIUM', 'EPITHELIAL',
  'EPITHELIUM', 'MYOCARDIAL', 'MYOCARDIUM', 'INFARCTION', 'METASTASIS',
  'METASTASES', 'METASTATIC', 'NEOPLASTIC', 'CARCINOGEN', 'ESOPHAGEAL',
  'PANCREATIC', 'PERITONEAL', 'PARENTERAL', 'ULCERATIVE', 'IDIOPATHIC',
  'AUTOLOGOUS', 'HOMOZYGOUS', 'HOMOLOGOUS', 'ENDOGENOUS', 'ADRENERGIC',
  'POLYCYSTIC', 'VESTIBULAR', 'FOLLICULAR', 'CEREBELLAR', 'NEUROPATHY',
  'NEUROLOGIC', 'RADIOLOGIC', 'HISTOLOGIC', 'PATHOLOGIC', 'PATHOGENIC',
  'NEPHROLOGY', 'ENZYMOLOGY', 'EMBRYOLOGY', 'HEMATOLOGY', 'THROMBOSIS',
  'ARRHYTHMIA', 'INTUBATION', 'DILATATION', 'ANTICANCER', 'ANTIFUNGAL',
  'SURFACTANT', 'ELASTOMERS', 'HYDROLYSIS', 'ADSORPTION', 'DESORPTION',
  'ABSORBANCE', 'COVARIANCE', 'UNIVARIATE', 'EIGENVALUE', 'COHOMOLOGY',
  'ANISOTROPY', 'ISOMORPHIC', 'ASYMPTOTIC', 'ORTHOGONAL', 'QUADRUPOLE',
  'QUATERNARY', 'SINUSOIDAL', 'STOCHASTIC', 'MARTINGALE', 'KINEMATICS',
  'NUCLEATION', 'NUCLEOSIDE', 'BIOGENESIS', 'SPECIATION', 'DIELECTRIC',
  'INDUCTANCE', 'TRANSDUCER', 'CAPACITIVE', 'CARBOXYLIC', 'TOCOPHEROL',
  'METABOLITE', 'PHOTOMETRY', 'CALCAREOUS', 'ASPHERICAL', 'ANAMORPHIC',
  'HYSTERESIS', 'CONVECTIVE', 'VOLUMETRIC', 'MICROFICHE', 'PHILATELIC',
  'NUMISMATIC', 'CATCHMENTS', 'SUBSURFACE', 'HYDROLOGIC', 'INTERTIDAL',
  'BITUMINOUS', 'MULTIMODAL', 'MULTILAYER', 'MULTILEVEL', 'SEMIANNUAL',
  'NONDURABLE', 'NONTRIVIAL', 'ONTOLOGIES', 'TOPOLOGIES', 'ANNUALIZED',
  'STATICALLY', 'REPORTABLE', 'RECEIVABLE', 'INJUNCTIVE', 'RESCISSION',
  'DEPOSITARY', 'DEFAMATORY', 'PROMISSORY', 'FORFEITURE', 'PREEMPTION',
  'SUBHEADING', 'PREFECTURE', 'RAPPORTEUR', 'CHAPLAINCY', 'URINALYSIS', 'PRESCRIBER',
  'GLOMERULAR', 'COPOLYMERS', 'INTERPHASE', 'MANDIBULAR', 'DEWATERING', 'LINEARIZED',
  'LUCIFERASE', 'BATHYMETRY', 'CATABOLISM', 'SUBLINGUAL', 'ADMIXTURES', 'ATTENUATOR',
  'RETRANSMIT', 'DELIMITERS', 'NOTIFIABLE', 'OUTSTATION', 'DISCUSSANT', 'PUBLICALLY',
  'GESUNDHEIT', 'IRRADIANCE', 'PROPIONATE', 'LEISHMANIA', 'LECTIONARY',
  // 11-letter: software and site terms, legal and admin boilerplate, lab and clinic
  'COPYRIGHTED', 'DISCLAIMERS', 'CONFIGURING', 'RECONFIGURE', 'CUSTOMIZING',
  'INITIALIZED', 'INITIALIZES', 'SUBCATEGORY', 'SUBSECTIONS', 'DESCRIPTORS',
  'SUBROUTINES', 'IDENTIFIERS', 'ANNOTATIONS', 'UNANNOTATED', 'INSTANTIATE',
  'UNALLOCATED', 'REFORMATTED', 'INTERLEAVED', 'MULTIPLEXER', 'MULTIPLEXED',
  'MULTIPLEXES', 'ADDRESSABLE', 'RECURSIVELY', 'CONCURRENCY', 'SUBPROGRAMS',
  'SUBCLASSING', 'RECOMPILING', 'SATISFIABLE', 'DISPLAYABLE', 'BACKSLASHES',
  'REUSABILITY', 'TESTABILITY', 'OPERABILITY', 'COPROCESSOR', 'NONVOLATILE',
  'MAINTAINERS', 'IMPLEMENTOR', 'IMPLEMENTER', 'RELOCATABLE', 'DOWNLOADING',
  'DIRECTORIES', 'RENUMBERING', 'CALENDARING', 'COMPARATORS', 'INTERLINKED',
  'REINSTALLED', 'QUANTIFIERS', 'DUPLICATORS', 'DUPLICATIVE', 'COMPLAINANT',
  'HEREINAFTER', 'EXERCISABLE', 'DECLARATORY', 'EVIDENTIARY', 'INDEMNIFIED',
  'TRANSMITTAL', 'REGISTRANTS', 'RECEIVABLES', 'REMORTGAGES', 'PREPAYMENTS',
  'FRANCHISEES', 'FORFEITURES', 'SUBROGATION', 'FIDUCIARIES', 'COMPENSABLE',
  'RECORDATION', 'DISPOSITIVE', 'STATUTORILY', 'REGISTRABLE', 'COEXTENSIVE',
  'CORRIGENDUM', 'PRESENTMENT', 'GOVERNORATE', 'SUBDISTRICT', 'PREFECTURAL',
  'PREFECTURES', 'SUBREGIONAL', 'INTEROFFICE', 'MANAGEMENTS', 'EMPLOYMENTS',
  'MACHINERIES', 'ATTENDANCES', 'COMPATIBLES', 'COINSURANCE', 'MULTIFAMILY',
  'ANTIDUMPING', 'TRAINEESHIP', 'STUDENTSHIP', 'LECTURESHIP', 'PREDOCTORAL',
  'NONACADEMIC', 'COREQUISITE', 'RELICENSING', 'RECERTIFIED', 'REAUTHORIZE',
  'DISCUSSANTS', 'DISCOUNTERS', 'DISCHARGERS', 'SUBHEADINGS', 'MISCELLANEA',
  'BIBLIOTHECA', 'DISABLEMENT', 'EMPLACEMENT', 'TABULATIONS', 'ATTITUDINAL',
  'ELICITATION', 'EXTERNALITY', 'MATERIALITY', 'COMPACTNESS', 'RELATEDNESS',
  'ENTRAINMENT', 'ADVERTIZING', 'DISCERNABLE', 'PHOSPHOROUS', 'COMMONSENSE',
  'NECESSARIES', 'ANCILLARIES', 'ELIMINATORS', 'COOPERATORS', 'PERSISTENCY',
  'OPERATIVELY', 'INDUCTIVELY', 'PROXIMATELY', 'INFERENTIAL', 'REFERENTIAL',
  'DOMICILIARY', 'CONFORMANCE', 'APOLOGETICS', 'ESCHATOLOGY', 'HERMENEUTIC',
  'REIFICATION', 'SUBSUMPTION', 'REFLEXIVITY', 'ONTOLOGICAL', 'CHANTICLEER',
  'RECOMBINANT', 'ENDOTHELIAL', 'ENDOTHELIUM', 'GLUCOSAMINE', 'PHOSPHATASE',
  'LYMPHOCYTES', 'LYMPHOCYTIC', 'CYTOPLASMIC', 'CAPACITANCE', 'CONDUCTANCE',
  'GLUTATHIONE', 'EIGENVALUES', 'EIGENVECTOR', 'SUPERFAMILY', 'SUBFAMILIES',
  'POLYPEPTIDE', 'PSEUDOMONAS', 'METABOLITES', 'ECONOMETRIC', 'NUCLEOTIDES',
  'ANGIOTENSIN', 'PROPHYLAXIS', 'LIPOPROTEIN', 'TRANSFERASE', 'HYPERPLASIA',
  'SYNCHROTRON', 'ANGIOGRAPHY', 'CHONDROITIN', 'MUTAGENESIS', 'HIPPOCAMPAL',
  'PERIODONTAL', 'ENDOMETRIAL', 'ENDOMETRIUM', 'BIOPHYSICAL', 'ISOMORPHISM',
  'ANGIOPLASTY', 'PHOTOMETRIC', 'METHYLATION', 'ANISOTROPIC', 'POLYMORPHIC',
  'CARDINALITY', 'CARCINOGENS', 'SUBCELLULAR', 'ASTROMETRIC', 'GEOCHEMICAL',
  'CALORIMETER', 'CALORIMETRY', 'GYNECOLOGIC', 'GYNAECOLOGY', 'COMMUTATIVE',
  'NEUTROPHILS', 'RETINOPATHY', 'IMMUNOLOGIC', 'PARATHYROID', 'CLOSTRIDIUM',
  'PRECLINICAL', 'DOXYCYCLINE', 'PHYSIOLOGIC', 'HEMORRHAGIC', 'DIPHOSPHATE',
  'ARRHYTHMIAS', 'HEMODYNAMIC', 'COLLOCATION', 'MICROTUBULE', 'ERYTHROCYTE',
  'LEPIDOPTERA', 'HYMENOPTERA', 'PLASMINOGEN', 'ENDOPLASMIC', 'INNERVATION',
  'MONONUCLEAR', 'SUPERNATANT', 'HYDROXYLASE', 'CHOLINERGIC', 'HEMATOLOGIC',
  'PROPRANOLOL', 'HERPESVIRUS', 'SCLERODERMA', 'INTRAOCULAR', 'INTERFACIAL',
  'LAPAROSCOPY', 'PERCHLORATE', 'NEPHROPATHY', 'PROTEOLYTIC', 'PROTEOLYSIS',
  'IMMUNOASSAY', 'CYTOGENETIC', 'IONOSPHERIC', 'CANDIDIASIS', 'THALIDOMIDE',
  'ANAPHYLAXIS', 'ALEXANDRITE', 'FLUORESCEIN', 'ELASTOMERIC', 'GRANULOCYTE',
  'ALDOSTERONE', 'SARCOIDOSIS', 'BRUCELLOSIS', 'CARBOXYLASE', 'CARBOXYLATE',
  'SPERMATOZOA', 'SPONDYLITIS', 'HALOPERIDOL', 'LUTEINIZING', 'NAPHTHALENE',
  'VASOPRESSIN', 'HALOGENATED', 'ENDOCYTOSIS', 'PERITONITIS', 'PRESYNAPTIC',
  'NATRIURETIC', 'NEONATOLOGY', 'PSYCHOMOTOR', 'CRYPTOLOGIC', 'CHLOROQUINE',
  'ANASTOMOSIS', 'PROSTATITIS', 'ORTHONORMAL', 'NEUROPATHIC', 'ALLOPURINOL',
  'THALASSEMIA', 'NUCLEOPLASM', 'OCCULTATION', 'PROTEINURIA', 'AMYLOIDOSIS',
  'MEDIASTINAL', 'METHICILLIN', 'ACETYLATION', 'ISOELECTRIC', 'VINCRISTINE',
  'PLAGIOCLASE', 'PROTHROMBIN', 'VERMICULITE', 'MORPHOLOGIC', 'PHOTORESIST',
  'VASODILATOR', 'ASTROCYTOMA', 'ENDODONTICS', 'PERICARDIAL', 'IPSILATERAL',
  'MESENCHYMAL', 'MYCORRHIZAL', 'MULTISYSTEM', 'TETRAHEDRAL', 'DIELECTRICS',
  'THYROTROPIN', 'MYELOGENOUS', 'LYOPHILIZED', 'PERISTALTIC', 'SPORULATION',
  'COLLAGENASE', 'SUBCLINICAL', 'DYNAMOMETER', 'BATHYMETRIC', 'RHEOLOGICAL',
  'GRANDIFLORA', 'COLLIMATION', 'CHEMOTACTIC', 'MULTINOMIAL', 'HERPETOLOGY',
  'NECROTIZING', 'POSTHARVEST', 'MYOCARDITIS', 'TERATOGENIC', 'SUBLUXATION',
  'THYROIDITIS', 'DEMODULATOR', 'INTRATHECAL', 'GLUCOSIDASE', 'PEROXISOMAL',
  'GRAVIMETRIC', 'OVERVOLTAGE', 'PHARYNGITIS', 'FLUORINATED', 'EXONUCLEASE',
  'NONSURGICAL', 'THERMISTORS', 'EPHEMERIDES', 'PASSIVATION', 'CYTOKINESIS',
  'NEPHRECTOMY', 'NEUROLEPTIC', 'CRYOSURGERY', 'LABRADORITE', 'PARAMEDICAL',
  'ENTEROCOCCI', 'FLUOROSCOPY', 'FACULTATIVE', 'SCOPOLAMINE', 'REPLICATIVE',
  'CYTOLOGICAL', 'SEROLOGICAL', 'BIOSCIENCES', 'BIOMEDICINE', 'TOPOLOGICAL',
  'VENTRICULAR', 'RESISTIVITY', 'REFLECTANCE', 'SYSTEMATICS', 'CRITICALITY',
  'BACKSCATTER', 'DISSIPATIVE', 'DIFFUSIVITY', 'ULTRASONICS', 'CHANNELIZED',
  'COLLISIONAL', 'HYDROGRAPHY', 'DAYLIGHTING', 'MICROGRAPHS', 'TOMOGRAPHIC',
  'RADIOMETRIC', 'INFECTIVITY', 'CONTRACTILE', 'ATTENUATORS', 'INSPIRATORY',
  'STIMULATORY', 'VENTILATORY', 'VASCULATURE', 'DIMENSIONED', 'LATITUDINAL',
  'CONDENSATES', 'CONTRACTURE', 'PREPARATIVE', 'INTERCOOLER', 'VIOLONCELLO',
  'STREETSCAPE', 'NONNEGATIVE', 'EXCITATIONS', 'OSCILLATORY', 'CENTRIFUGED',
  'VARIATIONAL', 'ASPERGILLUS', 'TACHYCARDIA', 'BRADYCARDIA', 'HYPERTROPHY',
  'DEBRIDEMENT', 'PRESTRESSED', 'EXTENSIONAL', 'DEPRECIABLE', 'SYNTACTICAL',
  'NUMISMATICS', 'DISJUNCTION', 'DISJUNCTIVE', 'ATTENTIONAL', 'SUBSEQUENCE',
  'TRANSVERSAL', 'DERAILLEURS',
  'HYDROXYZINE', 'PNEUMONITIS', 'DESIPRAMINE', 'SCRIPTORIUM', 'BIBLIOMANIA',
  'ADENOMATOUS', 'ORTHOSTATIC', 'ANGIOSPERMS', 'PENICILLIUM', 'HYDROXYUREA',
  'NIACINAMIDE', 'SERIALIZING', 'PHOTOPERIOD', 'SUBCORTICAL', 'ELLIPSOIDAL',
  'SPLENECTOMY', 'PARTURITION', 'CONJUNCTIVA', 'MICROPOROUS', 'ETHNOBOTANY',
  'ICHTHYOLOGY', 'EXCULPATORY', 'BIOMATERIAL', 'PYROCLASTIC', 'PARENCHYMAL',
  'HYPOTHYROID', 'CYCLOHEXANE', 'DISFUNCTION', 'PROPAGATORS', 'DESIGNATORS',
  'GENDARMERIE', 'CONTRASTIVE', 'MAGISTERIUM', 'SINFONIETTA', 'PATERNOSTER',
  'APOMORPHINE', 'DECREMENTED', 'IMMUNOGENIC', 'GEMOLOGICAL', 'VINBLASTINE',
  'FLUORIDATED', 'PERICARDIUM', 'ANTIFOULING', 'PHOTODIODES', 'LEATHERWOOD',
  'SOLUBILIZED', 'HOMEOSTATIC', 'ANTITUSSIVE', 'ISOCHRONOUS', 'TERRIGENOUS',
  'APPURTENANT', 'ENUMERATORS', 'OVIPOSITION', 'STEVEDORING', 'DIRECTIVITY',
  'HYPOTENSIVE', 'REOPERATION', 'LITHOTRIPSY', 'BOUNDEDNESS', 'HYDRALAZINE',
  'EXOGENOUSLY', 'THERMOCLINE', 'VIROLOGICAL', 'PHOTOSPHERE', 'ENTEROTOXIN',
  'PARASITOIDS', 'PENTAZOCINE', 'MYCOLOGICAL', 'EXPRESSIBLE', 'RODENTICIDE',
  'POLYMERIZED', 'RHIZOSPHERE', 'ATOMIZATION', 'COEVOLUTION', 'NITROGENOUS',
  'ANTHRACNOSE', 'CONFORMABLE', 'PREDICATION', 'FORMULARIES', 'PRESENTENCE',
  'SPRINGHOUSE', 'DEVELOPABLE', 'UNAMORTIZED', 'POTENTIATED', 'CARRAGEENAN',
  'SUBLICENSED', 'ELECTROLESS', 'DENERVATION', 'ILLUMINANCE', 'THIOCYANATE',
  'POSTERIORLY', 'ETIOLOGICAL', 'EFFECTIVITY', 'TRANSURANIC', 'TYPOLOGICAL',
  'FIBROCYSTIC', 'MULTIPLEXOR', 'CHIAROSCURO', 'FERRUGINOUS', 'MEDIASTINUM',
  'INTERLINEAR', 'ADJACENCIES', 'DEPENDENTLY', 'SUBPROBLEMS', 'AEROMEDICAL',
  'NONTERMINAL', 'CHROMINANCE', 'HYDROSPHERE', 'SUBCRITICAL', 'UNDECIDABLE',
  'SUBSTITUENT',
  'SPECTROGRAM', 'GASTRECTOMY', 'THIOSULFATE', 'TETRAHYMENA', 'INTENSIONAL',
  'TROPHOBLAST', 'GEOSTROPHIC', 'LISTERIOSIS', 'CHROMOPHORE', 'SCARAMOUCHE',
  'ENTEROVIRUS', 'CANCELATION', 'PILOCARPINE', 'MARICULTURE', 'NONECONOMIC',
  'TECHNOLOGIC', 'INTERCOSTAL', 'MENORRHAGIA', 'ENDOTHERMIC', 'TEMPORARIES',
  'INTRADERMAL', 'HYDROGENASE', 'OPTIONALITY', 'LUMBOSACRAL', 'CHROMOGENIC',
  'SUBASSEMBLY', 'KINETOCHORE', 'TRACHEOTOMY', 'HYGROSCOPIC', 'CORPORATIST',
  'MARTINGALES', 'NEOCORTICAL', 'INTERTRIBAL', 'CATHOLICITY', 'MONOGRAPHIC',
  'UNEXERCISED', 'DEROGATIONS', 'COLLATERALS',
  'ABIOGENESIS', 'PSYCHOGENIC', 'POLARIMETER', 'SUBVENTIONS', 'GANGLIOSIDE',
  'HEMATOXYLIN', 'DYSTROPHIES', 'ITEMIZATION', 'HEREINABOVE', 'PROPHETHOOD',
  'ANNUNCIATOR', 'NOCICEPTIVE', 'TEMPORALITY',
  'PRECOMPUTED',
  // 3-letter: abbreviations ENABLE happens to list (SEC, DEV, MED), names,
  // foreign and Scrabble-only words
  'ADS', 'MON', 'TEL', 'LAS', 'TOM', 'DEV', 'SEC', 'AVE', 'PIC', 'UPS', 'VAR', 'ROM',
  'DON', 'LIB', 'RES', 'MED', 'BIZ', 'KEN', 'REG', 'SRI', 'LAT', 'REV', 'ENG', 'INS',
  'DOS', 'GEN', 'TED', 'ALT', 'HON', 'COX', 'SOX', 'MEM', 'MAG', 'REC', 'PHI', 'ONS',
  'SIM', 'COL', 'DIS', 'SER', 'MAS', 'DOM', 'COS', 'PAC', 'EAU', 'MIL', 'PSI', 'PAS',
  'DOW', 'TIL', 'PIX', 'PAM', 'LEU', 'DEE', 'MAE', 'SIC', 'IDS', 'ATT', 'ALS', 'HET',
  'MOL', 'EMS', 'CIS', 'MIS', 'NOS', 'WAP', 'OPS', 'RET', 'SUP', 'MOS', 'VIS', 'COR',
  'ARS', 'MIB', 'CUR', 'LAM', 'ICH', 'GOA', 'SIS', 'TAS', 'VAC', 'MUS', 'EFF', 'OLE',
  'TIS', 'LAC', 'BIS', 'BUR', 'HEP', 'WAT', 'RAS', 'ERS', 'HEH', 'ETA', 'KOS', 'TAU',
  'KAT', 'SOS', 'DEB', 'THO', 'ORS', 'LEX', 'GAN', 'DAL', 'MOC', 'BOS', 'TAM', 'AMI',
  'ORA', 'BAL', 'REI', 'MOT', 'BAS', 'SYN', 'LUX', 'BAM', 'GED', 'PAP', 'NOM', 'VOX',
  'AFF', 'IFS', 'PAX', 'TAJ', 'BOD', 'GAM', 'DEX', 'DUN', 'DAG', 'ESS', 'DIT', 'HES',
  'FAS', 'AIS', 'FEM', 'HOB', 'TAT', 'SEG', 'GIT', 'NEE', 'UMM', 'ISM', 'MIG', 'LEY',
  'IFF', 'SEL', 'AVA', 'ECU', 'QUA', 'SAE', 'FRO', 'UNS', 'AAS', 'OFT', 'RIA', 'TAE',
  'DOL', 'WIZ', 'SEI', 'RHO', 'VEG', 'FEY', 'PUR', 'JAG', 'ELS', 'AIT', 'HIN', 'JEU',
  'ETH', 'AGA', 'FER', 'FIL', 'KHI', 'JUS', 'OBI', 'POM', 'TOD', 'KIP', 'RIN', 'DUP',
  'COZ', 'REB', 'YEH', 'AIN', 'ZEE', 'LAR', 'HOY', 'HAP', 'CEE', 'SOP', 'FEN', 'ERE',
  'GAR', 'CAY', 'POI', 'ALP', 'GID', 'ELL', 'DOR', 'NAE', 'EMF', 'REE', 'CEP', 'SOU',
  'NTH', 'YAH', 'DAP', 'PES', 'ALB', 'PED', 'WYE', 'LOO', 'EFT', 'NUS', 'WIS', 'ARB',
  'SAB', 'VAS', 'ARF', 'VEE', 'OES', 'MOD', 'REM', 'BOT',
  'LUV', 'SKA', 'NAH', 'DUI',
]);

// Everyday words the frequency list ranks below the cut (EWE, PRY, WRY):
// appended to the answer pool after the frequency pass. The 3-letter pool is
// generated with a cap of 458, which ends at BAA: past it the list is almost
// all Scrabble-only words (GAT, HAW, ANE, OXO).
const EXTRA_ANSWERS = new Set([
  // 3-letter
  'EWE', 'PRY', 'WRY', 'STY', 'LYE', 'CUD', 'CAW', 'VEX', 'AWL', 'OAF', 'EKE', 'ZIT',
  'IRK', 'JUT', 'RUT', 'MOW', 'FIB', 'AIL', 'ILK', 'JOT', 'FEZ', 'MAW', 'LOP', 'GOB',
  'YAW', 'HEW', 'SHH', 'ZAG', 'YAP', 'MEW', 'KEG', 'WAG', 'EON', 'WAD', 'YEW', 'LOX',
  'DUD', 'WOK', 'JAB', 'POX',
]);

// Minimal profanity / slur blocklist — words we never want as answers or
// accepted guesses. Lowercase, exact match. Keep conservative; the goal is to
// exclude the obviously offensive, not to over-sanitize valid vocabulary.
const BLOCKLIST = new Set([
  // length-agnostic profanity / slurs (applied to answers AND guesses)
  'fuck', 'shit', 'cunt', 'cock', 'twat', 'piss', 'dick', 'damn', 'slut',
  'jizz', 'turd', 'clit', 'fags', 'spic', 'kike', 'wank', 'arse', 'crap',
  'nigger', 'niggas', 'niggaz', 'faggot', 'faggit', 'retard', 'cunted',
  'fucked', 'fucker', 'fuckup', 'fucks', 'shited', 'shitty', 'bitchy',
  'whored', 'whores', 'cummed', 'titties', 'pussys', 'wanker', 'bollock',
  'dildos', 'coitus', 'incest', 'rapist', 'raping', 'molest', 'pedos',
  'fucking', 'fuckers', 'niggers', 'faggots', 'retards', 'rapists',
  'assfuck', 'buttfuck', 'jackoff', 'blowjob', 'handjob', 'rimjobs',
]);

async function ensureSource({ url, file }) {
  if (existsSync(file)) return readFileSync(file, 'utf8');
  if (!existsSync(CACHE)) mkdirSync(CACHE, { recursive: true });
  console.log(`Downloading ${url} ...`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download ${url}: ${res.status}`);
  const data = await res.text();
  writeFileSync(file, data, 'utf8');
  return data;
}

function toUpperSet(text) {
  const s = new Set();
  for (const line of text.split(/\r?\n/)) {
    const w = line.trim().toUpperCase();
    if (w) s.add(w);
  }
  return s;
}

const re = new RegExp(`^[a-z]{${LENGTH}}$`);

// --- 1. Dictionary set (valid guesses) ---
const enableText = USE_ENABLE ? await ensureSource(SOURCES.enable) : null;
const dictText = LENGTH <= SHORT_MAX_LENGTH ? enableText : await ensureSource(SOURCES.dict);
const validSet = new Set();
for (const line of dictText.split(/\r?\n/)) {
  const w = line.trim().toLowerCase();
  if (re.test(w) && !BLOCKLIST.has(w)) validSet.add(w);
}
console.log(`Dictionary ${LENGTH}-letter words: ${validSet.size}`);

// --- 2. Proper-noun detection sets ---
const firstNames = toUpperSet(await ensureSource(SOURCES.firstNames));
const surnames = toUpperSet(await ensureSource(SOURCES.surnames));

function isProperNoun(W) {
  if (NAME_WHITELIST.has(W)) return false;
  if (GEO_BLOCKLIST.has(W)) return true;
  // High-precision signal: flagged by BOTH a first-name and a surname DB.
  return firstNames.has(W) && surnames.has(W);
}

const enableSet = enableText ? toUpperSet(enableText) : null;

// --- 3. Frequency-ranked common words (answers), proper nouns removed ---
const freqText = await ensureSource(SOURCES.freq);
const answers = [];
let droppedProper = 0;
let droppedEnable = 0;
for (const line of freqText.split(/\r?\n/)) {
  const W = line.split(/\s+/)[0]?.trim().toUpperCase();
  if (!W || !re.test(W.toLowerCase())) continue;
  if (!validSet.has(W.toLowerCase())) continue; // must be a real dictionary word
  if (isProperNoun(W)) { droppedProper++; continue; }
  if (enableSet && !enableSet.has(W)) { droppedEnable++; continue; }
  if (OBSCURE_BLOCKLIST.has(W)) continue;
  answers.push(W);                              // count_1w is frequency-sorted
  if (answers.length >= ANSWER_CAP) break;
}
for (const W of EXTRA_ANSWERS) {
  if (W.length !== LENGTH || answers.includes(W)) continue;
  if (!validSet.has(W.toLowerCase())) throw new Error(`extra answer ${W} is not a valid guess`);
  answers.push(W);
}
console.log(
  `Answer pool: ${answers.length} (dropped ${droppedProper} proper nouns` +
    (enableSet ? `, ${droppedEnable} not in ENABLE)` : ')')
);

// --- 4. Write outputs (uppercase, matches existing 5-letter data) ---
const answersUpper = answers;
const validUpper = [...validSet].map((w) => w.toUpperCase()).sort();

// Sanity: every answer must be guessable.
const validUpperSet = new Set(validUpper);
for (const a of answersUpper) {
  if (!validUpperSet.has(a)) throw new Error(`answer ${a} not in valid set`);
}

writeFileSync(
  join(ROOT, `src/data/answers-${LENGTH}.json`),
  JSON.stringify(answersUpper, null, 0),
  'utf8'
);
writeFileSync(
  join(ROOT, `src/data/valid-guesses-${LENGTH}.json`),
  JSON.stringify(validUpper, null, 0),
  'utf8'
);

console.log(`\nWrote src/data/answers-${LENGTH}.json (${answersUpper.length})`);
console.log(`Wrote src/data/valid-guesses-${LENGTH}.json (${validUpper.length})`);
console.log(`\nSample answers: ${answersUpper.slice(0, 12).join(', ')}`);
