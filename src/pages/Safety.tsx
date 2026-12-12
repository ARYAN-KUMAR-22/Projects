import { useStore } from '../lib/store';
import { Card } from '../ui';

export default function Safety() {
  const { s } = useStore();
  const recent = s.riskFlags.length ? s.riskFlags[s.riskFlags.length - 1] : null;
  const fresh = recent && Date.now() - new Date(recent.createdAt).getTime() < 3600e3;
  return (
    <>
      <h1>You don't have to handle this alone</h1>
      {fresh && <Card className="warn"><p>Some of your answers suggest you are going through a hard time. Please talk to someone today.</p></Card>}
      <Card>
        <h2>Talk to someone now</h2>
        <ul className="points">
          <li><b>Tele-MANAS</b> (Government of India), free, 24/7, many languages: <b>14416</b> or <b>1-800-891-4416</b></li>
          <li><b>Emergency</b>: <b>112</b></li>
          <li>Your college counsellor, a doctor, or a family member or friend you trust</li>
        </ul>
        <div className="row">
          <a className="btn primary" href="tel:14416">Call 14416</a>
          <a className="btn" href="tel:112">Call 112</a>
        </div>
      </Card>
      <Card>
        <h2>Right now</h2>
        <ul className="points">
          <li>If you might act on thoughts of hurting yourself, call 112 or go to the nearest hospital.</li>
          <li>Stay with another person if you can.</li>
          <li>Try 2 minutes of slow breathing: <a href="#tool-breathing">open the breathing timer</a>.</li>
        </ul>
      </Card>
      <p className="muted small">In the research pilot, with your consent, the clinical advisor is told when this page is triggered so they can check on you.</p>
      <a className="btn" href="#today">Back to Saathi</a>
    </>
  );
}
