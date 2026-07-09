import React, { useState, useEffect, useRef } from 'react';
import './QuizGate.css';
import {
  pixelPageView,
  pixelLead,
  pixelViewContent,
  pixelQuizStart,
  pixelQuizStep,
  pixelQuizInterstitial,
  pixelQuizResult,
  pixelQuizOfferReveal,
} from '../../lib/pixel';

type Step =
  | 'intro'
  | 'q0' | 'q1' | 'q2'
  | 'interstitial'
  | 'q3' | 'q4' | 'q5' | 'q6'
  | 'processing'
  | 'result';

type Answers = Record<string, string>;
type ProfileKey = 'p1' | 'p2' | 'p3' | 'p4';

const SS_ANSWERS   = 'fst_quiz_answers_v1';
const SS_STEP      = 'fst_quiz_step_v1';
const SS_COMPLETED = 'fst_quiz_completed_v1';

const QUESTIONS: {
  step: Step;
  key: string;
  stepNum: number;
  question: string;
  subtitle?: string;
  options: { label: string; value: string }[];
}[] = [
  {
    step: 'q0', key: 'child_age', stepNum: 1,
    question: 'Qual é a idade da criança para quem você está buscando atividades?',
    subtitle: 'O Kit Infantil de Férias é indicado para crianças de 3 a 10 anos.',
    options: [
      { label: '🐣 De 3 a 4 anos',                      value: '3-4' },
      { label: '🌟 De 5 a 7 anos',                      value: '5-7' },
      { label: '🚀 De 8 a 10 anos',                     value: '8-10' },
      { label: '👨‍👩‍👧‍👦 Tenho crianças de idades diferentes', value: 'mixed' },
    ],
  },
  {
    step: 'q1', key: 'main_challenge', stepNum: 2,
    question: 'Qual é o maior desafio nas suas férias de julho?',
    options: [
      { label: '📱 A criança passa muito tempo no celular ou tablet', value: 'celular' },
      { label: '😴 Ela fica entediada e não sabe o que fazer',        value: 'entediada' },
      { label: '📅 Tenho dificuldade para organizar uma rotina',      value: 'rotina' },
      { label: '📚 Quero que ela continue aprendendo nas férias',     value: 'aprendizado' },
      { label: '❤️ Quero criar mais momentos em família',             value: 'familia' },
    ],
  },
  {
    step: 'q2', key: 'screen_time', stepNum: 3,
    question: 'Em média, quantas horas por dia a criança passa em frente às telas?',
    subtitle: 'Celular, tablet, TV — tudo conta. Não existe resposta certa ou errada.',
    options: [
      { label: '🙂 Menos de 1 hora',      value: '<1h' },
      { label: '😐 Entre 1 e 2 horas',    value: '1-2h' },
      { label: '😟 Entre 3 e 4 horas',    value: '3-4h' },
      { label: '😰 Mais de 4 horas',      value: '4h+' },
      { label: '🤷 Difícil calcular',     value: 'nao-sei' },
    ],
  },
  {
    step: 'q3', key: 'activity_preference', stepNum: 4,
    question: 'Que tipo de atividade costuma prender mais a atenção da sua criança?',
    options: [
      { label: '🎨 Colorir, desenhar e criar',             value: 'colorir' },
      { label: '🎲 Jogos, desafios e passatempos',         value: 'jogos' },
      { label: '✂️ Recortar, montar e massinha criativa',  value: 'recortar' },
      { label: '📖 Ler, escrever e aprender coisas novas', value: 'ler' },
      { label: '🌈 Ela gosta de um pouco de tudo',         value: 'tudo' },
      { label: '🤔 Ainda não descobri',                    value: 'nao-sei' },
    ],
  },
  {
    step: 'q4', key: 'parent_availability', stepNum: 5,
    question: 'Como você prefere que as atividades funcionem no dia a dia das férias?',
    options: [
      { label: '🙋 A criança faz quase sozinha',                    value: 'sozinha' },
      { label: '⏱️ Acompanho por 10 a 15 minutos e ela segue',     value: '10-15min' },
      { label: '🤝 Reservo um momento para fazermos juntos',        value: 'juntos' },
      { label: '🔀 Preciso de opções para diferentes momentos',     value: 'diferentes' },
    ],
  },
  {
    step: 'q5', key: 'desired_result', stepNum: 6,
    question: 'O que tornaria estas férias de julho um sucesso para você?',
    options: [
      { label: '📵 Criança longe das telas sem brigas',       value: 'menos-tela' },
      { label: '🎨 Mais criatividade e imaginação',           value: 'criatividade' },
      { label: '🧠 Aprender enquanto se diverte',             value: 'aprendizado' },
      { label: '☀️ Rotina leve e organizada nas férias',     value: 'rotina' },
      { label: '👨‍👩‍👧 Memórias e momentos em família',           value: 'familia' },
    ],
  },
  {
    step: 'q6', key: 'readiness', stepNum: 7,
    question: 'Se tivesse 250 atividades prontas agora, quando usaria com seu filho?',
    subtitle: 'Sem precisar pesquisar, imprimir ou inventar — tudo organizado e pronto.',
    options: [
      { label: '⚡ Começaria ainda hoje ou essa semana',        value: 'esta-semana' },
      { label: '📦 Nos próximos dias, desde que seja prático', value: 'proximos-dias' },
      { label: '👀 Primeiro quero entender melhor o kit',      value: 'conhecer-mais' },
    ],
  },
];

