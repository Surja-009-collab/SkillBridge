import { BookmarkPlus, CheckCircle2, Copy, Sparkles, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import Badge from './Badge';
import Button from './Button';
import Card from './Card';

export default function InterviewQuestionCard({ item, onSave, onCopy, onPracticed }) {
  const [answer, setAnswer] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showExpected, setShowExpected] = useState(false);
  const [practiceSaving, setPracticeSaving] = useState(false);
  const attemptId = useRef(typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}_${Math.random()}`).current;
  
  const submitAnswer = async () => {
    if (!answer.trim()) return;
    setSubmitting(true);
    try {
      const svc = await import('../../services/aiService');
      let res;
      if (item.category === 'Coding' || item.category === 'coding') {
        // expect tests to be provided in item.tests (optional)
        const tests = item.tests || [];
        res = await svc.evaluateCodingAnswer({ question: item.question, code: answer, language: item.language || 'javascript', tests });
      } else {
        res = await svc.evaluateInterviewAnswer({ question: item.question, answer, expected: item.expectedAnswer, category: item.category });
      }
      const data = res.data?.data ?? res.data;
      setAnalysis(data);
    } catch (e) {
      setAnalysis({ error: 'Unable to evaluate answer right now.' });
    } finally {
      setSubmitting(false);
    }
  };

  const markPracticed = async () => {
    if (item.practiced || practiceSaving) return;
    setPracticeSaving(true);
    try {
      await onPracticed(item, answer, attemptId, analysis);
    } finally {
      setPracticeSaving(false);
    }
  };

  return (
    <Card className="border-slate-200 p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-primary-600">{item.category}</p>
          <h3 className="mt-2 text-lg font-semibold leading-7 text-slate-900">{item.question}</h3>
        </div>
        <Badge variant={item.difficulty === 'Hard' ? 'danger' : item.difficulty === 'Medium' ? 'warning' : 'success'}>
          {item.difficulty}
        </Badge>
      </div>
      <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Expected answer</p>
          <div className="flex items-center gap-2">
            {!showExpected ? (
              <Button size="xs" variant="outline" onClick={() => setShowExpected(true)}>Show Expected Answer</Button>
            ) : (
              <Button size="xs" variant="ghost" onClick={() => setShowExpected(false)}>Hide Answer</Button>
            )}
          </div>
        </div>
        {showExpected ? (
          item.expectedAnswer ? (
            item.category && item.category.toLowerCase().includes('coding') ? (
              <pre className="mt-2 overflow-auto rounded-md bg-white p-3 text-sm text-slate-700"><code>{item.expectedAnswer}</code></pre>
            ) : (
              <div className="mt-2 rounded-xl bg-white p-4 text-sm leading-6 text-slate-700 shadow-sm">{item.expectedAnswer}</div>
            )
          ) : (
            <div className="mt-2 text-sm text-slate-500">Expected answer is not available yet.</div>
          )
        ) : (
          <div className="mt-2 text-sm text-slate-400">Expected answer hidden. Click to reveal.</div>
        )}
        <div className="mt-3">
          <p className="text-xs font-semibold text-slate-500">Your answer</p>
          <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={4} className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" placeholder="Type your answer here and click 'Evaluate'" />
          <div className="mt-2 flex gap-2">
            <Button size="sm" onClick={submitAnswer} loading={submitting}>Evaluate</Button>
            <Button variant="outline" size="sm" onClick={() => { setAnswer(''); setAnalysis(null); }}>Clear</Button>
          </div>

          {analysis && (
            <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
              {analysis.error ? (
                <div className="text-rose-600">{analysis.error}</div>
              ) : (
                <>
                  {analysis.scores ? (
                    <>
                      <div className="font-semibold">Overall score: <span className="font-bold">{analysis.overallScore}/10</span></div>
                      <div className="mt-2">
                        <div className="font-semibold">Criterion scores</div>
                        <div className="mt-1 text-xs text-slate-600">
                          {Object.entries(analysis.scores).map(([k, v]) => (
                            <div key={k}><strong>{k.charAt(0).toUpperCase() + k.slice(1)}:</strong> {v}/10 — {analysis.justifications?.[k]}</div>
                          ))}
                        </div>
                      </div>
                      <div className="mt-2">
                        <div className="font-semibold">STAR rewrite</div>
                        <div className="mt-1 text-xs text-slate-600">{analysis.starRewrite}</div>
                      </div>
                      {Array.isArray(analysis.improvementChecklist) && (
                        <div className="mt-2">
                          <div className="font-semibold">Improvement checklist</div>
                          <ul className="list-disc list-inside text-xs text-slate-600 mt-1">
                            {analysis.improvementChecklist.map((t, i) => (<li key={i}>{t}</li>))}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(analysis.tips) && (
                        <div className="mt-2">
                          <div className="font-semibold">Interview tips</div>
                          <ul className="list-disc list-inside text-xs text-slate-600 mt-1">
                            {analysis.tips.map((t, i) => (<li key={i}>{t}</li>))}
                          </ul>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="font-semibold">Result: <span className="font-bold">{analysis.result}</span></div>
                      <div className="mt-2">Score: <span className="font-semibold">{analysis.score}/10</span></div>
                      <div className="mt-2">
                        <div className="font-semibold">Feedback</div>
                        <div className="mt-1 text-xs text-slate-600">
                          <div><strong>Correct:</strong> {analysis.feedback?.correct}</div>
                          <div><strong>Missing:</strong> {analysis.feedback?.missing}</div>
                          <div><strong>Incorrect:</strong> {analysis.feedback?.incorrect}</div>
                          <div><strong>Improvements:</strong> {analysis.feedback?.improvements}</div>
                        </div>
                      </div>
                      <div className="mt-2">
                        <div className="font-semibold">Better answer</div>
                        <div className="mt-1 text-xs text-slate-600">{analysis.betterAnswer}</div>
                      </div>
                      {Array.isArray(analysis.tips) && (
                        <div className="mt-2">
                          <div className="font-semibold">Interview tips</div>
                          <ul className="list-disc list-inside text-xs text-slate-600 mt-1">
                            {analysis.tips.map((t, i) => (<li key={i}>{t}</li>))}
                          </ul>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant={item.practiced ? 'success' : 'primary'} icon={item.practiced ? CheckCircle2 : Sparkles} onClick={markPracticed} loading={practiceSaving}>
          {item.practiced ? 'Practiced' : 'Mark as Practiced'}
        </Button>
        <Button variant={item.saved ? 'danger' : 'outline'} size="sm" icon={item.saved ? Trash2 : BookmarkPlus} onClick={() => onSave(item.id)}>
          {item.saved ? 'Remove from Saved' : 'Save Question'}
        </Button>
        <Button variant="ghost" size="sm" icon={Copy} onClick={() => onCopy(item.question)}>
          Copy
        </Button>
      </div>
    </Card>
  );
}
