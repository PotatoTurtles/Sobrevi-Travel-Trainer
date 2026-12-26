import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Compass, LogOut } from 'lucide-react';
import { nationalLanguages } from './nationalLanguages.js';
import { countryLanguages } from './countryLanguages.js';
const WorldMap = lazy(() => import('./WorldMap.jsx'));

const defaultSlug = 'travel-spanish-basics';
const languageNames = { es: 'Spanish', ...Object.fromEntries(nationalLanguages.map(({ code, name }) => [code, name])) };
const flagColors = {
  es: '#fae6ae', fr: '#dbe6fa', it: '#d7eddf', ar: '#cde9db', kab: '#f6d8d6',
  ha: '#ffe1c2', is: '#d5e3f5', id: '#f9d8d8', ga: '#ffdfbf', fi: '#dcebf5',
  sv: '#f8edb5', de: '#f6d3cf', rm: '#ffe4e2', rn: '#d8e9d6', rw: '#c9e9fa',
  ln: '#c9e5f6', lb: '#d5f0fb', mg: '#fbd9cc', ms: '#e1e2f6', dv: '#cfeae0',
  mt: '#f8dce2', sag: '#dcebd2', fil: '#f9eaba', si: '#efcfda', ta: '#fbdca9',
  sw: '#d6e7ce', ur: '#cce6da', vi: '#ffdacb', lua: '#ffedb9', bam: '#d7efd0',
  ff: '#ffefbf', mey: '#f9d5c9', mlq: '#f5e8ae', mnk: '#d1ead6', fuc: '#c6e6d5',
  wol: '#f9e4ac',
};

const countryFlagCodes = {
  Algeria: 'dz', Bhutan: 'bt', Burundi: 'bi', 'Central African Republic': 'cf', Comoros: 'km',
  'Democratic Republic of the Congo': 'cd', Finland: 'fi', Iceland: 'is', Indonesia: 'id', Ireland: 'ie',
  Luxembourg: 'lu', Madagascar: 'mg', Malaysia: 'my', Maldives: 'mv', Mali: 'ml', Malta: 'mt',
  Mauritania: 'mr', Niger: 'ne', Pakistan: 'pk', Philippines: 'ph', Rwanda: 'rw', Senegal: 'sn',
  Singapore: 'sg', 'Sri Lanka': 'lk', Kenya: 'ke', Vietnam: 'vn', Switzerland: 'ch',
};
const languageFlags = {
  ...Object.fromEntries(nationalLanguages.flatMap(({ code, countries }) => {
    const countryCode = countryFlagCodes[countries[0]];
    return countryCode ? [[code, `/images/flags/countries/${countryCode}.svg`]] : [];
  })),
  es: '/images/flags/es.svg', fr: '/images/flags/fr.svg', it: '/images/flags/it.svg',
  ar: '/images/flags/ar.svg', de: '/images/flags/de.svg', fi: '/images/flags/fi.svg',
  kab: '/images/flags/ar.svg',
  fil: '/images/flags/fil.svg', ga: '/images/flags/ga.svg', id: '/images/flags/id.svg',
  is: '/images/flags/is.svg', ms: '/images/flags/ms.svg', sv: '/images/flags/sv.svg',
  sw: '/images/flags/sw.svg', ur: '/images/flags/ur.svg', vi: '/images/flags/vi.svg',
};
const countryFlagEmojis = { Algeria: '🇩🇿', Bhutan: '🇧🇹', Burundi: '🇧🇮', 'Central African Republic': '🇨🇫', Comoros: '🇰🇲', 'Democratic Republic of the Congo': '🇨🇩', Finland: '🇫🇮', Iceland: '🇮🇸', Indonesia: '🇮🇩', Ireland: '🇮🇪', Luxembourg: '🇱🇺', Madagascar: '🇲🇬', Malawi: '🇲🇼', Malaysia: '🇲🇾', Maldives: '🇲🇻', Mali: '🇲🇱', Malta: '🇲🇹', Mauritania: '🇲🇷', Niger: '🇳🇪', Pakistan: '🇵🇰', Philippines: '🇵🇭', Rwanda: '🇷🇼', Senegal: '🇸🇳', Singapore: '🇸🇬', 'Sri Lanka': '🇱🇰', Kenya: '🇰🇪', Vietnam: '🇻🇳', Switzerland: '🇨🇭' };
const languageFlagEmojis = Object.fromEntries(nationalLanguages.map(({ code, countries }) => [code, countryFlagEmojis[countries[0]] || '🌍']));

function LanguageFlag({ code, className }) {
  const languageName = languageNames[code] || code.toUpperCase();
  return languageFlags[code]
    ? <img className={className} src={languageFlags[code]} alt={`${languageName} flag`} />
    : <span className={`${className} flag-emoji`} role="img" aria-label={`${languageName} flag`}>{languageFlagEmojis[code] || '🌍'}</span>;
}

async function readResponse(response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'Something went wrong. Please try again.');
  return body;
}

