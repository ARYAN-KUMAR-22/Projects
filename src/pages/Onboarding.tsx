import { useState } from 'react';
import { participantCode, useStore, type Lang } from '../lib/store';
import { useT } from '../lib/i18n';
import { Card } from '../ui';

const POINTS: Record<Lang, string[]> = {
  en: [
    'Saathi helps you understand social nervousness and practise small steps based on cognitive behavioural therapy (CBT).',
    'You will answer short questionnaires, then follow an 8-week plan of 15–20 minutes a day.',
    'Your answers are stored on this device. In the research pilot they are stored under a code, not your name.',
    'The microphone and camera tools work only in your browser. Nothing is recorded or uploaded.',
    'You can stop at any time and delete all your data from Settings.',
    'If some answers suggest you may need more support, Saathi will show you helplines and suggest a counsellor.',
  ],
  hi: [
    'साथी आपको सामाजिक घबराहट को समझने और CBT (संज्ञानात्मक व्यवहार थेरेपी) पर आधारित छोटे कदमों का अभ्यास करने में मदद करता है।',
    'आप छोटी प्रश्नावलियों के उत्तर देंगे, फिर 8 सप्ताह तक रोज़ 15–20 मिनट की योजना का पालन करेंगे।',
    'आपके उत्तर इसी डिवाइस पर सहेजे जाते हैं। शोध में वे आपके नाम से नहीं, एक कोड से सहेजे जाते हैं।',
    'माइक्रोफ़ोन और कैमरा केवल आपके ब्राउज़र में काम करते हैं। कुछ भी रिकॉर्ड या अपलोड नहीं होता।',
    'आप कभी भी रुक सकते हैं और सेटिंग्स से अपना सारा डेटा मिटा सकते हैं।',
    'अगर आपके उत्तर बताते हैं कि आपको अधिक सहायता चाहिए, तो साथी हेल्पलाइन दिखाएगा और काउंसलर से बात करने का सुझाव देगा।',
  ],
};

export default function Onboarding() {
  const { s, set } = useStore();
  const t = useT();
  const [agree, setAgree] = useState(false);
  const [advisor, setAdvisor] = useState(false);
  return (
    <main className="main narrow">
      <h1>{t('consentTitle')}</h1>
      <div className="seg" role="group" aria-label={t('language')}>
        {(['en', 'hi'] as Lang[]).map(l => (
          <button key={l} aria-pressed={s.lang === l} onClick={() => set(x => ({ ...x, lang: l }))}>{l === 'en' ? 'English' : 'हिन्दी'}</button>
        ))}
      </div>
      <Card>
        <ul className="points">{POINTS[s.lang].map(p => <li key={p}>{p}</li>)}</ul>
        <label className="check">
          <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} />
          <span>{t('consentAgree')}</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={advisor} onChange={e => setAdvisor(e.target.checked)} />
          <span>{s.lang === 'hi' ? '(वैकल्पिक) अगर मेरे उत्तर बताते हैं कि मुझे सहायता चाहिए, तो अध्ययन के क्लिनिकल सलाहकार मुझसे संपर्क कर सकते हैं।' : '(Optional) The study\'s clinical advisor may contact me if my answers suggest I need support.'}</span>
        </label>
        <button className="primary" disabled={!agree} onClick={() => {
          set(x => ({ ...x, advisorConsent: advisor, consentAt: new Date().toISOString(), participantCode: participantCode(), startedAt: new Date().toISOString() }));
          location.hash = 'check';
        }}>{t('start')}</button>
      </Card>
    </main>
  );
}
