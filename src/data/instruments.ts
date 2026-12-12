// Questionnaires used for screening.
// GAD-7 and PHQ-9 are public domain (Spitzer, Kroenke, Williams & Löwe).
// Validated Hindi versions must be taken from the official PHQ screeners site,
// not translated here, so item text stays in English for now.
// The social and communication profiles are written for this project and are NOT
// validated scales: they are used only to personalise the programme.
// To add Mini-SPIN / SPIN / LSAS, obtain the licence first, then add an entry
// with `validated: true` and its published scoring.

export type InstrumentId = 'gad7' | 'phq9' | 'social' | 'comm' | 'sus';

export interface Instrument {
  id: InstrumentId;
  name: string;
  short: string;
  prompt: string;
  options: string[];
  items: string[];
  validated: boolean;
  source?: string;
}

const OFTEN = ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'];
const FREQ = ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'];

export const INSTRUMENTS = {
  social: {
    id: 'social',
    name: 'Social confidence profile',
    short: 'Social',
    prompt: 'How true is this for you?',
    options: FREQ,
    validated: false,
    items: [
      'I worry that people will judge me or think I am strange.',
      'I stay quiet or avoid talking in group conversations.',
      'My body tenses or freezes when people look at me.',
      'My face twitches or feels stiff during eye contact or on camera.',
      'I find it hard to keep eye contact.',
      'I feel very nervous about presentations or speaking in class or meetings.',
      'I feel left out or not really part of the group.',
      'After talking to people, I replay it in my head and feel embarrassed.',
      'I feel like everyone is watching me.',
      'I skip plans or events because I feel nervous.',
    ],
  },
  comm: {
    id: 'comm',
    name: 'Communication profile',
    short: 'Speaking',
    prompt: 'How true is this for you?',
    options: FREQ,
    validated: false,
    items: [
      'I speak too fast when I am nervous.',
      'People ask me to repeat myself or do not understand me.',
      'I mix up similar-sounding words.',
      'My mind goes blank in the middle of a conversation.',
      'I do not know what to talk about or what to ask.',
      'My voice is too quiet or I mumble.',
    ],
  },
  gad7: {
    id: 'gad7',
    name: 'GAD-7 (general anxiety)',
    short: 'GAD-7',
    prompt: 'Over the last 2 weeks, how often have you been bothered by the following problems?',
    options: OFTEN,
    validated: true,
    source: 'Spitzer et al., 2006',
    items: [
      'Feeling nervous, anxious, or on edge',
      'Not being able to stop or control worrying',
      'Worrying too much about different things',
      'Trouble relaxing',
      'Being so restless that it is hard to sit still',
      'Becoming easily annoyed or irritable',
      'Feeling afraid, as if something awful might happen',
    ],
  },
  phq9: {
    id: 'phq9',
    name: 'PHQ-9 (mood)',
    short: 'PHQ-9',
    prompt: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?',
    options: OFTEN,
    validated: true,
    source: 'Kroenke, Spitzer & Williams, 2001',
    items: [
      'Little interest or pleasure in doing things',
      'Feeling down, depressed, or hopeless',
      'Trouble falling or staying asleep, or sleeping too much',
      'Feeling tired or having little energy',
      'Poor appetite or overeating',
      'Feeling bad about yourself — or that you are a failure or have let yourself or your family down',
      'Trouble concentrating on things, such as reading the newspaper or watching television',
      'Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual',
      'Thoughts that you would be better off dead or of hurting yourself in some way',
    ],
  },
} as Record<InstrumentId, Instrument>;

// System Usability Scale (Brooke, 1996), free to use with attribution; "system" reads "app".
// Asked once at week 6 of the pilot, not part of the check-in.
INSTRUMENTS.sus = {
  id: 'sus',
  name: 'System Usability Scale',
  short: 'SUS',
  prompt: 'How much do you agree with each statement about Saathi?',
  options: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
  validated: true,
  source: 'Brooke, 1996',
  items: [
    'I think that I would like to use this app frequently.',
    'I found the app unnecessarily complex.',
    'I thought the app was easy to use.',
    'I think that I would need the support of a technical person to be able to use this app.',
    'I found the various functions in this app were well integrated.',
    'I thought there was too much inconsistency in this app.',
    'I would imagine that most people would learn to use this app very quickly.',
    'I found the app very cumbersome to use.',
    'I felt very confident using the app.',
    'I needed to learn a lot of things before I could get going with this app.',
  ],
};

export const SCREENING_ORDER: InstrumentId[] = ['social', 'comm', 'gad7', 'phq9'];
