import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Compass, Sparkles } from 'lucide-react';

const slug = 'travel-spanish-basics';

export default function App() {
  const [studySet, setStudySet] = useState(null);
  const [error, setError] = useState('');
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    fetch(`/api/study-sets/${slug}/items`)
      .then((response) => { if (!response.ok) throw new Error('Study set could not be loaded.'); return response.json(); })
      .then(setStudySet)
      .catch(() => setError('Could not reach the study set. Start the API and seed the database to begin.'));
  }, []);

  const item = studySet?.items[index];
  const move = (step) => { setIndex((current) => (current + step + (studySet?.items.length || 1)) % (studySet?.items.length || 1)); setShowAnswer(false); };

  return <div className="site-shell">
    <header className="topbar">
      <a className="brand" href="#home"><span className="brand-mark"><Compass size={20} strokeWidth={2.2} /></span> sobrevi<span className="brand-dot">.</span></a>
      <nav><a className="nav-current" href="#practice">Study</a><a href="#sets">My sets</a></nav>
      <button className="avatar" aria-label="Your profile">S</button>
    </header>

    <main id="home">
      <section className="welcome">
        <div className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT TRIP STARTS HERE</div>
        <h1>A little Spanish<br /><em>goes a long way.</em></h1>
        <p>Useful words. Quick practice. More confidence wherever you land.</p>
      </section>

      <section className="study-layout" id="practice">
        <div className="study-main">
          <div className="section-heading"><div><span className="eyebrow">YOUR STUDY SET</span><h2>{studySet?.title || 'Spanish for travel'}</h2></div><span className="item-count"><BookOpen size={16} /> {studySet?.items.length || 100} phrases</span></div>

          {!started ? <button className="start-card" onClick={() => setStarted(true)}>
            <div className="start-art"><span className="sun" /><span className="hill hill-back" /><span className="hill hill-front" /><span className="road" /><span className="start-pin"><Compass size={24} /></span></div>
            <div className="start-content"><span className="tiny-label">ENGLISH → SPANISH</span><h3>Spanish for travel</h3><p>100 essentials for the moments that matter.</p><span className="start-link">Start learning <ArrowRight size={17} /></span></div>
          </button> : <div className="practice-card">
            <div className="practice-meta"><span>WORD {String(index + 1).padStart(2, '0')}</span><span>{studySet ? `${index + 1} / ${studySet.items.length}` : 'LOADING'}</span></div>
            {item ? <><div className="word-prompt"><span className="tiny-label">SAY IT IN SPANISH</span><h3>{item.english}</h3>{showAnswer && <p className="translation">{item.spanish}</p>}</div><div className="practice-actions"><button className="quiet-button" onClick={() => move(-1)} aria-label="Previous word"><ChevronLeft size={19} /></button><button className="reveal-button" onClick={() => showAnswer ? move(1) : setShowAnswer(true)}>{showAnswer ? <>Next word <ChevronRight size={17} /></> : <>Show answer <ArrowRight size={17} /></>}</button><button className="quiet-button" onClick={() => move(1)} aria-label="Next word"><ChevronRight size={19} /></button></div></> : <p className="error-message">{error || 'Loading your study set…'}</p>}
            <button className="back-link" onClick={() => { setStarted(false); setIndex(0); setShowAnswer(false); }}>Back to study set</button>
          </div>}
          {error && !started && <p className="error-message">{error}</p>}
        </div>

        <aside className="study-aside">
          <div className="aside-intro"><span className="sparkle"><Sparkles size={17} /></span><div><strong>Small steps, real progress.</strong><p>Build the words you’ll reach for on your trip.</p></div></div>
          <div className="progress-card"><span className="tiny-label">YOUR PRACTICE PATH</span><div className="path-step active"><span className="step-icon"><BookOpen size={17} /></span><span><strong>Meet the words</strong><small>Get familiar with each phrase</small></span><span className="step-number">01</span></div><div className="path-connector" /><div className="path-step"><span className="step-icon muted"><Check size={17} /></span><span><strong>Choose the meaning</strong><small>Pick the right translation</small></span><span className="step-number">02</span></div><div className="path-connector" /><div className="path-step"><span className="step-icon muted"><span className="sentence-icon">Aa</span></span><span><strong>Find it in a sentence</strong><small>Recognize it in context</small></span><span className="step-number">03</span></div></div>
          <div className="aside-note"><span>✳</span><p>Made for travel days, not test days.</p></div>
        </aside>
      </section>
      <footer><span>sobrevi<span className="brand-dot">.</span></span><span>Learn a little. Go a long way.</span></footer>
    </main>
  </div>;
}