function AuthPage({ mode, onModeChange, onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isSignup = mode === 'signup';

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await fetch(`/api/auth/${isSignup ? 'register' : 'login'}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, ...(isSignup ? { displayName } : {}) }),
      });
      const result = await readResponse(response);
      onSuccess(result.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return <main className={isSignup ? "auth-page signup-page" : "auth-page"}>

    <section className="auth-card">
      <div className="auth-visual"><img src="/images/travel-globe.svg" alt="" /></div>
      <div className="auth-form-panel">
        <div className="auth-heading"><h1>{isSignup ? 'Create your account' : 'Sign in'}</h1><p>{isSignup ? 'Save your progress as you go.' : 'Pick up where your practice left off.'}</p></div>
        <form className="auth-form" onSubmit={submit}>
          {isSignup && <label>Your name <span className="optional-label">optional</span><input type="text" name="name" autoComplete="name" maxLength="60" value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="What should we call you?" /></label>}
          <label>Email address<input type="email" name="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
          <label>Password<input type="password" name="password" maxLength={isSignup ? 200 : undefined} autoComplete={isSignup ? 'new-password' : 'current-password'} minLength={isSignup ? 10 : undefined} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isSignup ? 'At least 10 characters' : 'Your password'} /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'One moment…' : isSignup ? 'Create account' : 'Sign in'} <ArrowRight size={17} /></button>
        </form>
        <p className="auth-switch">{isSignup ? 'Already have an account?' : 'New to Sobrevi?'} <button disabled={busy} onClick={() => onModeChange(isSignup ? 'login' : 'signup')}>{isSignup ? 'Sign in' : 'Create an account'}</button></p>
      </div>
    </section>
  </main>;
}

function shuffled(values) {
  return [...values].sort(() => Math.random() - 0.5);
}

function makeRound(items, progressById) {
  const makeQuestion = (item, level, isNew = false) => ({
    id: item.id,
    english: item.english,
    targetText: item.targetText,
    level,
    isNew,
  });
  const introduced = items.filter((item) => progressById[item.id]?.introducedAt)
    .map((item) => makeQuestion(item, progressById[item.id]?.level || 1));
  const newBatch = items.filter((item) => !progressById[item.id]?.introducedAt).slice(0, 10);
  const lowerLevel = introduced.filter((item) => item.level < 5);
  const learned = introduced.filter((item) => item.level >= 5);
  if (!lowerLevel.length && !newBatch.length) {
    const reviews = ['choice', 'sentence', 'gist'];
    return shuffled(learned.map((item) => ({ ...item, finalReview: true, challenge: reviews[Math.floor(Math.random() * reviews.length)] })));
  }
  if (!lowerLevel.length) return newBatch.map((item) => makeQuestion(item, 1, true));

  const reviewCount = newBatch.length ? newBatch.length * 2 : 20;
  const reviews = Array.from({ length: reviewCount }, () => ({
    ...lowerLevel[Math.floor(Math.random() * lowerLevel.length)],
  }));
  if (!newBatch.length) return shuffled(reviews);

  const round = [];
  for (let index = 0; index < newBatch.length; index += 1) {
    round.push(...shuffled([reviews[index * 2], reviews[index * 2 + 1], makeQuestion(newBatch[index], 1, true)]));
  }
  return round;
}

function makeChoices(item, items) {
  if (!item) return [];
  const distractors = shuffled(items.filter((candidate) => candidate.id !== item.id && candidate.english !== item.english))
    .slice(0, 3).map((candidate) => candidate.english);
  return shuffled([...new Set([item.english, ...distractors])]);
}

function levelName(level) {
  return level >= 5 ? 'Learned' : `Level ${level}`;
}

function challengeForLevel(level) {
  if (level <= 1) return null;
  if (level === 2) return 'choice';
  if (level === 3) return 'sentence';
  return 'gist';
}

function GistScene({ scenario }) {
  if (!scenario) return null;
  return <div className={`gist-scene ${scenario.behindCounter ? 'gist-scene-counter' : ''}`}>
    {scenario.id === 'traveler-conversation' ? <svg className="gist-scene-art" viewBox="0 0 240 180" role="img" aria-label={scenario.alt}>
      <path d="M30 29c0-10 8-18 18-18h144c10 0 18 8 18 18v91c0 10-8 18-18 18H94l-44 30v-30h-2c-10 0-18-8-18-18V29Z" fill="#fffdf8" stroke="#34483c" strokeLinejoin="round" strokeWidth="6" />
      <circle cx="85" cy="75" r="9" fill="#d7a777" /><circle cx="120" cy="75" r="9" fill="#d7a777" /><circle cx="155" cy="75" r="9" fill="#d7a777" />
    </svg> : <img className="gist-scene-art" src={scenario.image} alt={scenario.alt} />}
    {scenario.showPerson && <div className="gist-person-layers" aria-hidden="true">
      <img src="/images/level-four/person-body.svg" alt="" />
      {scenario.accessory && <img src={scenario.accessory} alt="" />}
    </div>}
    {scenario.behindCounter && <span className="gist-counter-front" aria-hidden="true" />}
  </div>;
}

function LearnPage({ studySet, studySetError, onXp, user, authReady, onSignIn, onHome }) {
  const [progressById, setProgressById] = useState({});
  const [queue, setQueue] = useState([]);
  const [roundNumber, setRoundNumber] = useState(1);
  const [roundTotal, setRoundTotal] = useState(0);
  const [finalReviewActive, setFinalReviewActive] = useState(false);
  const [finished, setFinished] = useState(false);
  const [roundStats, setRoundStats] = useState({ correct: 0, answered: 0, xp: 0, words: {} });
  const [recap, setRecap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAnswer, setShowAnswer] = useState(false);
  const [selection, setSelection] = useState('');
  const [sessionId] = useState(() => crypto.getRandomValues(new Uint32Array(4)).join('-'));
  const [questionVersion, setQuestionVersion] = useState(0);
  const [sentence, setSentence] = useState('');
  const [sentenceStatus, setSentenceStatus] = useState('idle');
  const [sentenceRetry, setSentenceRetry] = useState(0);
  const [gistData, setGistData] = useState(null);
  const [gistStatus, setGistStatus] = useState('idle');
  const [gistRetry, setGistRetry] = useState(0);
  const [answeredLevel, setAnsweredLevel] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');

  const [progressRetry, setProgressRetry] = useState(0);
  const [saveStatus, setSaveStatus] = useState('idle');
  const saving = saveStatus === 'saving';

  useEffect(() => {
    if (!authReady || !user || !studySet) return;
    let active = true;
    fetch(`/api/me/progress/${studySet.targetLang}`, { credentials: 'include' })
      .then(readResponse)
      .then((result) => {
        if (!active) return;
        const progress = Object.fromEntries(result.words.map((word) => [word.studyItemId, word]));
        setProgressById(progress);
        const firstRound = makeRound(studySet.items, progress);
        setRoundTotal(firstRound.length);
        setFinalReviewActive(Boolean(firstRound[0]?.finalReview));
        setQueue(firstRound);
        setLoading(false);
      })
      .catch((requestError) => { if (active) { setError(requestError.message); setLoading(false); } });
    return () => { active = false; };
  }, [authReady, user?.id, studySet, progressRetry]);

  const task = queue[0];
  const item = task;
  const level = task?.level || 1;
  const shownLevel = feedback?.fromLevel ?? answeredLevel ?? level;
  const challenge = task?.challenge || challengeForLevel(shownLevel) || 'sentence';
  const choices = useMemo(() => challenge === 'gist' ? (gistData?.options || []) : shownLevel > 1 ? makeChoices(item, studySet?.items || []) : [], [challenge, gistData, item, shownLevel, studySet]);
  const allWordsLearned = Boolean(studySet?.items.length) && studySet.items.every((studyItem) => progressById[studyItem.id]?.level >= 5);

  useEffect(() => {
    if (!task) return;
    setRoundStats((current) => current.words[task.id] ? current : {
      ...current,
      words: { ...current.words, [task.id]: { startLevel: task.level, endLevel: task.level } },
    });
  }, [questionVersion, task]);


  useEffect(() => {
    if (!user || !item || challenge !== 'sentence' || level < 3 || finished) {
      setSentence('');
      setSentenceStatus('idle');
      return;
    }
    let active = true;
    setSentence('');
    setSentenceStatus('loading');
    fetch(`/api/me/progress/${studySet.targetLang}/${item.id}/sentence`, { method: 'POST', credentials: 'include' })
      .then(readResponse)
      .then((result) => { if (active) { setSentence(result.sentence); setSentenceStatus('ready'); } })
      .catch(() => { if (active) setSentenceStatus('error'); });
    return () => { active = false; };
  }, [challenge, finished, item?.id, level, questionVersion, sentenceRetry, studySet?.targetLang, user?.id]);

  useEffect(() => {
    if (!user || !item || challenge !== 'gist' || finished) {
      setGistData(null);
      setGistStatus('idle');
      return;
    }
    let active = true;
    setGistData(null);
    setGistStatus('loading');
    fetch(`/api/me/progress/${studySet.targetLang}/${item.id}/gist`, { method: 'POST', credentials: 'include' })
      .then(readResponse)
      .then((result) => { if (active) { setGistData(result); setGistStatus('ready'); } })
      .catch(() => { if (active) setGistStatus('error'); });
    return () => { active = false; };
  }, [challenge, finished, gistRetry, item?.id, questionVersion, studySet?.targetLang, user?.id]);

  useEffect(() => {
    if (!user || !studySet || !authReady || loading || error || queue.length || recap || finished || !Object.keys(progressById).length || !Object.keys(roundStats.words).length) return;
    const words = Object.entries(roundStats.words).map(([id, levels]) => {
      const item = studySet.items.find((candidate) => candidate.id === Number(id));
      return { id: Number(id), english: item?.english || '', targetText: item?.targetText || '', startLevel: levels.startLevel, endLevel: progressById[id]?.level ?? levels.endLevel, wrongTransitions: levels.wrongTransitions || [] };
    }).sort((left, right) => left.id - right.id);
    setRecap({ roundNumber, correct: roundStats.correct, answered: roundStats.answered, words, finalReview: finalReviewActive });
  }, [authReady, error, finalReviewActive, finished, loading, progressById, queue.length, recap, roundNumber, roundStats, studySet, user]);

  async function saveWord(id, nextLevel, introduced = true) {
    const response = await fetch(`/api/me/progress/${studySet.targetLang}/${id}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level: nextLevel, introduced, attemptId: sessionId + '-' + questionVersion, finalReview: Boolean(task.finalReview) }),
    });
    const { xpAwarded = 0, xpTotal, ...updated } = await readResponse(response);
    if (Number.isInteger(xpTotal)) onXp(xpTotal);
    setProgressById((current) => ({ ...current, [id]: { ...current[id], ...updated } }));
    setRoundStats((current) => ({
      ...current,
      xp: current.xp + xpAwarded,
      words: { ...current.words, [id]: { ...current.words[id], startLevel: current.words[id]?.startLevel ?? (progressById[id]?.level || 1), endLevel: updated.level, wrongTransitions: current.words[id]?.wrongTransitions || [] } },
    }));
    return xpAwarded;
  }

  async function advanceNewWord() {
    if (!item || saving) return;
    setSaveStatus('saving');
    try {
      await saveWord(item.id, 2, true);
      setQueue((current) => current.slice(1).map((queuedTask) => queuedTask.id === item.id ? { ...queuedTask, level: 2, isNew: false } : queuedTask));
      setShowAnswer(false);
      setQuestionVersion((version) => version + 1);
      setSaveStatus('idle');
    } catch { setSaveStatus('error'); }
  }

  async function answer(choice) {
    if (!item || saving || feedback || (answeredLevel !== null && saveStatus !== 'error')) return;
    setSaveStatus('saving');
    const correct = challenge === 'gist' ? choice === gistData?.correctOptionId : choice === item.english;
    const nextLevel = correct ? Math.min(level + 1, 5) : Math.max(level - 1, 1);
    setAnsweredLevel(level);
    setSelection(choice);
    try {
      const xp = await saveWord(item.id, nextLevel, true);
      setRoundStats((current) => ({
        ...current,
        answered: current.answered + 1,
        correct: current.correct + (correct ? 1 : 0),
        words: correct ? current.words : {
          ...current.words,
          [item.id]: {
            ...current.words[item.id],
            wrongTransitions: [...(current.words[item.id]?.wrongTransitions || []), { from: level, to: nextLevel }],
          },
        },
      }));
      setFeedback({ correct, nextLevel, fromLevel: level, xp });
      setSaveStatus('idle');
    } catch { setSaveStatus('error'); }
  }

  function continueAfterAnswer() {
    if (!feedback || !task) return;
    setQueue((current) => {
      const remaining = current.slice(1);
      if (feedback.correct && feedback.nextLevel >= 5) return remaining.filter((queuedTask) => queuedTask.id !== task.id);
      if (feedback.correct) return remaining.map((queuedTask) => queuedTask.id === task.id ? { ...queuedTask, level: feedback.nextLevel, isNew: false, challenge: challengeForLevel(feedback.nextLevel) } : queuedTask);
      const withoutDuplicates = remaining.filter((queuedTask) => queuedTask.id !== task.id);
      return [...withoutDuplicates, { ...task, level: feedback.nextLevel, isNew: false, challenge: challengeForLevel(feedback.nextLevel) }];
    });
    setSelection('');
    setAnsweredLevel(null);
    setFeedback(null);
    setQuestionVersion((version) => version + 1);
  }

  function continueAfterRound() {
    setRecap(null);
    setRoundStats({ correct: 0, answered: 0, xp: 0, words: {} });
    if (recap?.finalReview && allWordsLearned) {
      setFinished(true);
      return;
    }
    const nextRound = makeRound(studySet.items, progressById);
    if (!nextRound.length) { setFinished(true); return; }
    setRoundNumber((current) => current + 1);
    setRoundTotal(nextRound.length);
    setFinalReviewActive(Boolean(nextRound[0]?.finalReview));
    setQueue(nextRound);
    setQuestionVersion((version) => version + 1);
  }

  const lang = studySet?.targetLang;
  const completed = Math.max(0, roundTotal - queue.length);
  const promptStatus = challenge === 'gist' ? gistStatus : challenge === 'sentence' ? sentenceStatus : 'ready';
  const retryPrompt = challenge === 'gist' ? setGistRetry : setSentenceRetry;
  const failed = saveStatus === 'error';

  function renderPractice() {
    if (!authReady) return <p role="status">Loading…</p>;
    if (!user) return <><h2>Sign in to save your progress</h2><button className="reveal-button" onClick={onSignIn}>Log in or sign up</button></>;
    if (!studySet && studySetError) return <><p role="alert">Couldn’t load this set.</p><button className="reveal-button" onClick={() => window.location.reload()}>Try again</button></>;
    if (loading) return <p role="status">Loading your words…</p>;
    if (error) return <><p role="alert">Couldn’t load your progress.</p><button className="reveal-button" onClick={() => {
      setError('');
      setLoading(true);
      setProgressRetry((attempt) => attempt + 1);
    }}>Try again</button></>;
    if (recap) return <div className="round-recap">
      <div className="study-scroll" tabIndex={0} aria-label="Round results">
        <div className="recap-heading"><h2>Round {recap.roundNumber} complete</h2></div>
        <div className="recap-summary">
          <div><strong>{recap.answered ? `${Math.round((recap.correct / recap.answered) * 100)}%` : '—'}</strong><span>Correct</span><small>{recap.answered ? `${recap.correct} of ${recap.answered} answers` : 'No scored questions'}</small></div>
          <div><strong>{recap.words.length}</strong><span>Words shown</span><small>+{roundStats.xp} XP</small></div>
        </div>
        <h3>Words and levels</h3>
        <div className="recap-word-list">{recap.words.map((word) => <div className="recap-word-row" key={word.id}>
          <span><strong lang="en" dir="auto">{word.english}</strong><small lang={lang} dir="auto">{word.targetText}</small></span>
          <span className="recap-level-wrap">
            {word.wrongTransitions.length ? <>
              <span className="recap-level-missed">{word.wrongTransitions.map(({ from, to }, index) => <span key={index}>{levelName(from)} → {levelName(to)}</span>)}</span>
              {word.endLevel !== word.wrongTransitions.at(-1).to && <span className="recap-level">Now {levelName(word.endLevel)}</span>}
            </> : <span className="recap-level">{word.startLevel === word.endLevel ? levelName(word.endLevel) : `${levelName(word.startLevel)} → ${levelName(word.endLevel)}`}</span>}
          </span>
        </div>)}</div>
      </div>
      <div className="study-actions"><button className="reveal-button recap-next" onClick={continueAfterRound}>{recap.finalReview ? (allWordsLearned ? 'Finish learning' : 'Continue learning') : 'Next round'}</button></div>
    </div>;
    if (finished || !item) return <><h2>{finished ? 'All words learned' : 'All caught up'}</h2><button className="reveal-button" onClick={onHome}>Back to your sets</button></>;

    return <>
      <div key={questionVersion} className="study-scroll study-question" tabIndex={0} aria-label="Practice question">
        <div className="practice-meta">
          <span>{task.isNew ? 'New word' : levelName(shownLevel)}</span>
          <span>{level === 1 ? `Say it in ${languageNames[lang] || lang}` : challenge === 'choice' ? 'Choose the meaning' : challenge === 'sentence' ? 'Find it in a sentence' : 'Get the gist'}</span>
        </div>
        {level === 1 ? <div className="word-prompt">
          <h2 lang="en" dir="auto">{item.english}</h2>
          <p lang={lang} dir="auto" className="translation" style={{ visibility: showAnswer ? 'visible' : 'hidden' }}>{item.targetText}</p>
        </div> : <>
          <div className="challenge-prompt">
            {challenge === 'choice' ? <h2 lang={lang} dir="auto">{item.targetText}</h2> :
              promptStatus === 'error' ? <>
                <p role="alert">Couldn’t load this question.</p>
                <button className="reveal-button" onClick={() => retryPrompt((attempt) => attempt + 1)}>Try again</button>
              </> : promptStatus !== 'ready' ? <p role="status">Loading question…</p> :
                challenge === 'sentence' ? <blockquote lang={lang} dir="auto">{sentence}</blockquote> : <>
                  <GistScene scenario={gistData.scenario} />
                  <blockquote lang={lang} dir="auto">{gistData.sentence}</blockquote>
                  <p className="gist-instruction">What is happening in this scene?</p>
                </>}
          </div>
          {promptStatus === 'ready' && <div className="answer-options">{choices.map((choice) => {
            const optionId = challenge === 'gist' ? choice.id : choice;
            const optionText = challenge === 'gist' ? choice.text : choice;
            const isCorrect = optionId === (challenge === 'gist' ? gistData.correctOptionId : item.english);
            const selected = selection === optionId;
            const state = feedback && isCorrect ? 'answer-correct' : selected ? (feedback ? 'incorrect' : 'selected') : '';
            return <button key={optionId} className={`answer-option ${state}`} onClick={() => answer(optionId)} disabled={answeredLevel !== null}>
              <span lang="en" dir="auto">{optionText}</span>
              <span className="study-mark" aria-hidden="true">{feedback && (isCorrect ? '✓' : selected ? '✕' : '')}</span>
            </button>;
          })}</div>}
        </>}
      </div>
      <div className="study-actions">
        {saving ? <span role="status">Saving…</span> : failed ? <>
          <span role="alert">Couldn’t save.</span>
          <button className="reveal-button" onClick={() => level === 1 ? advanceNewWord() : answer(selection)}>Retry save</button>
        </> : level === 1 ? <button className="reveal-button" onClick={showAnswer ? advanceNewWord : () => setShowAnswer(true)}>{showAnswer ? 'Next word' : 'Show answer'}</button> :
          feedback && <>
            <span role="status" className={feedback.correct ? 'study-correct' : 'study-wrong'}>{feedback.correct ? 'Correct' : 'Not quite'} · {levelName(feedback.nextLevel)}{feedback.xp > 0 && ` · +${feedback.xp} XP`}</span>
            <button className="reveal-button" onClick={continueAfterAnswer}>Next question</button>
          </>}
      </div>
    </>;
  }

  return <div className="site-shell learn-shell">
    <header className="topbar learn-topbar">
      <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); onHome(); }}><span className="brand-mark"><Compass size={20} strokeWidth={2.2} /></span> sobrevi</a>
      <div className="learn-top-account">{user && <><span className="xp-pill">✦ {user.xpTotal} XP</span><span className="learn-user-name">{user.displayName || user.email}</span></>}</div>
    </header>
    <main className="learn-page">
      <div className="study-nav">
        <button className="learn-back" onClick={onHome}><ChevronLeft size={17} /> Back to your sets</button>
        {roundTotal > 0 && <span>Round {roundNumber} · {completed}/{roundTotal}</span>}
      </div>
      <h1 dir="auto">{studySet?.title || 'Practice'}</h1>
      {roundTotal > 0 && <div className="learn-progress-track" role="progressbar" aria-label={`Round ${roundNumber}`} aria-valuemin={0} aria-valuemax={roundTotal} aria-valuenow={completed}>
        <span style={{ width: `${completed / roundTotal * 100}%` }} />
      </div>}
      <section className={`practice-card learn-practice-card ${!item && !recap ? 'study-empty' : ''}`} aria-live="polite">
        {renderPractice()}
      </section>
    </main>
  </div>;
}