const PROFILES: Record<ProfileKey, {
  icon: string;
  title: string;
  slug: string;
  description: string;
  recommendations: string[];
}> = {
  p1: {
    icon: '📵',
    slug: 'menos-telas-mais-diversao',
    title: 'Menos Telas, Mais Diversão',
    description:
      'Pelas suas respostas, o principal objetivo da sua família é diminuir o tempo ocioso no celular sem transformar isso em uma discussão diária. Atividades rápidas, variadas e fáceis de começar tendem a funcionar melhor para essa rotina.',
    recommendations: [
      'Atividades de colorir prontas para usar',
      'Passatempos e caça-palavras',
      'Desafios rápidos em família',
    ],
  },
  p2: {
    icon: '🎓',
    slug: 'aprender-brincando',
    title: 'Aprender Brincando',
    description:
      'Pelas suas respostas, você procura uma maneira de manter a criança aprendendo durante as férias sem transformar o momento em uma aula cansativa.',
    recommendations: [
      'Jogos educativos para a faixa etária',
      'Atividades de escrita e leitura criativa',
      'Desafios de lógica e raciocínio',
    ],
  },
  p3: {
    icon: '🎨',
    slug: 'criatividade-em-movimento',
    title: 'Criatividade em Movimento',
    description:
      'Pelas suas respostas, a criança tende a se envolver mais quando pode criar, colorir, montar e explorar ideias de maneira prática.',
    recommendations: [
      'Oficina de Massinha Criativa',
      'Desenhos e colorimentos temáticos',
      'Projetos manuais para fazer em casa',
    ],
  },
  p4: {
    icon: '👨‍👩‍👧',
    slug: 'rotina-leve-em-familia',
    title: 'Rotina Leve em Família',
    description:
      'Pelas suas respostas, você procura atividades que ajudem a organizar os dias de férias e também criem momentos agradáveis entre adultos e crianças.',
    recommendations: [
      'Calendário de férias em família',
      'Atividades para fazer juntos',
      'Jogos de mesa e desafios em grupo',
    ],
  },
};

const PROCESSING_MSGS = [
  'Analisando a idade da criança…',
  'Identificando os principais interesses…',
  'Adaptando à rotina da família…',
  'Preparando seu resultado…',
];


function computeProfile(a: Answers): ProfileKey {
  const s: Record<ProfileKey, number> = { p1: 0, p2: 0, p3: 0, p4: 0 };
  const { main_challenge: mc, screen_time: st, activity_preference: ap, desired_result: dr } = a;

  if (mc === 'celular')     s.p1 += 2;
  if (mc === 'aprendizado') s.p2 += 2;
  if (mc === 'entediada')   s.p3 += 1;
  if (mc === 'rotina')      s.p4 += 2;
  if (mc === 'familia')     s.p4 += 2;

  if (st === '3-4h') s.p1 += 1;
  if (st === '4h+')  s.p1 += 2;

  if (ap === 'colorir')  s.p3 += 2;
  if (ap === 'recortar') s.p3 += 2;
  if (ap === 'jogos')    s.p2 += 1;
  if (ap === 'ler')      s.p2 += 2;

  if (dr === 'menos-tela')  s.p1 += 2;
  if (dr === 'criatividade') s.p3 += 2;
  if (dr === 'aprendizado') s.p2 += 2;
  if (dr === 'rotina')      s.p4 += 2;
  if (dr === 'familia')     s.p4 += 2;

  const max = Math.max(s.p1, s.p2, s.p3, s.p4);
  const ties = (['p1', 'p2', 'p3', 'p4'] as ProfileKey[]).filter(k => s[k] === max);
  if (ties.length === 1) return ties[0];

  const byDr: Record<string, ProfileKey> = {
    'menos-tela': 'p1', 'criatividade': 'p3', 'aprendizado': 'p2', 'rotina': 'p4', 'familia': 'p4',
  };
  if (dr && byDr[dr] && ties.includes(byDr[dr])) return byDr[dr];

  const byMc: Record<string, ProfileKey> = {
    celular: 'p1', entediada: 'p3', rotina: 'p4', aprendizado: 'p2', familia: 'p4',
  };
  if (mc && byMc[mc] && ties.includes(byMc[mc])) return byMc[mc];

  const byAp: Record<string, ProfileKey> = {
    colorir: 'p3', jogos: 'p2', recortar: 'p3', ler: 'p2', tudo: 'p1', 'nao-sei': 'p1',
  };
  if (ap && byAp[ap] && ties.includes(byAp[ap])) return byAp[ap];

  return ties[0];
}

