import React, { useState, useEffect, useRef } from 'react';
import {
  pixelPageView,
  pixelViewContent,
  pixelInitiateCheckout,
  pixelCtaClick,
  pixelPricingView,
  pixelUpsell,
} from '@/lib/pixel';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Star, ShieldCheck, ChevronRight, Lock, X } from 'lucide-react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import marcosPhoto from "@assets/image_1783109480215.webp";
import camilaPhoto from "@assets/image_1783109612752.webp";
import fernandaPhoto from "@assets/image_1783109806287.webp";
import julianaPhoto from "@assets/image_1783110024932.webp";
import robertaPhoto from "@assets/image_1783110817181.webp";

// Import Generated Images
import heroMockup from "@assets/image_1783206142332.webp";
import bonus1 from "@assets/generated_images/bonus-1-v2.webp";
import bonus2 from "@assets/generated_images/bonus-2-v2.webp";
import bonus3 from "@assets/generated_images/bonus-3-v2.webp";
import bonus4 from "@assets/generated_images/bonus-4-v2.webp";

// Emojis mapping for falling/floating animations
const FLOATING_EMOJIS = ['✏️', '🖍️', '🎨', '🧩', '🎈', '✂️', '🧸', '🌈', '💡', '🌟'];

const CtaButton = ({
  children,
  className,
  onClick,
  variant = 'primary',
  icon = true
}: {
  children: React.ReactNode,
  className?: string,
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void,
  variant?: 'primary' | 'secondary' | 'outline',
  icon?: boolean
}) => {
  const baseClasses = "flex items-center justify-center font-display text-base sm:text-lg md:text-xl font-bold rounded-[2rem] transition-all px-6 sm:px-8 py-4 w-full";

  const variants = {
    primary: "bg-[#F77F00] text-white shadow-cta hover:bg-[#ff8a1a]",
    secondary: "bg-[#FFD166] text-[#333333] shadow-[0_6px_0_0_#d1a63c] active:shadow-[0_2px_0_0_#d1a63c] active:translate-y-1 hover:bg-[#ffe399]",
    outline: "bg-white border-2 border-[#118AB2] text-[#118AB2] hover:bg-[#EAF6FF]"
  };

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variants[variant]} ${className}`}
    >
      {children}
      {icon && <ChevronRight className="ml-2 w-5 h-5 sm:w-6 sm:h-6 shrink-0" />}
    </button>
  );
};

// Pre-computed stable animation seeds to avoid Math.random() in render
const EMOJI_SEEDS = FLOATING_EMOJIS.map((_, i) => ({
  startX: (i * 37 + 13) % 100,
  endX: (i * 53 + 27) % 100,
  duration: 15 + (i * 7) % 15,
  delay: (i * 3) % 5,
}));

// 60-minute countdown in seconds
const COUNTDOWN_SECONDS = 60 * 60;

// Deadline label — always current date in Brazilian Portuguese, computed once at module load
const MONTHS_PT = ['JANEIRO','FEVEREIRO','MARÇO','ABRIL','MAIO','JUNHO','JULHO','AGOSTO','SETEMBRO','OUTUBRO','NOVEMBRO','DEZEMBRO'];
const _today = new Date();
const DEADLINE_LABEL = `${_today.getDate()} DE ${MONTHS_PT[_today.getMonth()]}`;

function formatTime(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
}

export default function SalesPage() {
  const [showUpsell, setShowUpsell] = useState(false);
  const [timeLeft, setTimeLeft] = useState(COUNTDOWN_SECONDS);
  const [barOpacity, setBarOpacity] = useState(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pricingRef = useRef<HTMLElement | null>(null);

  // Countdown timer — 60 minutes, then freezes at 00:00:00
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, []);

  // Scroll-based opacity for the announcement bar
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const opacity = Math.max(0.6, 1 - scrollY / 300);
      setBarOpacity(opacity);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Set document title
  useEffect(() => {
    document.title = "Kit Infantil de Férias — 250 Atividades para as Férias";
  }, []);

  // PageView — dispara sempre ao montar (quiz pode estar na frente, mas a página já foi carregada)
  useEffect(() => {
    pixelPageView();
    // ViewContent — dispara apenas se o quiz já foi concluído ou pulado
    const quizDone = sessionStorage.getItem('fst_quiz_completed_v1') === 'true';
    const skipQuiz = new URLSearchParams(window.location.search).get('skip_quiz') === '1';
    if (quizDone || skipQuiz) {
      pixelViewContent({
        content_name: 'Kit Infantil de Férias',
        content_category: 'Atividades Infantis',
        content_ids: ['kit_infantil_ferias'],
        value: 27,
        currency: 'BRL',
      });
    }
  }, []);

  // PricingView — dispara uma única vez quando a seção de preço entra no viewport
  useEffect(() => {
    const el = document.getElementById('pricing');
    if (!el) return;
    pricingRef.current = el as HTMLElement;
    let fired = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !fired) {
          fired = true;
          pixelPricingView();
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activitiesList = [
    { emoji: '📖', name: 'Alfabeto ilustrado para colorir', cat: 'Alfabetização', color: 'bg-blue-100 text-blue-800 border-blue-200' },
    { emoji: '🦁', name: 'Animais para colorir', cat: 'Criatividade', color: 'bg-purple-100 text-purple-800 border-purple-200' },
    { emoji: '🌀', name: 'Labirintos divertidos', cat: 'Desenvolvimento cognitivo', color: 'bg-green-100 text-green-800 border-green-200' },
    { emoji: '🔢', name: 'Aprendendo números', cat: 'Números e matemática', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
    { emoji: '🎨', name: 'Atividades com massinha', cat: 'Coordenação motora', color: 'bg-pink-100 text-pink-800 border-pink-200' },
    { emoji: '🔵', name: 'Ligue os pontos', cat: 'Coordenação motora', color: 'bg-pink-100 text-pink-800 border-pink-200' },
    { emoji: '💛', name: 'Jogo das emoções', cat: 'Emoções', color: 'bg-orange-100 text-orange-800 border-orange-200' },
    { emoji: '✋', name: 'Coordenação motora', cat: 'Coordenação motora', color: 'bg-pink-100 text-pink-800 border-pink-200' },
    { emoji: '📅', name: 'Rotina divertida', cat: 'Atividades para férias', color: 'bg-teal-100 text-teal-800 border-teal-200' },
    { emoji: '🃏', name: 'Cartões de memorização', cat: 'Jogos educativos', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' }
  ];

  const testimonials = [
    { name: 'Juliana S.', initial: 'J', color: 'bg-[#FFD166] text-black', text: 'Meu filho de 5 anos amou! Finalmente consegui que ele desgrudasse do tablet nas férias.', photo: julianaPhoto },
    { name: 'Marcos T.', initial: 'M', color: 'bg-[#05b586] text-white', text: 'Material excelente e muito bem feito. As atividades de massinha foram o maior sucesso aqui em casa.', photo: marcosPhoto },
    { name: 'Fernanda L.', initial: 'F', color: 'bg-[#118AB2] text-white', text: 'Comprei meio desconfiada, mas me surpreendi. Muito conteúdo e as crianças ficam super entretidas.', photo: fernandaPhoto },
    { name: 'Camila R.', initial: 'C', color: 'bg-[#F77F00] text-white', text: 'O bônus do jogo das emoções valeu o preço do kit todo! Maravilhoso.', photo: camilaPhoto },
    { name: 'Roberta M.', initial: 'R', color: 'bg-[#E34A6F] text-white', text: 'Impressão fácil e rápida. Já recomendei pra todas as mães da escola.', photo: robertaPhoto }
  ];

  const scrollToOffer = (e: React.MouseEvent) => {
    e.preventDefault();
    pixelCtaClick('scroll_to_offer');
    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="font-sans text-[#333333] bg-white overflow-x-hidden">

      {/* 1. TOP ANNOUNCEMENT BAR — countdown */}
      <div
        className="fixed top-0 left-0 right-0 z-50 bg-[#E34A6F] text-white py-2 px-3 shadow-md flex flex-wrap items-center justify-center gap-2 font-bold text-xs sm:text-sm md:text-base transition-opacity duration-150"
        style={{ opacity: barOpacity }}
      >
        <span className="text-center leading-tight">🚨 OFERTA VÁLIDA ATÉ {DEADLINE_LABEL} 🚨</span>
        <time
          aria-label={`Tempo restante da oferta: ${formatTime(timeLeft)}`}
          aria-live="off"
          className="flex items-center gap-1 bg-white text-[#E34A6F] px-2.5 py-1 rounded-lg font-black text-xs sm:text-sm tabular-nums shadow-sm shrink-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
          {formatTime(timeLeft)}
        </time>
      </div>
      {/* Spacer to compensate for the fixed bar height */}
      <div className="h-9 sm:h-10" />

      {/* 2. HERO SECTION */}
      <section className="relative bg-[#EAF6FF] pt-10 pb-16 md:pt-20 md:pb-32 overflow-hidden px-4 md:px-6">
        {/* Floating Background Emojis — hidden on mobile for performance */}
        <div className="hidden sm:block absolute inset-0 overflow-hidden pointer-events-none">
          {FLOATING_EMOJIS.map((emoji, i) => {
            const seed = EMOJI_SEEDS[i];
            return (
              <motion.div
                key={i}
                className="absolute text-2xl sm:text-3xl md:text-5xl opacity-30 motion-reduce:hidden"
                initial={{ y: '110vh', x: `${seed.startX}vw`, rotate: 0 }}
                animate={{
                  y: '-20vh',
                  rotate: 360,
                  x: `${seed.endX}vw`
                }}
                transition={{
                  duration: seed.duration,
                  repeat: Infinity,
                  ease: "linear",
                  delay: seed.delay
                }}
              >
                {emoji}
              </motion.div>
            );
          })}
        </div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center relative z-10">
          <div className="text-center md:text-left space-y-4 sm:space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block bg-white text-[#118AB2] font-bold px-4 py-1.5 rounded-full text-xs sm:text-sm border border-[#118AB2]/20 shadow-sm"
            >
              ✨ EXCLUSIVO PARA AS FÉRIAS SEM TELA
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-[2.1rem] leading-tight sm:text-4xl md:text-6xl font-display font-black text-[#333333]"
            >
              <span className="text-[#F77F00]">250 ATIVIDADES</span> <br />
              PRONTAS PARA AS FÉRIAS INFANTIS
            </motion.h1>

            {/* Mobile Image — between heading and subtitle */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="block md:hidden relative w-full max-w-[280px] sm:max-w-sm mx-auto my-4"
            >
              <div className="absolute inset-0 bg-[#FFD166]/30 rounded-full blur-3xl scale-90" />
              <img
                src={heroMockup}
                alt="Kit de Atividades Infantis"
                fetchPriority="high"
                width={700}
                height={700}
                decoding="async"
                className="relative z-10 w-full aspect-square object-cover rounded-3xl shadow-xl border-4 border-white transform rotate-2"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="100%" height="100%" fill="%23FFD166"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="20">Kit de Atividades</text></svg>';
                }}
              />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-base sm:text-lg md:text-xl text-gray-700 font-medium max-w-lg mx-auto md:mx-0 leading-relaxed text-justify md:text-left"
            >
              Jogos, desafios, brincadeiras e atividades educativas para crianças de 3 a 10 anos. Tudo pronto para usar em casa e transformar as férias em momentos inesquecíveis.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="pt-2"
            >
              <CtaButton onClick={scrollToOffer} className="md:w-auto md:px-12 py-4 sm:py-5 text-base sm:text-xl">
                QUERO GARANTIR AGORA
              </CtaButton>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap justify-center md:justify-start gap-2 sm:gap-3"
            >
              <span className="bg-[#FFD166] text-amber-900 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold shadow-sm flex items-center gap-1.5 border border-amber-200">
                ⭐ 250 atividades
              </span>
              <span className="bg-[#ffb3c6] text-pink-900 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold shadow-sm flex items-center gap-1.5 border border-pink-300">
                🎈 Crianças de 3 a 10 anos
              </span>
              <span className="bg-[#c7f9cc] text-green-900 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold shadow-sm flex items-center gap-1.5 border border-green-300">
                ✅ Sem precisar imprimir tudo
              </span>
            </motion.div>
          </div>

          {/* Desktop Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="hidden md:block relative w-full aspect-square max-w-lg mx-auto"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-[#FFD166]/40 to-[#118AB2]/20 rounded-full blur-3xl scale-90" />
            <img
              src={heroMockup}
              alt="Kit de Atividades Infantis Completo"
              fetchPriority="high"
              width={700}
              height={700}
              decoding="async"
              className="relative z-10 w-full h-full object-cover rounded-3xl shadow-2xl border-8 border-white transform rotate-3 hover:rotate-1 transition-transform duration-500"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="100%" height="100%" fill="%23FFD166"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="30">Kit de Atividades</text></svg>';
              }}
            />
            <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl z-20 border-2 border-[#118AB2]/10 rotate-[-5deg]">
              <div className="flex -space-x-3">
                {[1,2,3,4].map((i) => (
                  <div key={i} className={`w-10 h-10 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold text-white ${['bg-[#F77F00]', 'bg-[#118AB2]', 'bg-[#05b586]', 'bg-[#FFD166]'][i-1]}`}>
                    {['J', 'M', 'F', '+'][i-1]}
                  </div>
                ))}
              </div>
              <p className="text-xs font-bold mt-2 text-center text-gray-600">+ de 500 mães</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. ACTIVITIES SECTION */}
      <section className="py-14 sm:py-20 px-4 md:px-6 bg-white relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-[#333333] mb-3 sm:mb-4">
              🖍️ 250 ATIVIDADES <br className="hidden sm:block"/>ORGANIZADAS EM CATEGORIAS
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto text-justify sm:text-center">Tudo que você precisa para manter as crianças entretidas, aprendendo e longe das telas.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 mb-8 sm:mb-10">
            {activitiesList.map((activity, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl p-3 sm:p-5 border border-gray-100 shadow-card hover:-translate-y-1 transition-transform"
              >
                <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">{activity.emoji}</div>
                <h3 className="font-bold text-gray-800 text-xs sm:text-sm leading-tight mb-2 sm:mb-3">{activity.name}</h3>
                <span className={`inline-block px-2 py-1 rounded-md text-[10px] sm:text-[11px] font-bold border ${activity.color}`}>
                  {activity.cat}
                </span>
              </motion.div>
            ))}
          </div>

          <p className="text-center text-2xl sm:text-3xl md:text-4xl font-display font-black text-[#333333]">E muito mais...</p>

        </div>
      </section>

      {/* 4. TESTIMONIALS SECTION */}
      <section className="py-14 sm:py-20 bg-[#FFD166]/10 px-4 md:px-6 border-y border-[#FFD166]/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-center text-[#333333] mb-8 sm:mb-12">
            🌟 VEJA QUEM JÁ GARANTIU O KIT 🎈
          </h2>

          <div className="overflow-hidden -mx-4 md:-mx-6 lg:-mx-8">
            <div className="flex gap-4 sm:gap-6 w-max animate-marquee">
              {[...testimonials, ...testimonials].map((t, i) => (
                <div
                  key={i}
                  aria-hidden={i >= testimonials.length}
                  className="w-[66vw] aspect-square sm:w-auto sm:aspect-auto sm:min-w-[260px] flex-shrink-0 bg-white rounded-2xl shadow-card border border-gray-100 relative overflow-hidden flex flex-col justify-between p-4 sm:p-4"
                >
                  {/* Emoji bubble — desktop only */}
                  <div className="hidden sm:block absolute top-0 right-6 -translate-y-1/2 text-4xl">💬</div>

                  {/* Stars */}
                  <div className="flex gap-0.5 sm:gap-1">
                    {[1,2,3,4,5].map(star => <Star key={star} className="w-4 h-4 fill-[#F77F00] text-[#F77F00]" />)}
                  </div>

                  {/* Quote */}
                  <p className="text-gray-700 text-xs sm:text-sm font-medium italic leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none flex-1 py-2 sm:py-0 sm:mb-6 sm:mt-4 text-justify">
                    "{t.text}"
                  </p>

                  {/* Avatar + name */}
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Avatar className="border-2 border-white shadow-sm w-8 h-8 sm:w-12 sm:h-12 shrink-0">
                      {t.photo && <AvatarImage src={t.photo} alt={t.name} loading="lazy" className="object-cover" />}
                      <AvatarFallback className={`${t.color} font-bold text-sm sm:text-lg`}>{t.initial}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-bold text-xs sm:text-sm text-gray-900">{t.name}</p>
                      <p className="text-[10px] sm:text-xs text-green-600 flex items-center font-semibold">
                        <CheckCircle2 className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-1" /> Compra Verificada
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. BONUSES SECTION */}
      <section className="py-14 sm:py-20 px-4 md:px-6 bg-white relative overflow-hidden">
        <div className="hidden sm:block absolute top-0 right-0 w-64 h-64 bg-[#05b586]/5 rounded-full blur-3xl" />
        <div className="hidden sm:block absolute bottom-0 left-0 w-80 h-80 bg-[#118AB2]/5 rounded-full blur-3xl" />

        <div className="max-w-5xl mx-auto relative z-10">
          <div className="text-center mb-10 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-display font-black text-[#333333] mb-4">
              🎀 4 BÔNUS POR 🧸 <span className="text-[#05b586] bg-[#05b586]/10 px-3 sm:px-4 py-1 rounded-xl">R$0,00</span>
            </h2>
            <p className="text-lg sm:text-xl text-gray-500 font-medium line-through decoration-red-500 mb-1">Valor total dos bônus: R$92</p>
            <p className="text-xl sm:text-2xl font-bold text-[#F77F00] mb-2">Hoje: GRÁTIS</p>
            <p className="text-gray-600 text-sm sm:text-base">Levando o Kit Completo agora mesmo.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {[
              {
                img: bonus1, alt: 'Jogo das Emoções em Família',
                num: '01', color: '#118AB2', border: '#118AB2',
                title: 'Jogo das Emoções em Família',
                desc: 'Ajuda a criança a reconhecer e desenvolver inteligência emocional brincando.',
                price: 'R$ 19,00', delay: 0,
              },
              {
                img: bonus2, alt: 'Cartões Desafio',
                num: '02', color: '#F77F00', border: '#F77F00',
                title: 'Cartões Desafio: Aprender Brincando',
                desc: 'Estimula memória, foco e aprendizado com desafios divertidos para as crianças.',
                price: 'R$ 17,00', delay: 0.1,
              },
              {
                img: bonus3, alt: 'Oficina de Massinha Criativa',
                num: '03', color: '#05b586', border: '#05b586',
                title: 'Oficina de Massinha Criativa',
                desc: 'Atividades práticas para desenvolver coordenação motora e criatividade.',
                price: 'R$ 27,00', delay: 0.2,
              },
              {
                img: bonus4, alt: 'Meu Diário das Férias Inesquecíveis',
                num: '04', color: '#E34A6F', border: '#E34A6F',
                title: 'Meu Diário das Férias Inesquecíveis',
                desc: 'Ajuda a criança a registrar emoções, experiências e momentos especiais das férias.',
                price: 'R$ 29,00', delay: 0.3,
              },
            ].map((b) => (
              <motion.div
                key={b.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: b.delay }}
                className="bg-white rounded-3xl overflow-hidden flex flex-col sm:flex-row shadow-md group"
                style={{ border: `2px solid ${b.border}22` }}
              >
                {/* Image — full width on mobile, fixed sidebar on desktop */}
                <div className="relative w-full aspect-[4/3] sm:w-[42%] sm:aspect-auto shrink-0 bg-gray-100">
                  <img
                    src={b.img}
                    alt={b.alt}
                    loading="lazy"
                    decoding="async"
                    width={640}
                    height={480}
                    className="w-full h-full object-contain sm:object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span
                    className="absolute top-2 left-2 text-white text-[10px] sm:text-xs font-black px-2 py-0.5 sm:px-3 sm:py-1 rounded-full shadow-sm"
                    style={{ backgroundColor: b.color }}
                  >
                    Bônus {b.num}
                  </span>
                </div>

                {/* Text */}
                <div className="flex flex-col justify-center px-4 sm:px-5 py-4 sm:py-6 flex-1 min-w-0">
                  <h3
                    className="font-display text-base sm:text-lg md:text-xl font-black leading-snug mb-1"
                    style={{ color: b.color }}
                  >
                    {b.title}
                    <span className="text-[#FFD166] ml-1">✦</span>
                  </h3>

                  <div className="flex items-center gap-2 my-2 sm:my-3">
                    <div className="flex-1 h-px bg-gray-200" />
                    <span className="text-[#118AB2] text-xs">💙</span>
                  </div>

                  <p className="text-gray-500 text-xs sm:text-sm leading-relaxed mb-3 sm:mb-4 text-justify">{b.desc}</p>

                  <div className="inline-flex items-center gap-1 bg-gray-100 text-gray-400 text-xs sm:text-sm font-bold px-3 sm:px-4 py-1.5 rounded-full w-fit line-through">
                    {b.price}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PRICING SECTION */}
      <section id="pricing" className="py-14 sm:py-20 bg-[#EAF6FF] px-4 md:px-6 scroll-mt-10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-black text-[#333333] mb-3 sm:mb-4">
              ESCOLHA SUA OFERTA
            </h2>
            <p className="text-base sm:text-xl text-gray-600">Selecione o plano ideal para você e seu filho.</p>
          </div>

          <div className="flex flex-col lg:flex-row justify-center items-center lg:items-stretch gap-6 lg:gap-6">

            {/* KIT ESSENCIAL */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md border-2 border-gray-200 flex flex-col shadow-lg lg:mt-8 lg:mb-8"
            >
              <h3 className="text-xl sm:text-2xl font-display font-bold text-gray-800 mb-2">Kit Essencial</h3>
              <p className="text-gray-500 text-sm mb-5 sm:mb-6">Apenas o material principal.</p>

              <div className="mb-6 sm:mb-8">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-gray-400 line-through text-base sm:text-lg font-medium">R$ 49</span>
                </div>
                <div className="flex items-baseline gap-1 text-[#333333]">
                  <span className="text-xl sm:text-2xl font-bold">R$</span>
                  <span className="text-4xl sm:text-5xl font-display font-black">10</span>
                </div>
                <p className="text-sm text-gray-500 font-medium mt-2">Pagamento único</p>
              </div>

              <div className="flex-1 space-y-3 sm:space-y-4 mb-6 sm:mb-8">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#05b586] shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-sm sm:text-base">250 atividades</span>
                </div>
                <div className="flex items-start gap-3 opacity-50">
                  <XCircle className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
                  <span className="text-gray-500 line-through text-sm sm:text-base">Bônus 01 — Jogo das Emoções</span>
                </div>
                <div className="flex items-start gap-3 opacity-50">
                  <XCircle className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
                  <span className="text-gray-500 line-through text-sm sm:text-base">Bônus 02 — Cartões Desafio</span>
                </div>
                <div className="flex items-start gap-3 opacity-50">
                  <XCircle className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
                  <span className="text-gray-500 line-through text-sm sm:text-base">Bônus 03 — Massinha Criativa</span>
                </div>
                <div className="flex items-start gap-3 opacity-50">
                  <XCircle className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
                  <span className="text-gray-500 line-through text-sm sm:text-base">Bônus 04 — Diário das Férias</span>
                </div>
              </div>

              <CtaButton
                variant="outline"
                onClick={() => {
                  pixelInitiateCheckout({
                    content_name: 'Kit Essencial',
                    content_ids: ['kit_essencial'],
                    value: 10,
                    currency: 'BRL',
                    num_items: 1,
                  });
                  pixelUpsell({ action: 'view', value_shown: 17 });
                  setShowUpsell(true);
                }}
              >
                QUERO O ESSENCIAL
              </CtaButton>
            </motion.div>

            {/* KIT COMPLETO */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl p-1 w-full max-w-md relative z-10 shadow-2xl"
              style={{ background: 'linear-gradient(135deg, #F77F00, #FFD166)' }}
            >
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-red-600 text-white font-black text-xs sm:text-sm px-5 sm:px-6 py-1.5 sm:py-2 rounded-full shadow-lg whitespace-nowrap animate-pulse border-2 border-white">
                MAIS VENDIDO 🔥
              </div>

              <div className="bg-white rounded-[1.4rem] p-6 sm:p-8 h-full flex flex-col relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#F77F00]/5 rounded-bl-full" />

                <h3 className="text-xl sm:text-2xl font-display font-bold text-[#F77F00] mb-2 relative z-10">Kit Completo</h3>
                <p className="text-gray-500 text-sm mb-5 sm:mb-6 relative z-10">A experiência transformadora completa.</p>

                <div className="mb-6 sm:mb-8 relative z-10">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-gray-400 line-through text-base sm:text-lg font-medium">R$ 141</span>
                  </div>
                  <div className="flex items-baseline gap-1 text-[#F77F00]">
                    <span className="text-xl sm:text-2xl font-bold">R$</span>
                    <span className="text-4xl sm:text-5xl font-display font-black">27,00</span>
                  </div>
                  <p className="text-xs sm:text-sm text-green-600 font-bold mt-2 bg-green-50 inline-block px-3 py-1 rounded-full">
                    Pagamento único • Acesso Imediato
                  </p>
                </div>

                <div className="flex-1 space-y-3 sm:space-y-4 mb-6 sm:mb-8 relative z-10">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#F77F00] shrink-0" />
                    <span className="text-gray-800 font-bold text-sm sm:text-base">250 atividades</span>
                  </div>
                  <div className="flex items-start gap-3 bg-[#F77F00]/5 p-2 rounded-xl -ml-2">
                    <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#F77F00] shrink-0" />
                    <span className="text-gray-800 font-bold text-sm sm:text-base">Todos os 4 bônus exclusivos (R$92)</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#F77F00] shrink-0" />
                    <span className="text-gray-700 text-sm sm:text-base">Entrega imediata</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#F77F00] shrink-0" />
                    <span className="text-gray-700 text-sm sm:text-base">Acesso vitalício</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#F77F00] shrink-0" />
                    <span className="text-gray-700 text-sm sm:text-base">Recebimento por e-mail</span>
                  </div>
                </div>

                <CtaButton
                  onClick={() => {
                    pixelInitiateCheckout({
                      content_name: 'Kit Completo',
                      content_ids: ['kit_completo'],
                      value: 27,
                      currency: 'BRL',
                      num_items: 1,
                    });
                    window.location.href = 'https://pay.kiwify.com.br/FIeXOm2';
                  }}
                  className="relative z-10 text-base sm:text-xl py-4 sm:py-5 animate-[pulse_2s_infinite]"
                >
                  QUERO O KIT COMPLETO
                </CtaButton>

                <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-500 font-medium">
                  <Lock className="w-4 h-4" /> Pagamento 100% Seguro
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 8. GUARANTEE SECTION */}
      <section className="py-14 sm:py-20 px-4 md:px-6 bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bg-green-50 rounded-full flex items-center justify-center mb-8 border-4 border-[#05b586]/20 relative">
            <ShieldCheck className="w-10 h-10 sm:w-12 sm:h-12 text-[#05b586]" />
            <div className="absolute -bottom-4 bg-[#05b586] text-white text-xs font-bold px-3 py-1 rounded-full uppercase shadow-md whitespace-nowrap">
              7 dias completos
            </div>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-[#333333] mb-4 sm:mb-6">
            RISCO ZERO PARA VOCÊ
          </h2>
          <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed text-justify sm:text-center">
            Nós confiamos tanto na qualidade do Kit Infantil de Férias que oferecemos uma garantia incondicional.
            Se você não gostar do material ou achar que não serviu para o seu filho, <span className="font-bold text-[#05b586]">devolvemos 100% do seu dinheiro</span> dentro de 7 dias. Sem perguntas, sem burocracia.
          </p>
        </div>
      </section>

      {/* 9. FAQ SECTION */}
      <section className="py-14 sm:py-20 bg-gray-50 px-4 md:px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-center text-[#333333] mb-8 sm:mb-12">
            💡 PERGUNTAS FREQUENTES
          </h2>

          <Accordion type="single" collapsible className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <AccordionItem value="item-1" className="px-4 sm:px-6 border-b border-gray-100">
              <AccordionTrigger className="text-sm sm:text-base md:text-lg text-gray-800 font-bold hover:text-[#118AB2] hover:no-underline py-4 sm:py-5">
                É produto físico?
              </AccordionTrigger>
              <AccordionContent className="text-gray-600 text-sm sm:text-base leading-relaxed pb-4 sm:pb-5 text-justify hyphens-auto">
                Não. O Kit Infantil de Férias é um produto 100% digital. Você receberá o acesso imediatamente após a confirmação do pagamento pelo seu e-mail.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="px-4 sm:px-6 border-b border-gray-100">
              <AccordionTrigger className="text-sm sm:text-base md:text-lg text-gray-800 font-bold hover:text-[#118AB2] hover:no-underline py-4 sm:py-5">
                O acesso é liberado na hora?
              </AccordionTrigger>
              <AccordionContent className="text-gray-600 text-sm sm:text-base leading-relaxed pb-4 sm:pb-5 text-justify hyphens-auto">
                Sim! Compras no PIX ou Cartão de Crédito liberam o acesso na mesma hora. Você não precisa esperar para começar a diversão.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="px-4 sm:px-6 border-b border-gray-100">
              <AccordionTrigger className="text-sm sm:text-base md:text-lg text-gray-800 font-bold hover:text-[#118AB2] hover:no-underline py-4 sm:py-5">
                Preciso imprimir tudo?
              </AccordionTrigger>
              <AccordionContent className="text-gray-600 text-sm sm:text-base leading-relaxed pb-4 sm:pb-5 text-justify hyphens-auto">
                Parte das atividades são focadas em impressão (como colorir e ligue os pontos), mas também incluímos diversas brincadeiras, desafios e jogos que não exigem impressão.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="px-4 sm:px-6 border-b border-gray-100">
              <AccordionTrigger className="text-sm sm:text-base md:text-lg text-gray-800 font-bold hover:text-[#118AB2] hover:no-underline py-4 sm:py-5">
                Para qual faixa etária é indicado?
              </AccordionTrigger>
              <AccordionContent className="text-gray-600 text-sm sm:text-base leading-relaxed pb-4 sm:pb-5 text-justify hyphens-auto">
                O material foi cuidadosamente desenvolvido para crianças entre 3 e 10 anos, com atividades separadas por nível de dificuldade.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5" className="px-4 sm:px-6 border-b border-gray-100">
              <AccordionTrigger className="text-sm sm:text-base md:text-lg text-gray-800 font-bold hover:text-[#118AB2] hover:no-underline py-4 sm:py-5">
                Posso acessar pelo celular?
              </AccordionTrigger>
              <AccordionContent className="text-gray-600 text-sm sm:text-base leading-relaxed pb-4 sm:pb-5 text-justify hyphens-auto">
                Com certeza! O material é totalmente acessível por celular, tablet ou computador. Você pode consultar as ideias de brincadeiras de onde estiver.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6" className="px-4 sm:px-6 border-transparent">
              <AccordionTrigger className="text-sm sm:text-base md:text-lg text-gray-800 font-bold hover:text-[#118AB2] hover:no-underline py-4 sm:py-5">
                O acesso é vitalício?
              </AccordionTrigger>
              <AccordionContent className="text-gray-600 text-sm sm:text-base leading-relaxed pb-4 sm:pb-5 text-justify hyphens-auto">
                Ao adquirir o Kit Completo, seu acesso é vitalício. Você poderá usar nestas férias e em todas as próximas!
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* 10. FINAL CTA SECTION */}
      <section className="py-16 sm:py-24 px-4 md:px-6 relative overflow-hidden text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-[#118AB2] to-[#048f6a] z-0" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSIvPjwvc3ZnPg==')] z-0 opacity-50" />

        <div className="max-w-4xl mx-auto relative z-10">
          <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-black text-white mb-6 sm:mb-10 leading-tight drop-shadow-lg">
            TRANSFORME AS FÉRIAS DO SEU FILHO EM MOMENTOS INESQUECÍVEIS.
          </h2>
          <div className="max-w-sm sm:max-w-md mx-auto">
            <CtaButton
              onClick={scrollToOffer}
              className="py-4 sm:py-5 text-base sm:text-xl md:text-2xl shadow-xl hover:-translate-y-1 transition-transform"
            >
              QUERO GARANTIR AGORA
            </CtaButton>
          </div>
          <p className="text-white/80 mt-4 sm:mt-6 text-xs sm:text-sm font-medium">Oferta por tempo limitado. Risco Zero.</p>
        </div>
      </section>

      {/* 11. FOOTER */}
      <footer className="py-6 sm:py-8 bg-gray-900 text-center px-4">
        <div className="max-w-4xl mx-auto">
          <p className="text-gray-400 text-xs leading-relaxed max-w-xl mx-auto text-justify">
            Este site não possui vínculo com Facebook, Instagram ou Meta. Todos os direitos reservados.
            Os resultados podem variar de acordo com cada criança e dedicação na aplicação das atividades.
          </p>
        </div>
      </footer>

      {/* UPSELL POPUP / MODAL */}
      <Dialog open={showUpsell} onOpenChange={setShowUpsell}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md p-0 overflow-hidden border-0 rounded-[1.5rem] sm:rounded-[2rem]">
          <DialogClose
            onClick={() => setShowUpsell(false)}
            className="absolute right-3 top-3 z-30 w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X className="w-4 h-4" />
            <span className="sr-only">Fechar</span>
          </DialogClose>
          <div className="bg-[#E34A6F] text-white p-5 sm:p-6 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-white/10 blur-xl scale-150 rotate-12" />
            <h2 className="text-2xl sm:text-3xl font-display font-black relative z-10">ESPERE! ✋</h2>
          </div>

          <div className="p-5 sm:p-8 text-center space-y-5 sm:space-y-7">
            <p className="text-lg sm:text-xl text-gray-800 font-medium leading-relaxed text-justify">
              Por apenas{' '}
              <span className="inline-block bg-[#05b586] text-white font-black text-base sm:text-lg px-3 py-0.5 rounded-full align-middle">
                R$7 a mais
              </span>{' '}
              você desbloqueia o{' '}
              <span className="text-[#F77F00] font-black">KIT COMPLETO</span>{' '}
              com 250 atividades por apenas R$17,00 e{' '}
              <span className="underline underline-offset-2 font-semibold">todos os bônus exclusivos.</span>
            </p>

            <div className="flex flex-col gap-3 sm:gap-4 pt-1">
              <button
                onClick={() => {
                  pixelUpsell({ action: 'accept', value_shown: 17 });
                  pixelInitiateCheckout({
                    content_name: 'Kit Completo (Upsell)',
                    content_ids: ['kit_completo_upsell'],
                    value: 17,
                    currency: 'BRL',
                    num_items: 1,
                  });
                  setShowUpsell(false);
                  window.location.href = 'https://pay.kiwify.com.br/HCl2POX';
                }}
                className="w-full bg-[#05b586] hover:bg-[#049a72] active:scale-95 transition-all text-white font-black text-base sm:text-lg uppercase tracking-wide py-4 sm:py-5 rounded-2xl shadow-lg shadow-[#05b586]/30"
              >
                SIM, QUERO DESBLOQUEAR TUDO
              </button>

              <button
                onClick={() => {
                  pixelUpsell({ action: 'decline' });
                  pixelInitiateCheckout({
                    content_name: 'Kit Essencial (Básico)',
                    content_ids: ['kit_essencial_basico'],
                    value: 10,
                    currency: 'BRL',
                    num_items: 1,
                  });
                  setShowUpsell(false);
                  window.location.href = 'https://pay.kiwify.com.br/xNbiNo5';
                }}
                className="text-gray-400 hover:text-gray-600 text-sm font-medium transition-colors"
              >
                Não, quero apenas o básico
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