const startingLevels = [
  { level: 1, symbol: '×', label: 'New' },
  { level: 2, symbol: '~', label: 'Learning' },
  { level: 5, symbol: '✓', label: 'Learned' },
];

function SetSetupPage({ slug, user, authReady, onBack, onDone, onSignIn }) {
  const [studySet, setStudySet] = useState(null);
  const [levels, setLevels] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    Promise.all([
      fetch(`/api/study-sets/${slug}/items`).then(readResponse),
    ]).then(([setData]) => {
      if (!active) return;

      return fetch(`/api/me/progress/${setData.targetLang}`, { credentials: 'include' }).then(readResponse).then((progress) => {
        if (!active) return;
        setStudySet(setData);
        setLevels(Object.fromEntries(progress.words.map((word) => [word.studyItemId, [1, 2, 5].includes(word.level) ? word.level : 1])));
      });
    }).catch((requestError) => { if (active) setError(requestError.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authReady, slug, user]);

  async function saveAndStart() {
    if (!studySet) return;
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/me/study-sets/${studySet.slug}/initial-levels`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ levels: studySet.items.map((item) => ({ studyItemId: item.id, level: levels[item.id] || 1 })) }),
      });
      await readResponse(response);
      onDone(studySet.slug);
    } catch (requestError) { setError(requestError.message); } finally { setSaving(false); }
  }

  return <div className="site-shell setup-shell">
    <header className="topbar"><a className="brand" href="/" onClick={(event) => { event.preventDefault(); onBack(); }}><span className="brand-mark"><Compass size={20} strokeWidth={2.2} /></span> sobrevi</a></header>
    <main className="setup-page">
      <button className="learn-back" onClick={onBack}><ChevronLeft size={17} /> Back to your sets</button>
      {!user && authReady ? <section className="setup-empty"><h1>Save your word levels</h1><p>Sign in to set a starting point for each word.</p><button className="reveal-button" onClick={onSignIn}>Log in or sign up</button></section> : loading ? <section className="setup-empty"><h1>Loading words…</h1></section> : studySet ? <>
        <section className="setup-heading">
          <h1>{studySet.title}</h1>
          <p>Choose a starting level for each word.</p>
          <div className="setup-legend">{startingLevels.map(({ level, symbol, label }) =>
            <span key={level}><i className={`setup-symbol level-radio-${level}`}>{symbol}</i> {label}</span>
          )}</div>
        </section>
        <section className="setup-word-list" aria-label="Starting level for each word">
          {studySet.items.map(item => <div className="setup-word-row" key={item.id}>
            <span className="setup-word"><strong>{item.english}</strong><small>{item.targetText}</small></span>
            <div className="level-radios" role="radiogroup" aria-label={`Starting level for ${item.english}`}>
              {startingLevels.map(({ level, symbol, label }) =>
                <label key={level} className={`level-radio level-radio-${level}`}>
                  <input type="radio" name={`level-${item.id}`} value={level} checked={(levels[item.id] || 1) === level}
                    aria-label={`${label}: ${item.english}`} disabled={saving}
                    onChange={() => setLevels(current => ({ ...current, [item.id]: level }))} />
                  <span aria-hidden="true">{symbol}</span>
                </label>
              )}
            </div>
          </div>)}
        </section>
        {error && <p className="error-message setup-error" role="alert">{error}</p>}
        <div className="setup-footer"><span>{studySet.items.length} words</span><button className="reveal-button" onClick={saveAndStart} disabled={saving}>{saving ? 'Saving…' : 'Save and start learning'} <ArrowRight size={17} /></button></div>
      </> : <section className="setup-empty"><h1>Couldn’t load this set</h1>{error && <p className="error-message">{error}</p>}</section>}
    </main>
  </div>;
}

function GetStartedPage({ guest, loading = false, error = '', onLogin, onSignup, onAddSet }) {
  return <div className="site-shell">
    <header className="topbar get-started-topbar"><a className="brand" href="/"><span className="brand-mark"><Compass size={20} strokeWidth={2.2} /></span> sobrevi</a></header>
    <main className="get-started-page">
      <span className="eyebrow">{guest ? 'WELCOME TO SOBREVI' : 'YOUR FIRST STUDY SET'}</span>
      <h1>{loading ? 'Loading your sets…' : guest ? 'Ready for your next trip?' : 'Let’s get started.'}</h1>
      <p>{guest ? 'Sign in or create an account to save your progress and start learning.' : 'Add a language to your library and choose your starting level.'}</p>
      {error && <p className="error-message" role="alert">{error}</p>}
      {!loading && <div className="get-started-actions">{guest ? <><button className="reveal-button" onClick={onSignup}>Create an account <ArrowRight size={17} /></button><button className="get-started-login" onClick={onLogin}>Log in</button></> : <button className="reveal-button" onClick={onAddSet}>Add a study set <ArrowRight size={17} /></button>}</div>}
    </main>
  </div>;
}

function CountryPicker({ sets, owned, onAdd, onLearn, ready, error }) {
  const [code, select] = useState('');
  const [pending, setPending] = useState('');
  const byLanguage = new Map((sets ?? []).map(set => [set.targetLang, set]));
  const countries = countryLanguages.filter(country => country.languages.some(lang => byLanguage.has(lang)))
    .sort((a, b) => a.name.localeCompare(b.name));
  const country = countries.find(entry => entry.code === code);
  const choices = country?.languages.map(lang => byLanguage.get(lang)).filter(Boolean) || [];
  async function choose(set, inLibrary) {
    if (inLibrary) return onLearn(set.slug);
    setPending(set.slug);
    try { await onAdd(set); } finally { setPending(''); }
  }
  return <section className="country-picker" aria-label="Choose by country">
    <Suspense fallback={<div className="map-loading">Loading map…</div>}>
      <WorldMap supportedCodes={new Set(countries.map(entry => entry.code))} selectedCode={code} onSelect={select} />
    </Suspense>
    <div className="country-options">
      <label htmlFor="country-select">Choose a country</label>
      <select id="country-select" value={code} onChange={event => select(event.target.value)}>
        <option value="">{sets === null ? 'Loading countries…' : 'All supported countries'}</option>
        {countries.map(entry => <option key={entry.code} value={entry.code}>{entry.name}</option>)}
      </select>
      <div aria-live="polite" className="country-choices">
        {error ? <p role="alert" className="error-message">{error}</p> : !ready || sets === null ? <p role="status">Loading study sets…</p> : !countries.length && <p>No study sets available.</p>}
        {country && <h2>{country.name} · {choices.length} {choices.length === 1 ? 'language' : 'languages'}</h2>}
        {choices.map(set => {
          const inLibrary = owned.some(item => item.slug === set.slug);
          return <button key={set.slug} disabled={Boolean(pending) || !ready} onClick={() => choose(set, inLibrary)}>
            <strong>{languageNames[set.targetLang]}</strong>
            <span>{pending === set.slug ? 'Adding…' : inLibrary ? 'Study' : 'Add set'} <ArrowRight size={16} /></span>
          </button>;
        })}
      </div>
    </div>
  </section>;
}


export default function App() {
  const [studySet, setStudySet] = useState(null);
  const [studySetError, setStudySetError] = useState('');
  const [studySets, setStudySets] = useState(null);
  const [myStudySets, setMyStudySets] = useState([]);
  const [mySetsError, setMySetsError] = useState('');
  const [mySetsReady, setMySetsReady] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(new URLSearchParams(window.location.search).get('set') || defaultSlug);
  const [error, setError] = useState('');
  const [pathname, setPathname] = useState(window.location.pathname);
  const [authMode, setAuthMode] = useState('');
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  useEffect(() => {
    const syncPath = () => {
      setPathname(window.location.pathname);
      setSelectedSlug(new URLSearchParams(window.location.search).get('set') || defaultSlug);
    };
    window.addEventListener('popstate', syncPath);
    return () => window.removeEventListener('popstate', syncPath);
  }, []);

  useEffect(() => {
    document.title = pathname === '/learn' ? 'Learn · Sobrevi' : pathname === '/sets' ? 'My sets · Sobrevi' : 'Sobrevi · Language for the road';
  }, [pathname]);

  useEffect(() => {
    fetch('/api/study-sets')
      .then((response) => { if (!response.ok) throw new Error('Study sets could not be loaded.'); return response.json(); })
      .then(setStudySets)
      .catch(() => { setStudySets([]); setError('Couldn’t load study sets. Please refresh the page.'); });
    fetch('/api/me', { credentials: 'include' })
      .then((response) => response.ok ? response.json() : null)
      .then((result) => { if (result?.user) setUser(result.user); })
      .catch(() => {})
      .finally(() => setAuthReady(true));
  }, []);

  useEffect(() => {
    let active = true;
    setStudySetError('');
    setStudySet(null);
    if (pathname !== '/learn' || !user?.id) return;
    fetch(`/api/study-sets/${encodeURIComponent(selectedSlug)}/items`)
      .then((response) => { if (!response.ok) throw new Error('Study set could not be loaded.'); return response.json(); })
      .then((result) => { if (active) setStudySet(result); })
      .catch(() => { if (active) setStudySetError('Couldn’t load this study set. Please try again.'); });
    return () => { active = false; };
  }, [pathname, selectedSlug, user?.id]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) { setMyStudySets([]); setMySetsReady(true); return; }
    let active = true;
    setMySetsReady(false);
    setMySetsError('');
    fetch('/api/me/study-sets', { credentials: 'include' })
      .then(readResponse)
      .then((sets) => { if (active) setMyStudySets(sets); })
      .catch((requestError) => { if (active) setMySetsError(requestError.message); })
      .finally(() => { if (active) setMySetsReady(true); });
    return () => { active = false; };
  }, [authReady, user?.id]);

  const navigate = (path) => {
    const target = new URL(path, window.location.origin);
    window.history.pushState({}, '', `${target.pathname}${target.search}${target.hash}`);
    setPathname(target.pathname);
    const requestedSet = target.searchParams.get('set');
    if (requestedSet) setSelectedSlug(requestedSet);
  };
  const openLearn = (setSlug = selectedSlug) => {
    setSelectedSlug(setSlug);
    navigate(`/learn?set=${encodeURIComponent(setSlug)}`);
    if (user) {
      fetch(`/api/me/study-sets/${encodeURIComponent(setSlug)}/recent`, { method: 'POST', credentials: 'include' })
        .then(readResponse)
        .then((result) => setUser((current) => current && current.lastStudySetSlug !== result.lastStudySetSlug ? { ...current, lastStudySetSlug: result.lastStudySetSlug } : current))
        .catch((requestError) => setMySetsError(requestError.message));
    }
  };
  const goHome = () => navigate('/');
  const homeStudySet = myStudySets.find((set) => set.slug === user?.lastStudySetSlug)
    || myStudySets.find((set) => set.slug === defaultSlug)
    || myStudySets[0];

  async function addStudySet(set) {
    if (!user) { setAuthMode('login'); return; }
    setMySetsError('');
    try {
      const response = await fetch(`/api/me/study-sets/${set.slug}`, { method: 'POST', credentials: 'include' });
      await readResponse(response);
      setMyStudySets((current) => current.some((owned) => owned.slug === set.slug) ? current : [...current, set]);
      setSelectedSlug(set.slug);
      navigate(`/sets/${encodeURIComponent(set.slug)}/setup`);
    } catch (requestError) { setMySetsError(requestError.message); }
  }

  async function signOut() {
    setLogoutError('');
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      if (!response.ok) throw new Error('Could not sign out. Please try again.');
      setUser(null);
    } catch (requestError) { setLogoutError(requestError.message); }
  }

  const protectedRoute = pathname === '/learn' || pathname === '/sets/add' || /^\/sets\/[^/]+\/setup$/.test(pathname);
  const visibleAuthMode = authMode || (protectedRoute && authReady && !user ? 'login' : '');
  if (visibleAuthMode) {
    const closeAuth = () => { setAuthMode(''); navigate('/'); };
    return <div className="site-shell">
      <header className="topbar auth-topbar">
        <a className="brand" href="/" onClick={event => { event.preventDefault(); closeAuth(); }}>
          <span className="brand-mark"><Compass size={20} strokeWidth={2.2} /></span> sobrevi
        </a>
        <button className="auth-back" onClick={closeAuth}><ChevronLeft size={17} /> Back to home</button>
      </header>
      <AuthPage key={visibleAuthMode} mode={visibleAuthMode} onModeChange={setAuthMode}
        onSuccess={signedInUser => { setUser(signedInUser); setAuthMode(''); }} />
    </div>;
  }
  if (pathname === '/' && (!authReady || !user || !mySetsReady || !myStudySets.length)) return <GetStartedPage guest={authReady && !user} loading={!authReady || Boolean(user && !mySetsReady)} error={mySetsError} onLogin={() => setAuthMode('login')} onSignup={() => setAuthMode('signup')} onAddSet={() => navigate('/sets/add')} />;

  if (pathname === '/learn') return <LearnPage onXp={xpTotal => setUser(current => current && current.id === user?.id ? { ...current, xpTotal } : current)} key={selectedSlug} studySet={studySet?.slug === selectedSlug ? studySet : null} studySetError={studySetError} user={user} authReady={authReady} onSignIn={() => setAuthMode('login')} onHome={() => navigate('/sets')} />;

  const setupMatch = pathname.match(/^\/sets\/([^/]+)\/setup$/);
  if (setupMatch) return <SetSetupPage slug={decodeURIComponent(setupMatch[1])} user={user} authReady={authReady} onBack={() => navigate('/sets')} onSignIn={() => setAuthMode('login')} onDone={openLearn} />;

  if (pathname === '/sets/add') {
    return <div className="site-shell">
      <header className="topbar"><a className="brand" href="/" onClick={(event) => { event.preventDefault(); goHome(); }}><span className="brand-mark"><Compass size={20} strokeWidth={2.2} /></span> sobrevi</a><nav><a href="/" onClick={(event) => { event.preventDefault(); goHome(); }}>Study</a><a className="nav-current" href="/sets" onClick={(event) => { event.preventDefault(); navigate('/sets'); }}>My sets</a></nav><span /></header>
      <main className="sets-page"><button className="learn-back" onClick={() => navigate('/sets')}><ChevronLeft size={17} /> Back to your sets</button><section className="sets-heading"><h1>Add a study set</h1></section><CountryPicker sets={studySets} owned={myStudySets} onAdd={addStudySet} onLearn={openLearn} ready={mySetsReady} error={mySetsError || error} /></main>
    </div>;
  }

  if (pathname === '/sets' && (!authReady || !user || !mySetsReady || !myStudySets.length)) return <GetStartedPage guest={authReady && !user} loading={!authReady || Boolean(user && !mySetsReady)} error={mySetsError} onLogin={() => setAuthMode('login')} onSignup={() => setAuthMode('signup')} onAddSet={() => navigate('/sets/add')} />;

  if (pathname === '/sets') return <div className="site-shell">
    <header className="topbar"><a className="brand" href="/" onClick={(event) => { event.preventDefault(); goHome(); }}><span className="brand-mark"><Compass size={20} strokeWidth={2.2} /></span> sobrevi</a><nav><a href="/" onClick={(event) => { event.preventDefault(); goHome(); }}>Study</a><a className="nav-current" href="/sets">My sets</a></nav>{user ? <div className="account-actions"><span className="account-name">{user.displayName || user.email}</span><span className="xp-pill">✦ {user.xpTotal} XP</span><button className="signout-button" onClick={signOut} aria-label="Sign out"><LogOut size={16} /></button></div> : <div className="guest-actions"><button className="login-link" onClick={() => setAuthMode('login')}>Log in</button><button className="signup-link" onClick={() => setAuthMode('signup')}>Sign up</button></div>}</header>
    <main className="sets-page"><section className="sets-heading sets-heading-row"><h1>My study sets</h1><button className="add-set-button" onClick={() => navigate('/sets/add')} aria-label="Add a study set" title="Add a study set">+</button></section>
      <section className="sets-grid">
        {myStudySets.map(set => <button className="set-tile" key={set.slug} onClick={() => openLearn(set.slug)}>
          <span className="set-tile-art" style={{ backgroundColor: flagColors[set.targetLang] }}>
            <LanguageFlag code={set.targetLang} className="set-tile-flag" />
          </span>
          <span className="set-tile-copy">
            <strong>{set.title}</strong>
            <span className="set-tile-link">Start learning <ArrowRight size={17} /></span>
          </span>
        </button>)}
      </section>
      {mySetsError && <p className="error-message">{mySetsError}</p>}<footer><span>sobrevi<span className="brand-dot">.</span></span><span>Learn a little. Go a long way.</span></footer></main>
  </div>;

  return <div className="site-shell">
    <header className="topbar">
      <a className="brand" href="#home"><span className="brand-mark"><Compass size={20} strokeWidth={2.2} /></span> sobrevi</a>
      <nav><a className="nav-current" href="#practice">Study</a><a href="/sets" onClick={(event) => { event.preventDefault(); navigate('/sets'); }}>My sets</a></nav>
      {user ? <div className="account-actions"><span className="account-name">{user.displayName || user.email}</span><span className="xp-pill">✦ {user.xpTotal} XP</span><button className="signout-button" onClick={signOut} aria-label="Sign out"><LogOut size={16} /></button></div> : <div className="guest-actions"><button className="login-link" onClick={() => setAuthMode('login')}>Log in</button><button className="signup-link" onClick={() => setAuthMode('signup')}>Sign up</button></div>}
    </header>

    <main id="home">
      {logoutError && <p className="auth-error logout-error" role="alert">{logoutError}</p>}
      <section className="welcome">
        <h1>A little language<br /><em>goes a long way.</em></h1>
      </section>

      {(!authReady || !user || !mySetsReady || !myStudySets.length) ? <GetStartedPage guest={authReady && !user} loading={!authReady || Boolean(user && !mySetsReady)} error={mySetsError} onLogin={() => setAuthMode('login')} onSignup={() => setAuthMode('signup')} onAddSet={() => navigate('/sets/add')} /> : <section className="study-layout study-layout-single" id="practice">
        <div className="study-main">


          <button className={`start-card start-card-${homeStudySet?.targetLang || 'es'}`} onClick={() => openLearn(homeStudySet?.slug || defaultSlug)}>
            <div className="start-art" style={{ backgroundColor: flagColors[homeStudySet?.targetLang || 'es'] }}><LanguageFlag code={homeStudySet?.targetLang || 'es'} className="start-flag" /></div>
            <div className="start-content"><h2>{homeStudySet?.title || 'Spanish for travel'}</h2><span className="start-link">Start learning <ArrowRight size={17} /></span></div>
          </button>
          {error && <p className="error-message">{error}</p>}
        </div>

      </section>}
      <footer><span>sobrevi<span className="brand-dot">.</span></span><span>Learn a little. Go a long way.</span></footer>
    </main>
  </div>;
}