const NEXT_STEP: Partial<Record<Step, Step>> = {
  q0: 'q1', q1: 'q2', q2: 'interstitial',
  q3: 'q4', q4: 'q5', q5: 'q6', q6: 'processing',
};

const PREV_STEP: Partial<Record<Step, Step>> = {
  q0: 'intro', q1: 'q0', q2: 'q1',
  interstitial: 'q2',
  q3: 'interstitial', q4: 'q3', q5: 'q4', q6: 'q5',
};

export default function QuizGate() {
  const [visible,     setVisible]     = useState(false);
  const [closing,     setClosing]     = useState(false);
  const [step,        setStep]        = useState<Step>('intro');
  const [answers,     setAnswers]     = useState<Answers>({});
  const [selected,    setSelected]    = useState<string | null>(null);
  const [locked,      setLocked]      = useState(false);
  const [profile,     setProfile]     = useState<ProfileKey | null>(null);
  const [procIdx,     setProcIdx]     = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('skip_quiz') === '1') return;

    const done      = sessionStorage.getItem(SS_COMPLETED) === 'true';
    const forceQuiz = params.get('force_quiz') === '1';
    if (done && !forceQuiz) return;

    try {
      const sa = sessionStorage.getItem(SS_ANSWERS);
      if (sa) setAnswers(JSON.parse(sa));
    } catch (_) {}

    const ss = sessionStorage.getItem(SS_STEP) as Step | null;
    const safeSteps: Step[] = ['intro','q0','q1','q2','interstitial','q3','q4','q5','q6'];
    if (ss && safeSteps.includes(ss)) setStep(ss);

    setVisible(true);
    // PageView já disparado por SalesPage no mount — não duplicar aqui
  }, []);

  useEffect(() => {
    document.body.style.overflow = visible ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [visible]);

  useEffect(() => {
    if (visible) sessionStorage.setItem(SS_ANSWERS, JSON.stringify(answers));
  }, [answers, visible]);

  useEffect(() => {
    if (visible) sessionStorage.setItem(SS_STEP, step);
  }, [step, visible]);

  useEffect(() => {
    if (visible && cardRef.current) {
      const el = cardRef.current.querySelector<HTMLElement>('[tabindex="-1"], button');
      el?.focus();
    }
  }, [step, visible]);

  useEffect(() => {
    if (step !== 'processing') return;
    let idx = 0;
    setProcIdx(0);
    const id = setInterval(() => {
      idx++;
      if (idx < PROCESSING_MSGS.length) {
        setProcIdx(idx);
      } else {
        clearInterval(id);
        const p = computeProfile(answers);
        setProfile(p);
        // Lead = quiz concluído → sinal de qualificação para a Meta
        pixelLead({
          content_name: 'Kit Infantil de Férias',
          content_category: 'Atividades Infantis',
          quiz_profile: PROFILES[p].slug,
        });
        setTimeout(() => {
          setStep('result');
          pixelQuizResult({ quiz_profile: PROFILES[p].slug });
        }, 400);
      }
    }, 650);
    return () => clearInterval(id);
  }, [step]);

  const goTo = (next: Step) => {
    setSelected(null);
    setLocked(false);
    setStep(next);
  };

  const handleStart = () => { pixelQuizStart(); goTo('q0'); };

  const handleAnswer = (qStep: Step, key: string, value: string) => {
    if (locked) return;
    setLocked(true);
    setSelected(value);
    setTimeout(() => {
      const newA = { ...answers, [key]: value };
      setAnswers(newA);
      pixelQuizStep({ step: key, answer: value });
      const next = NEXT_STEP[qStep];
      if (next) goTo(next);
    }, 400);
  };

  const handleBack = () => {
    const prev = PREV_STEP[step];
    if (prev) goTo(prev);
  };

  const handleClose = () => {
    sessionStorage.setItem(SS_COMPLETED, 'true');
    const profileSlug = profile ? PROFILES[profile].slug : '';
    pixelQuizOfferReveal({ quiz_profile: profileSlug });
    // Produto agora visível → ViewContent após quiz
    pixelViewContent({
      content_name: 'Kit Infantil de Férias',
      content_category: 'Atividades Infantis',
      content_ids: ['kit_infantil_ferias'],
      value: 27,
      currency: 'BRL',
    });
    setClosing(true);
    setTimeout(() => {
      setVisible(false);
      setClosing(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 420);
  };

  const handleRedo = () => {
    sessionStorage.removeItem(SS_ANSWERS);
    sessionStorage.removeItem(SS_STEP);
    sessionStorage.removeItem(SS_COMPLETED);
    setAnswers({});
    setProfile(null);
    goTo('intro');
  };

  const progress = (): number => {
    const map: Partial<Record<Step, number>> = {
      intro: 0, q0: 1, q1: 2, q2: 3,
      interstitial: 3.5, q3: 4, q4: 5, q5: 6, q6: 7,
      processing: 7, result: 7,
    };
    return ((map[step] ?? 0) / 7) * 100;
  };

  if (!visible) return null;

  const currentQ = QUESTIONS.find(q => q.step === step) ?? null;

  return (
    <div
      className={`fst-quiz-overlay${closing ? ' fst-quiz-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Quiz: Qual é o melhor plano de férias sem tela para o seu filho?"
    >
      <div className="fst-quiz-backdrop" aria-hidden="true" />

      <div className="fst-quiz-container">
        <div className="fst-quiz-card" ref={cardRef}>

          {step !== 'intro' && (
            <div className="fst-quiz-progress-wrap" aria-hidden="true">
              <div className="fst-quiz-progress-bar" style={{ width: `${progress()}%` }} />
            </div>
          )}

          {/* ── INTRO ── */}
          {step === 'intro' && (
            <div className="fst-quiz-screen fst-quiz-intro">
              <div className="fst-quiz-promo-banner">🎯 PROMOÇÃO DE FÉRIAS • CONDIÇÃO ESPECIAL</div>
              <div className="fst-quiz-tag">TESTE RÁPIDO PARA PAIS E RESPONSÁVEIS</div>
              <h1 className="fst-quiz-headline" tabIndex={-1}>
                Qual kit de férias combina mais com o seu filho?
              </h1>
              <p className="fst-quiz-subheadline">
                Responda 7 perguntas rápidas e descubra quais das 250 atividades do Kit Infantil de Férias são ideais para a idade e a rotina da sua família.
              </p>
              <div className="fst-quiz-indicators">
                <span>⏱️ Menos de 2 minutos</span>
                <span>🔒 Sem dados pessoais</span>
                <span>⚡ Resultado imediato</span>
              </div>
              <p className="fst-quiz-complement">
                Indicado para crianças de <strong>3 a 10 anos</strong> — com atividades separadas por faixa etária e nível.
              </p>
              <button className="fst-quiz-cta fst-quiz-cta-intro" onClick={handleStart}>
                DESCOBRIR MEU KIT IDEAL 🎯
              </button>
              <p className="fst-quiz-subtext">São apenas 7 perguntas rápidas.</p>
            </div>
          )}

          {/* ── QUESTION ── */}
          {currentQ && (
            <div className="fst-quiz-screen fst-quiz-question">
              <div className="fst-quiz-step-label" aria-live="polite">
                Etapa {currentQ.stepNum} de 7
              </div>
              <h2 className="fst-quiz-q-title" tabIndex={-1}>{currentQ.question}</h2>
              {currentQ.subtitle && (
                <p className="fst-quiz-q-subtitle">{currentQ.subtitle}</p>
              )}
              <div
                className="fst-quiz-options"
                role="radiogroup"
                aria-label={currentQ.question}
                style={{ pointerEvents: locked ? 'none' : 'auto' }}
              >
                {currentQ.options.map(opt => {
                  const isSelected = selected !== null
                    ? selected === opt.value
                    : answers[currentQ.key] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      className={`fst-quiz-option${isSelected ? ' fst-quiz-option-selected' : ''}`}
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleAnswer(step, currentQ.key, opt.value)}
                    >
                      <span className="fst-quiz-option-check" aria-hidden="true">
                        {isSelected ? '✓' : ''}
                      </span>
                      <span className="fst-quiz-option-label">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
              {step !== 'q0' && (
                <button className="fst-quiz-back-btn" onClick={handleBack}>
                  ← Voltar
                </button>
              )}
            </div>
          )}

          {/* ── INTERSTITIAL ── */}
          {step === 'interstitial' && (
            <div className="fst-quiz-screen fst-quiz-interstitial">
              <div className="fst-quiz-interstitial-icon" aria-hidden="true">🎯</div>
              <h2 className="fst-quiz-interstitial-title" tabIndex={-1}>
                Seu resultado já está 50% concluído
              </h2>
              <p className="fst-quiz-interstitial-text">
                Trocar o celular por qualquer atividade nem sempre funciona. Para despertar o interesse, é importante considerar a idade, os interesses da criança e o tempo disponível na rotina.
              </p>
              <p className="fst-quiz-interstitial-complement">
                Agora vamos descobrir o que mais chama a atenção dela.
              </p>
              <button
                className="fst-quiz-cta"
                onClick={() => { pixelQuizInterstitial(); goTo('q3'); }}
              >
                CONTINUAR MEU RESULTADO
              </button>
              <button className="fst-quiz-back-btn" onClick={handleBack}>← Voltar</button>
            </div>
          )}

          {/* ── PROCESSING ── */}
          {step === 'processing' && (
            <div className="fst-quiz-screen fst-quiz-processing">
              <span className="fst-quiz-processing-icon" aria-hidden="true">⚙️</span>
              <h2 className="fst-quiz-processing-title">Calculando seu resultado…</h2>
              <p className="fst-quiz-processing-msg" aria-live="polite">
                {PROCESSING_MSGS[procIdx]}
              </p>
              <div className="fst-quiz-loading-bar" aria-hidden="true">
                <div className="fst-quiz-loading-fill" />
              </div>
            </div>
          )}

          {/* ── RESULT ── */}
          {step === 'result' && profile && (
            <div className="fst-quiz-screen fst-quiz-result">
              <div className="fst-quiz-result-label">Resultado do teste</div>
              <div className="fst-quiz-result-icon" aria-hidden="true">{PROFILES[profile].icon}</div>
              <h2 className="fst-quiz-result-title" tabIndex={-1}>{PROFILES[profile].title}</h2>
              <p className="fst-quiz-result-desc">{PROFILES[profile].description}</p>

              <div className="fst-quiz-result-details">
                {answers.child_age && (
                  <div className="fst-quiz-detail-item">
                    <span className="fst-quiz-detail-label">Faixa etária: </span>
                    <span className="fst-quiz-detail-value">
                      {QUESTIONS[0].options.find(o => o.value === answers.child_age)?.label}
                    </span>
                  </div>
                )}
                {answers.desired_result && (
                  <div className="fst-quiz-detail-item">
                    <span className="fst-quiz-detail-label">Principal objetivo: </span>
                    <span className="fst-quiz-detail-value">
                      {QUESTIONS.find(q => q.key === 'desired_result')
                        ?.options.find(o => o.value === answers.desired_result)?.label}
                    </span>
                  </div>
                )}
              </div>

              <div className="fst-quiz-recs">
                <p className="fst-quiz-recs-title">Atividades recomendadas para você:</p>
                <ul>
                  {PROFILES[profile].recommendations.map(r => (
                    <li key={r}>✅ {r}</li>
                  ))}
                </ul>
              </div>

              <div className="fst-quiz-bridge">
                <p>
                  Com base no seu resultado, o formato mais indicado para a sua família é ter atividades variadas e prontas para usar, sem precisar pesquisar uma ideia diferente todos os dias.
                </p>
                <p>O Kit Infantil de Férias reúne 250 atividades educativas e divertidas para diferentes momentos das férias.</p>
              </div>

              <button className="fst-quiz-cta fst-quiz-cta-result" onClick={handleClose}>
                VER MEU KIT INFANTIL DE FÉRIAS
              </button>
              <p className="fst-quiz-reveal-hint">A página completa do produto será exibida agora.</p>
              <button className="fst-quiz-redo-btn" onClick={handleRedo}>Refazer o teste</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
