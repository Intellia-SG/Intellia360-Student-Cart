import React, { useEffect, useState } from 'react';
import { setMuted, stopNarration } from '../audio.js';
import { TopNav } from '../components/TopNav.jsx';
import { IntroModal } from '../stages/IntroPhase.jsx';
import { WonderPhase } from '../stages/WonderPhase.jsx';
import { StoryPhase } from '../stages/StoryPhase.jsx';
import { SimulatePhase } from '../stages/SimulatePhase.jsx';
import { PracticeWorldSelect, PracticeQuiz } from '../stages/PracticePhase.jsx';
import { ReflectPhase, CelebrationScreen } from '../stages/ReflectPhase.jsx';
import { useRouter } from '../context/RouterContext.jsx';

/**
 * Preserves the full interactive Grade 6 Circumference Quest 5-phase lesson
 * with safe Audio & UI cleanup when navigating away.
 */
export function LessonPage() {
  const { navigate } = useRouter();
  const [phase, setPhase] = useState('intro');
  const [muted, setMutedState] = useState(false);
  const [xp, setXp] = useState(0);
  const [worldResults, setWorldResults] = useState(Array(10).fill(null));
  const [activeWorld, setActiveWorld] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [storySlideInfo, setStorySlideInfo] = useState(null);

  useEffect(() => {
    return () => {
      stopNarration();
    };
  }, []);

  const completed = {
    wonder: phase !== 'intro' && phase !== 'wonder',
    story: !['intro', 'wonder', 'story'].includes(phase),
    simulate: !['intro', 'wonder', 'story', 'simulate'].includes(phase),
    practice: worldResults.some((r) => r != null && r > 0),
    reflect: done,
  };

  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);

  const toggleMute = () => {
    setMutedState((m) => {
      setMuted(!m);
      return !m;
    });
  };

  const resetProgress = () => {
    stopNarration();
    setXp(0);
    setWorldResults(Array(10).fill(null));
    setBestStreak(0);
    setDone(false);
    setStorySlideInfo(null);
    setActiveWorld(0);
  };

  const reset = () => {
    resetProgress();
    setPhase('intro');
  };

  const goPhase = (key) => {
    stopNarration();
    if (key !== 'story') setStorySlideInfo(null);
    if (key === 'practice') {
      setPhase('practice-worlds');
    } else {
      setPhase(key);
    }
  };

  const finishQuiz = (idx, starsEarned) => {
    stopNarration();
    if (starsEarned != null) {
      setWorldResults((prev) => {
        const next = [...prev];
        next[idx] = starsEarned;
        return next;
      });
      setBestStreak((b) => Math.max(b, starsEarned));
    }
    setPhase('practice-worlds');
  };

  return (
    <div className="lesson-shell">
      {phase !== 'intro' && (
        <TopNav
          phase={phase === 'practice-quiz' || phase === 'practice-worlds' ? 'practice' : phase}
          completed={completed}
          muted={muted}
          onToggleMute={toggleMute}
          onHome={() => {
            resetProgress();
            navigate('/courses');
          }}
          onGoPhase={goPhase}
          slideInfo={phase === 'story' ? storySlideInfo : null}
        />
      )}

      {phase === 'intro' && (
        <button
          type="button"
          onClick={() => {
            stopNarration();
            navigate('/courses');
          }}
          className="fixed left-4 top-4 z-50 min-h-[48px] rounded-full border border-white/25 bg-[#180c3c]/90 px-4 font-display text-xs font-black text-white shadow-lg backdrop-blur-md transition hover:bg-[#25145b]"
        >
          ← Back to Courses
        </button>
      )}

      <main
        className={`flex-1 min-h-0 flex flex-col relative overflow-hidden ${
          phase !== 'intro' ? 'pt-12' : ''
        }`}
      >
        {phase === 'intro' && (
          <IntroModal
            onBegin={() => {
              resetProgress();
              setPhase('wonder');
            }}
          />
        )}

        {phase === 'wonder' && (
          <WonderPhase muted={muted} onNext={() => setPhase('story')} />
        )}

        {phase === 'story' && (
          <StoryPhase
            muted={muted}
            onSlideChange={(current, total) => setStorySlideInfo({ current, total })}
            onDone={() => {
              setStorySlideInfo(null);
              setPhase('simulate');
            }}
          />
        )}

        {phase === 'simulate' && (
          <SimulatePhase muted={muted} onNext={() => setPhase('practice-worlds')} />
        )}

        {phase === 'practice-worlds' && !done && (
          <PracticeWorldSelect
            worldResults={worldResults}
            onPlay={(i) => {
              setActiveWorld(i);
              setPhase('practice-quiz');
            }}
            onGoReflect={() => setPhase('reflect')}
          />
        )}

        {phase === 'practice-quiz' && (
          <PracticeQuiz
            worldIndex={activeWorld}
            muted={muted}
            addXp={(n) => setXp((x) => x + n)}
            onFinish={finishQuiz}
          />
        )}

        {phase === 'reflect' && !done && (
          <ReflectPhase
            xp={xp}
            stars={totalStars}
            bestStreak={bestStreak}
            worldResults={worldResults}
            muted={muted}
            onComplete={() => setDone(true)}
          />
        )}

        {done && (
          <CelebrationScreen xp={xp} stars={totalStars} onRestart={reset} />
        )}
      </main>
    </div>
  );
}
