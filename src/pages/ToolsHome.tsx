import { Card } from '../ui';

const TOOLS: [string, string, string, string][] = [
  ['breathing', 'Breathing timer', 'Slow breathing, in 4 and out 6–8, to calm freezing and shaking.', 'Applied relaxation'],
  ['diary', 'Daily diary', 'Rate mood and anxiety, sleep and exercise in one minute.', 'Self-monitoring'],
  ['thought', 'Thought record', 'Test anxious thoughts like "they think I am strange".', 'Cognitive restructuring'],
  ['prediction', 'Prediction vs. result', 'Write what you fear will happen, do it, record what really happened.', 'Behavioural experiment'],
  ['ladder', 'Fear ladder', 'List situations from easy to hard and climb one step at a time.', 'Graded exposure'],
  ['speech', 'Speaking coach', 'See your speaking speed and filler words while you talk.', 'Speech pacing'],
  ['eye', 'Eye-contact trainer', 'Practise the look-and-glance-away rhythm with your camera.', 'Exposure, dropping safety behaviours'],
];

const KIT: [string, string[]][] = [
  ['When your mind goes blank', ['"Wait, I forgot what I was saying, haha."', '"Hmm, let me think."', '"Anyway, what about you?"', 'Breathe out. 3 seconds of silence feels long only to you.']],
  ['Things to talk about (FORD)', ['Family: "Do you have siblings?"', 'Occupation: "How is college going?"', 'Recreation: "What do you do on weekends?"', 'Dreams: "Any plans after studies?"']],
  ['Open body language', ['Face people with shoulders and feet.', 'Arms uncrossed, hands visible.', 'Sit tall, shoulders relaxed.', 'Small smile when greeting.']],
];

export default function ToolsHome() {
  return (
    <>
      <h1>Tools</h1>
      <div className="grid2">
        {TOOLS.map(([id, name, desc, tech]) => (
          <a key={id} className="card toolcard" href={`#tool-${id}`}>
            <h2>{name}</h2><p>{desc}</p><p className="muted small">{tech}</p>
          </a>
        ))}
      </div>
      <h2 className="sec">Conversation toolkit</h2>
      <div className="grid3">
        {KIT.map(([h, l]) => <Card key={h}><h3>{h}</h3><ul className="points tight">{l.map(x => <li key={x}>{x}</li>)}</ul></Card>)}
      </div>
    </>
  );
}
