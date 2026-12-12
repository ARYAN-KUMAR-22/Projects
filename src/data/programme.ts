// 8-week CBT-based programme. Each task names the technique it comes from
// (see the project plan's "techniques mapped to features" table).

export type Tool = 'breathing' | 'thought' | 'ladder' | 'speech' | 'eye' | 'diary' | 'prediction';

export interface Task {
  id: string;
  title: string;
  technique: string;
  tool?: Tool;
}

export interface Week {
  n: number;
  title: string;
  lesson: string[];
  tips: string[];
  tasks: Task[];
}

const w = (n: number, title: string, lesson: string[], tips: string[], tasks: [string, string, Tool?][]): Week => ({
  n,
  title,
  lesson,
  tips,
  tasks: tasks.map(([title, technique, tool], i) => ({ id: `w${n}d${i + 1}`, title, technique, tool })),
});

export const WEEKS: Week[] = [
  w(1, 'Understand anxiety and calm the body',
    [
      'Social anxiety is a fear of being judged. Your brain treats a conversation like a danger, so your body gets ready to fight or run: heart beats fast, muscles tense, the face can twitch and the mind can go blank.',
      'These reactions are uncomfortable but harmless, and they fade if you stay in the situation. Avoiding the situation brings quick relief but teaches your brain that it really was dangerous.',
      'This week you learn to calm the body with slow breathing and muscle relaxation, and you start noticing your anxiety with a daily rating.',
    ],
    ['Breathe out longer than you breathe in.', 'Relax jaw, tongue and shoulders three times a day.', 'Rate anxiety 0–10 in your diary every evening.'],
    [
      ['Read the lesson, then do 2 minutes of slow breathing.', 'Psychoeducation, slow breathing', 'breathing'],
      ['Write your first diary entry: mood, anxiety, sleep, exercise.', 'Self-monitoring', 'diary'],
      ['Breathing before going out, then smile and say hi to one person.', 'Applied relaxation'],
      ['Notice one moment of anxiety today: where did you feel it in the body?', 'Self-monitoring', 'diary'],
      ['Greet two people today.', 'Graded exposure (first step)'],
      ['Sit with a group for 10 minutes without needing to talk.', 'Graded exposure'],
      ['Review: which day felt easiest? Breathing practice, 3 rounds.', 'Review', 'breathing'],
    ]),
  w(2, 'Catch and check anxious thoughts',
    [
      'Anxiety is driven by predictions such as "they will think I am boring" or "everyone will see my face twitch". These thoughts feel like facts, but they are guesses.',
      'A thought record helps you slow down and test them: write the situation, the thought, how strongly you believe it, the evidence for and against, and a more balanced thought.',
    ],
    ['Common thinking traps: mind reading, fortune telling, spotlight effect.', 'Ask: what would I tell a friend who thought this?', 'Balanced does not mean positive; it means fair.'],
    [
      ['Do your first thought record about a recent social moment.', 'Cognitive restructuring', 'thought'],
      ['Spot one "mind reading" thought today and write it down.', 'Cognitive restructuring', 'thought'],
      ['Ask a stranger a simple question (time, directions, price).', 'Graded exposure'],
      ['Thought record before a situation you are nervous about.', 'Cognitive restructuring', 'thought'],
      ['Write a prediction, do the thing, record what really happened.', 'Behavioural experiment', 'prediction'],
      ['Diary entry, and notice: did any feared thing actually happen?', 'Self-monitoring', 'diary'],
      ['Review: re-rate belief in your top 3 anxious thoughts.', 'Review', 'thought'],
    ]),
  w(3, 'Eye contact and dropping safety behaviours',
    [
      'Safety behaviours are things you do to feel safer: avoiding eyes, talking fast, staying quiet, hiding behind your phone. They feel helpful but keep the fear alive and can make you seem distant.',
      'This week you practise light, natural eye contact and drop one safety behaviour at a time.',
    ],
    ['Triangle method: left eye, right eye, mouth.', 'Hold 2–3 seconds, then glance away naturally.', 'For photos: breathe out, part the lips, look just above the lens.'],
    [
      ['List your safety behaviours (e.g. looking down, rushing, phone).', 'Identifying safety behaviours', 'thought'],
      ['Eye-contact trainer: 5 rounds.', 'Exposure to eye contact', 'eye'],
      ['2-second eye contact with a shopkeeper while paying.', 'Dropping safety behaviours'],
      ['Eye-contact trainer: 8 rounds, face relaxed.', 'Exposure to eye contact', 'eye'],
      ['Use the triangle method while a friend talks.', 'Dropping safety behaviours'],
      ['Let a friend take your photo; relax the jaw first.', 'Behavioural experiment', 'prediction'],
      ['Review: rate face tension 0–10 now vs. day 1.', 'Review', 'diary'],
    ]),
  w(4, 'Speak slowly and clearly',
    [
      'Nervous speech is fast speech. When you rush, words blur and similar words get mixed up. Most listeners understand 120–150 words per minute easily.',
      'Slowing down, pausing between sentences and opening the mouth more fixes most clarity problems.',
    ],
    ['Aim for 120–150 words per minute.', 'Pause at full stops.', 'If a word comes out wrong: stop, breathe, say it again slowly.'],
    [
      ['Speaking coach: read a passage aloud and note your speed.', 'Speech pacing', 'speech'],
      ['Tongue twisters slowly, 10 times each.', 'Articulation practice'],
      ['Speaking coach: talk freely for 1 minute about your day.', 'Speech pacing', 'speech'],
      ['Write 5 word pairs you mix up; say each slowly 10 times.', 'Articulation practice'],
      ['Shadow a clear speaker for 10 sentences.', 'Modelling'],
      ['Order food or ask in a shop slowly and clearly.', 'Graded exposure'],
      ['Speaking coach again: compare with day 1.', 'Review', 'speech'],
    ]),
  w(5, 'Face your fears step by step',
    [
      'Exposure is the most powerful part of CBT. You build a fear ladder of social situations from easy to hard, then climb one step at a time.',
      'Stay in each situation until anxiety drops a little, and drop your safety behaviours while you are there. Before each step, write what you predict will happen; afterwards, write what did happen.',
    ],
    ['Ladder steps rated 0–100 for fear.', 'Start around 30–40, not at the top.', 'Repeat a step until it feels about half as scary.'],
    [
      ['Build your fear ladder: 10 situations rated 0–100.', 'Graded exposure', 'ladder'],
      ['Do your first ladder step. Rate anxiety before and after.', 'Graded exposure', 'ladder'],
      ['Repeat the same step, without safety behaviours.', 'Inhibitory learning', 'ladder'],
      ['Prediction vs. result for the next step.', 'Behavioural experiment', 'prediction'],
      ['Climb one step higher.', 'Graded exposure', 'ladder'],
      ['Thought record about the hardest moment this week.', 'Cognitive restructuring', 'thought'],
      ['Review the ladder: mark steps that got easier.', 'Review', 'ladder'],
    ]),
  w(6, 'Conversation skills',
    [
      'A blank mind happens when you try to be interesting. Being interested works better: ask questions, follow up on what the other person said, and react.',
      'FORD gives you topics anywhere: Family, Occupation (studies or work), Recreation, Dreams.',
    ],
    ['Pick a word from what they said and ask about it.', 'Rescue lines: "Hmm, let me think", "Anyway, what about you?"', 'Speak once in the first 5 minutes of a group chat.'],
    [
      ['Ask one person a FORD question.', 'Social skills training'],
      ['Ask a follow-up question using their own words.', 'Social skills training'],
      ['Comment on something around you to start a chat.', 'Social skills training'],
      ['Share one small thing about your week.', 'Self-disclosure'],
      ['In a group, say one thing in the first 5 minutes.', 'Graded exposure'],
      ['5-minute chat using only questions and reactions.', 'Social skills training'],
      ['Review: which question worked best?', 'Review', 'diary'],
    ]),
  w(7, 'See yourself as others see you, and speak up',
    [
      'Anxious people imagine they look much more nervous than they do. Watching a recording of yourself, after first predicting what you will see, usually shows you look calmer than you felt.',
      'This week you also speak up in harder places: class, meetings and bigger groups.',
    ],
    ['Before watching: rate how nervous you think you look (0–10).', 'Watch as if it were a stranger.', 'Prepare your first sentence before speaking up.'],
    [
      ['Record a 1-minute talk on your phone. Predict how nervous you look.', 'Video feedback', 'prediction'],
      ['Watch it as if it were a stranger. Compare with your prediction.', 'Video feedback', 'prediction'],
      ['Answer or ask one question in class or a meeting.', 'Graded exposure'],
      ['Make a phone call you would normally avoid.', 'Graded exposure', 'ladder'],
      ['Disagree politely once.', 'Assertiveness'],
      ['Speak up once in a group of 4 or more.', 'Graded exposure', 'ladder'],
      ['Review: hardest step this week, and what you learned.', 'Review', 'thought'],
    ]),
  w(8, 'Mini presentation and keeping progress',
    [
      'A short talk combines everything you have learned: calm breathing, eye contact, clear pace and balanced thinking.',
      'Setbacks are normal. Your plan for the future lists the skills that helped most and what to do when anxiety returns.',
    ],
    ['Opening line, three points, closing line.', 'Practise aloud three times.', 'Slow breath out before you start.'],
    [
      ['Choose a 2-minute topic and write 3 points.', 'Preparation'],
      ['Practise aloud with the speaking coach.', 'Speech pacing', 'speech'],
      ['Present to one person you trust.', 'Graded exposure'],
      ['Present to 2–3 people.', 'Graded exposure'],
      ['Retake the screening.', 'Outcome measurement'],
      ['Write your relapse-prevention plan in the thought tool.', 'Relapse prevention', 'thought'],
      ['Pick the ladder steps you will keep practising.', 'Maintenance', 'ladder'],
    ]),
];

export const ALL_TASKS = WEEKS.flatMap(wk => wk.tasks);
