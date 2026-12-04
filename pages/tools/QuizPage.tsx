import { useEffect, useMemo, useState } from 'react';
import { Brain, Check, RotateCcw, Trophy, X } from 'lucide-react';
import ToolLayout from './ToolLayout';
import { QUIZ_QUESTIONS } from '../../data/quizQuestions';

const BEST_KEY = 'ma-quiz-best-v1';

type Phase = 'start' | 'playing' | 'results';

function loadBest(): number | null {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

function scoreMessage(score: number, total: number): string {
  const ratio = score / total;
  if (ratio === 1) return 'Perfect — mashaAllah! You know your Quran and Hadith well.';
  if (ratio >= 0.8) return 'Excellent — very strong knowledge. A few more to polish.';
  if (ratio >= 0.6) return 'Good work — a solid base. Read the explanations below and try again.';
  if (ratio >= 0.4) return 'A fair start — the explanations below teach each answer. Try again and beat your score.';
  return 'Every expert was once a beginner. Read the explanations below, then try again.';
}

export default function QuizPage() {
  const [phase, setPhase] = useState<Phase>('start');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [best, setBest] = useState<number | null>(null);

  useEffect(() => {
    setBest(loadBest());
  }, []);

  const total = QUIZ_QUESTIONS.length;
  const question = QUIZ_QUESTIONS[index];
  const score = useMemo(() => answers.filter((a, i) => a === QUIZ_QUESTIONS[i].correctIndex).length, [answers]);

  const startQuiz = () => {
    setIndex(0);
    setSelected(null);
    setAnswers([]);
    setPhase('playing');
  };

  const pick = (optionIndex: number) => {
    if (selected !== null) return;
    setSelected(optionIndex);
    setAnswers((prev) => [...prev, optionIndex]);
  };

  const next = () => {
    if (index + 1 >= total) {
      const finalScore = answers.filter((a, i) => a === QUIZ_QUESTIONS[i].correctIndex).length;
      try {
        const prevBest = loadBest();
        if (prevBest === null || finalScore > prevBest) {
          localStorage.setItem(BEST_KEY, String(finalScore));
          setBest(finalScore);
        }
      } catch {
        /* storage unavailable — score still shows */
      }
      setPhase('results');
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
  };

  return (
    <ToolLayout
      title="Islamic Knowledge Quiz"
      description="Test what you know about the Quran and Hadith — 15 questions with the source for every answer. Free, no sign-up."
      path="/tools/islamic-quiz"
      eyebrow="Free Tool — Islamic Knowledge Quiz"
      intro="Fifteen questions about the Quran and the Hadith — every answer comes with its source, so the quiz teaches as you play. Your best score is saved on your device."
      currentSlug="islamic-quiz"
    >
      {phase === 'start' && (
        <div className="tool-panel p-6 text-center sm:p-10">
          <span className="tool-icon-tile mx-auto">
            <Brain size={26} />
          </span>
          <h2 className="font-display mt-5 text-2xl font-bold sm:text-3xl">Ready to test your knowledge?</h2>
          <p className="tool-muted mx-auto mt-3 max-w-xl text-sm leading-relaxed">
            {total} questions — about the Quran first, then the Hadith. Pick an answer and you will see
            straight away whether it is right, why, and where it comes from. No account, no timer, no
            pressure.
          </p>
          {best !== null && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0E745E]/10 px-4 py-2 text-sm font-bold text-[#0E745E]">
              <Trophy size={16} aria-hidden="true" /> Your best score: {best} / {total}
            </p>
          )}
          <div className="mt-8">
            <button
              type="button"
              onClick={startQuiz}
              className="inline-flex items-center gap-2 rounded-full bg-[#0E745E] px-8 py-3 text-base font-bold text-white transition-colors hover:bg-[#0A5948]"
            >
              <Brain size={18} aria-hidden="true" /> Start the quiz
            </button>
          </div>
          <p className="tool-muted mt-5 text-xs leading-relaxed">
            Every answer is checked against the Quran or an authentic hadith collection, and the source is
            shown with each answer.
          </p>
        </div>
      )}

      {phase === 'playing' && (
        <div>
          {/* Progress */}
          <div className="tool-panel p-6">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-bold uppercase tracking-[0.15em] tool-emerald-text">
                Question {index + 1} of {total}
              </p>
              <p className="text-sm font-bold">
                {score} correct so far
              </p>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#071A16]/10">
              <div
                className="h-full rounded-full bg-[#0E745E] transition-all"
                style={{ width: `${((index + (selected !== null ? 1 : 0)) / total) * 100}%` }}
              />
            </div>
          </div>

          {/* Question */}
          <div className="tool-panel mt-6 p-6 sm:p-8">
            <span className="tool-pill-gold">{question.category}</span>
            <h2 className="font-display mt-4 text-2xl font-bold leading-snug sm:text-3xl">{question.question}</h2>

            <div className="mt-6 grid gap-3">
              {question.options.map((option, i) => {
                const isCorrect = i === question.correctIndex;
                const isPicked = i === selected;
                const revealed = selected !== null;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => pick(i)}
                    disabled={revealed}
                    aria-pressed={isPicked}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left text-base font-bold transition-all ${
                      revealed && isCorrect
                        ? 'border-[#0E745E] bg-[#0E745E]/10 text-[#071A16]'
                        : revealed && isPicked
                          ? 'border-[#A81D1D] bg-[#A81D1D]/10 text-[#071A16]'
                          : 'border-[var(--border-muted)] bg-white hover:border-[#0E745E]/50'
                    }`}
                  >
                    <span>{option}</span>
                    {revealed && isCorrect && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0E745E] text-white">
                        <Check size={14} aria-label="Correct" />
                      </span>
                    )}
                    {revealed && isPicked && !isCorrect && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#A81D1D] text-white">
                        <X size={14} aria-label="Not correct" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className="mt-6 rounded-2xl bg-[#071A16]/5 p-5">
                <p className="text-base font-bold">
                  {selected === question.correctIndex ? 'Correct — mashaAllah!' : 'Not quite — the right answer is highlighted above.'}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#071A16]/75">{question.explanation}</p>
                <p className="mt-3 text-xs font-bold uppercase tracking-[0.12em] tool-emerald-text">
                  Source: {question.source}
                </p>
                <button
                  type="button"
                  onClick={next}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0E745E] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0A5948]"
                >
                  {index + 1 >= total ? 'See my score' : 'Next question'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'results' && (
        <div>
          <div className="tool-panel p-6 text-center sm:p-10">
            <span className="tool-icon-tile mx-auto">
              <Trophy size={26} />
            </span>
            <h2 className="font-display mt-5 text-2xl font-bold sm:text-3xl">
              You scored {score} out of {total}
            </h2>
            <p className="tool-muted mx-auto mt-3 max-w-xl text-sm leading-relaxed">{scoreMessage(score, total)}</p>
            {best !== null && score >= best && score > 0 && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#C89B3C]/15 px-4 py-2 text-sm font-bold text-[#8a6a1d]">
                <Trophy size={16} aria-hidden="true" /> New best score!
              </p>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={startQuiz}
                className="inline-flex items-center gap-2 rounded-full bg-[#0E745E] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0A5948]"
              >
                <RotateCcw size={16} aria-hidden="true" /> Play again
              </button>
            </div>
          </div>

          {/* Review */}
          <section className="mt-10">
            <span className="tool-eyebrow">Review your answers</span>
            <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">What you got — and why</h2>
            <div className="mt-6 grid gap-4">
              {QUIZ_QUESTIONS.map((q, i) => {
                const picked = answers[i];
                const right = picked === q.correctIndex;
                return (
                  <div key={q.question} className="tool-card p-6">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-bold leading-snug">
                        {i + 1}. {q.question}
                      </p>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white ${
                          right ? 'bg-[#0E745E]' : 'bg-[#A81D1D]'
                        }`}
                      >
                        {right ? <Check size={14} aria-label="Correct" /> : <X size={14} aria-label="Not correct" />}
                      </span>
                    </div>
                    {!right && (
                      <p className="mt-2 text-sm">
                        <span className="tool-muted">You picked:</span>{' '}
                        <span className="font-bold">{q.options[picked]}</span>
                      </p>
                    )}
                    <p className="mt-1 text-sm">
                      <span className="tool-muted">Correct answer:</span>{' '}
                      <span className="font-bold tool-emerald-text">{q.options[q.correctIndex]}</span>
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#071A16]/75">{q.explanation}</p>
                    <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] tool-emerald-text">
                      Source: {q.source}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </ToolLayout>
  );
}
