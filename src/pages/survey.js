'use client';
import { useForm, FormProvider } from 'react-hook-form';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { setCookie } from 'cookies-next';
import StepRenderer from '../components/form/stepRenderer';
import fbEvent from '../services/fbEvents';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { info } from '../../info';
import { CTAButton, Hero, Icon } from './index';
import { content } from '../../content';

/* ─────────────────────────────────────────
   FADE-IN HOOK
───────────────────────────────────────── */
function useFadeIn() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setVisible(true); obs.unobserve(el); }
      },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

function FadeIn({ children, className = '', delay = 0 }) {
  const { ref, visible } = useFadeIn();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'} ${className}`}
    >
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────
   SHARED COMPONENTS
───────────────────────────────────────── */
const CheckIcon = ({ className = 'w-3.5 h-3.5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const SectionLabel = ({ children }) => (
  <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#1a6fff] mb-3">{children}</p>
);

/* ─────────────────────────────────────────
   INTRO
───────────────────────────────────────── */
const Intro = ({ onButtonClick }) => (
  <motion.div
    key="intro"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.5 }}
    className="relative h-[100dvh] flex flex-col md:justify-center overflow-hidden"
  >
    <section
      className="h-[100dvh] pt-56 pb-8 px-6 relative overflow-hidden z-0"
      style={{ backgroundColor: '#0d1629' }}
    >
      <div
        className="absolute inset-0 opacity-[0.07] z-10"
        style={{
          backgroundImage:
            'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0d1629] via-[#0d1629]/80 to-transparent pointer-events-none z-10" />
      <div className="absolute inset-0 bg-[url('/hero.jpg')] bg-cover bg-bottom pointer-events-none -z-10" />

      <div className="container flex flex-col mx-auto relative h-full z-10">
        <div className="max-w-5xl flex flex-col flex-grow">
          {/* Badge */}
          <div className="mb-6">
          <span className="inline-flex items-center gap-4 -ft-3 font-bold tracking-widest uppercase bg-white/10 text-neutral-300 border border-white/10 px-6 py-2 rounded-full">
            <span className="w-2 h-2 rounded-full bg-[#264596] animate-pulse" />
            {content.hero.badge}
          </span>
          </div>

          {/* Headline */}
          <h1 className="ft-8 font-black text-white leading-[1.05] tracking-tight mb-6">
            {content.hero.description}
          </h1>

          <p className="ft-1 text-neutral-200 mb-4 leading-relaxed max-w-2xl flex-grow">
            {content.hero.ctaLabel}
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <a
              className={`cursor-pointer inline-flex items-center gap-2 bg-brand-5 hover:bg-[#1a3478] text-white font-semibold px-7 py-4 rounded-xl transition-all duration-200 shadow-lg shadow-[#264596]/30 hover:shadow-[#264596]/50 ft-1`}
              onClick={() => onButtonClick(false)}
            >
              Comienza aquí
              <Icon name="arrow" className="w-4 h-4"/>
            </a>
          </div>
        </div>
      </div>
    </section>
  </motion.div>
);

/* ─────────────────────────────────────────
   FORM STEPS
───────────────────────────────────────── */

const stepsB2B = () => ([
  {
    type: 'radio',
    name: 'vehicle_type',
    eyebrow: 'Tu flota',
    title: '¿Qué tipo de vehículos tiene tu flota?',
    inputOptions: { required: 'Selecciona una opción' },
    options: [
      {
        value: 'urban-passenger-buses',
        label: '🚌 Autobuses urbanos o de pasajeros',
        sub: 'Transporte colectivo, turismo, escolares',
      },
      {
        value: 'passenger-vans-sprinters',
        label: '🚐 Sprinters o vans de pasajeros',
        sub: 'Traslados ejecutivos, turismo, personal',
      },
      {
        value: 'tractors-cargo-trucks',
        label: '🚚 Tractocamiones o camiones de carga',
        sub: 'Cabina para operador, rutas largas',
      },
      {
        value: 'refrigerated-cargo-trucks',
        label: '❄️ Camiones de carga refrigerada',
        sub: 'Alimentos, farmacéutico, transporte en frío',
      },
      {
        value: 'mixed-fleet',
        label: '🗂️ Flota mixta',
        sub: 'Tengo varios tipos de unidad',
      },
    ],
    cols: 1,
  },
  // {
  //   type: 'checkpoint',
  //   tag: 'Qué hacemos',
  //   title: 'Fabricamos e instalamos el A/C de tu flota. De principio a fin.',
  //   body: 'Sistemas de aire acondicionado para autobuses urbanos, sprinters, tractocamiones y camiones de carga refrigerada. Todo fabricado por nosotros, instalado por nuestro equipo técnico — con sede en Tonalá, Jalisco.',
  //   stats: [
  //     { value: '30+', label: 'Años fabricando A/C para transporte' },
  //     { value: '15+', label: 'Modelos para cada tipo de unidad' },
  //     { value: '10+', label: 'Clientes de referencia en México' },
  //   ],
  // },
  // {
  //   type: 'interstitial',
  //   tag: 'Confían en Coldmaster',
  //   title: 'Las flotas más exigentes de México ya operan con nuestros equipos.',
  //   clients: [
  //     'Hino',
  //     'Mercedes-Benz',
  //     'Volkswagen',
  //     'Isuzu',
  //     'International',
  //     'Nestlé',
  //     'Busscar',
  //     'Traxion',
  //     'Iveco',
  //     'Ayco',
  //   ],
  // },
  {
    type: 'radio',
    name: 'fleet_size',
    eyebrow: 'Tu operación',
    title: '¿Cuántas unidades tiene tu flota?',
    inputOptions: { required: 'Selecciona una opción' },
    options: [
      { value: '1-5', label: '🔹 1 a 5 unidades' },
      { value: '6-15', label: '🔹 6 a 15 unidades' },
      { value: '16-50', label: '🔷 16 a 50 unidades' },
      { value: '50-plus', label: '🏭 Más de 50 unidades' },
    ],
    cols: 1,
  },
  {
    type: 'radio',
    name: 'operation_zone',
    eyebrow: 'Tu territorio',
    title: '¿En qué zona opera principalmente tu flota?',
    inputOptions: { required: 'Selecciona una opción' },
    options: [
      { value: 'guadalajara-zmg', label: '📍 Guadalajara y zona metropolitana' },
      { value: 'cdmx-metro', label: '📍 Ciudad de México y área metropolitana' },
      { value: 'north', label: '📍 Norte — Monterrey, Tijuana, Chihuahua' },
      { value: 'southeast', label: '📍 Sureste — Mérida, Cancún, Veracruz' },
      { value: 'national', label: '🗺️ Operación nacional / varias regiones' },
    ],
    cols: 1,
  },
  {
    type: 'radio',
    name: 'main_problem',
    eyebrow: 'El problema',
    title: '¿Cuál es tu principal problema con el A/C de tu flota?',
    inputOptions: { required: 'Selecciona una opción' },
    options: [
      {
        value: 'no-ac-installed',
        label: '⚠️ No tenemos A/C instalado',
        sub: 'Quiero instalarlo por primera vez',
      },
      {
        value: 'ac-fails-often',
        label: '🔧 El A/C falla mucho y para las unidades',
        sub: 'Altos costos de mantenimiento y tiempo de baja',
      },
      {
        value: 'high-diesel-energy-consumption',
        label: '⛽ Consume demasiado diesel o energía',
        sub: 'El equipo actual es muy ineficiente',
      },
      {
        value: 'replace-old-equipment',
        label: '🔄 Necesito reemplazar equipos viejos',
        sub: 'Quiero actualizar mi flota con mejor tecnología',
      },
      {
        value: 'fleet-growth',
        label: '📈 Estoy creciendo y necesito equipar unidades nuevas',
      },
    ],
    cols: 1,
  },
  {
    type: 'radio',
    name: 'decision_timing',
    eyebrow: 'Tu decisión',
    title: '¿En qué momento planeas tomar una decisión?',
    inputOptions: { required: 'Selecciona una opción' },
    options: [
      {
        value: 'asap',
        label: '🔴 Lo antes posible — es urgente',
        sub: 'Necesito solución en las próximas semanas',
      },
      {
        value: '1-3-months',
        label: '🟡 En 1 a 3 meses',
        sub: 'Estoy cotizando y comparando opciones',
      },
      {
        value: 'exploring',
        label: '🟢 Solo estoy explorando por ahora',
        sub: 'Quiero entender las opciones antes de decidir',
      },
    ],
    cols: 1,
  },
  {
    type: 'textarea',
    name: 'comments',
    title: '¿Hay algo específico que debamos saber sobre tu flota?',
    placeholder: 'Modelo de unidades, cantidad exacta, ubicación, problema actual o cualquier detalle importante',
    inputOptions: { required: false },
    cols: 4,
  },
  {
    type: 'opt-in',
    title: 'Último paso.',
    description: 'Déjanos tus datos y un especialista te contactará para recomendarte el equipo correcto y preparar tu cotización.',
    fields: [
      {
        type: 'text',
        name: 'fullName',
        title: 'Nombre completo',
        inputOptions: { required: 'Escribe tu nombre' },
      },
      {
        type: 'text',
        name: 'email',
        title: 'Correo electrónico',
        inputOptions: { required: 'Escribe tu correo' },
      },
      {
        type: 'tel',
        name: 'phone',
        title: 'Teléfono o WhatsApp',
        inputOptions: {
          required: 'Escribe tu teléfono',
          maxLength: { value: 10, message: 'Escribe un número de 10 dígitos' },
          minLength: { value: 10, message: 'Escribe un número de 10 dígitos' },
        },
      },
    ],
  },
]);

// Función que arma el array completo según user_type
const setFormSteps = ({fullName, phone}) => stepsB2B();

/* ─────────────────────────────────────────
   PAGE
───────────────────────────────────────── */
export default function Survey({ lead, utm }) {
  const [showIntro, setShowIntro] = useState(true);
  const [showOutro, setShowOutro] = useState(false);
  const [formStep, setFormStep] = useState(0);
  const [inputError, setInputError] = useState(null);
  const [sending, setSending] = useState(false);

  const methods = useForm({ mode: 'all' });
  const { register, handleSubmit, formState: { errors }, watch } = methods;
  const router = useRouter();

  useEffect(() => {
    if (showIntro) {
      const timer = setTimeout(() => setShowIntro(true), 6000);
      return () => clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [showIntro]);

  const user_type = watch('user_type');
  let formSteps = setFormSteps({ fullName: lead.fullName, phone: lead.phone });

  useEffect(() => {
    const current = formSteps[formStep];
    if (current?.autoAdvance) {
      const timer = setTimeout(
        () => setFormStep((prev) => Math.min(prev + 1, formSteps.length - 1)),
        5000,
      );
      return () => clearTimeout(timer);
    }
  }, [formStep]);

  useEffect(() => {
    const step = formSteps[formStep];
    if (step?.type === 'checkpoint') {
      fbEvent(step?.name);
    }
  }, [formStep]);

  const lastInputIndex = formSteps.reduce((lastIndex, step, i) => {
    return step.type !== 'checkpoint' ? i : lastIndex;
  }, 0);

  const getStepFieldNames = (step) => {
    if (!step) return [];

    if (step.type === 'opt-in') {
      return step.fields.map((field) => field.name);
    }

    if (step.name) {
      return [step.name];
    }

    return [];
  };

  const requiredContactFields = ['fullName', 'email', 'phone'];

  const handlePrimaryButtonClick = async () => {
    if (sending) return;

    const currentStep = formSteps[formStep];
    const fieldNames = getStepFieldNames(currentStep);

    const currentStepIsValid = await methods.trigger(fieldNames, {
      shouldFocus: true,
    });

    if (!currentStepIsValid) {
      setInputError(formStep);
      return;
    }

    if (formStep !== lastInputIndex) {
      setInputError(null);
      window.scrollTo(0, 0);
      setFormStep((prev) => Math.min(prev + 1, formSteps.length - 1));
      return;
    }

    const contactIsValid = await methods.trigger(requiredContactFields, {
      shouldFocus: true,
    });

    if (!contactIsValid) {
      setInputError(formStep);
      return;
    }

    handleSubmit(onSubmit)();
  };

  const handleNext = async () => {
    const currentStep = formSteps[formStep];

    if (currentStep.type === 'checkpoint') {
      return setFormStep((prev) => Math.min(prev + 1, formSteps.length - 1));
    }

    const fieldNames = getStepFieldNames(currentStep);

    const valid = await methods.trigger(fieldNames, {
      shouldFocus: true,
    });

    if (!valid) {
      setInputError(formStep);
      return;
    }

    setInputError(null);
    window.scrollTo(0, 0);
    setFormStep((prev) => Math.min(prev + 1, formSteps.length - 1));
  };

  const onSubmit = async (data) => {
    const fullName = data.fullName?.trim();
    const email = data.email?.trim();
    const phone = data.phone?.trim();

    if (!fullName || !email || !phone) {
      console.warn('Blocked incomplete lead:', data);

      await methods.trigger(['fullName', 'email', 'phone'], {
        shouldFocus: true,
      });

      return;
    }

    setSending(true);

    try {
      data.dateAdded = Date.now();

      const payload = {
        ...lead,
        ...data,
        ...utm,
        fullName,
        email,
        phone,
      };

      const res = await fetch(info.surveyWebhook, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json' },
      });

      if (!res.ok) {
        throw new Error(`Webhook error: ${res.status}`);
      }

      const result = await res.json().catch(() => ({}));

      fbEvent('Lead', {
        phone,
        externalID: result.id,
      });

      setCookie('lead', {
        ...data,
        id: result.id,
      });

      await router.push('/thankyou');
    } catch (err) {
      console.error('Submit error:', err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative flex flex-col flex-grow bg-gradient-to-t from-blue-50 to-white">
      <AnimatePresence mode="wait">
        {showIntro && <Intro onButtonClick={setShowIntro} />}

        {!showIntro && !showOutro && (
          <motion.div
            key="survey"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col flex-grow pb-[8rem]"
          >
            {/* Progress bar */}
            <div className="sticky top-0 bg-white mx-auto w-full max-w-[56rem] p-8 z-10">
              <div className="relative bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-4 bg-[#1a6fff] transition-all duration-500"
                  style={{ width: `${((formStep + 1) / formSteps.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="relative container !px-0 md:pb-0 flex flex-col flex-grow md:flex-grow-0 items-center pointer-events-auto touch-auto">
              <div className="survey-card">
                <FormProvider {...methods}>
                  <form
                    className="flex flex-col flex-grow"
                    onSubmit={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={formStep}
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ duration: 0.4, ease: 'easeInOut' }}
                      >
                        <StepRenderer
                          step={formSteps[formStep]}
                          index={formStep}
                          currentStep={formStep}
                          errors={errors}
                          inputError={inputError}
                          errorMessage={errors[formSteps[formStep]?.name]?.message}
                          register={register}
                        />
                      </motion.div>
                    </AnimatePresence>

                    {/* Nav buttons */}
                    <div className={`fixed p-8 bottom-0 inset-x-0 grid ${formSteps[formStep].type === 'checkpoint' ? 'grid-cols-1' : 'grid-cols-2'} gap-8 w-full mt-auto bg-white border-t-2 border-gray-200 z-50`}>
                      {formSteps[formStep].type !== 'checkpoint' && (
                        <button
                          type="button"
                          onClick={() => setFormStep(formStep - 1)}
                          className="!bg-transparent !text-brand-1 border-none !w-full hover:text-brand-1 disabled:!text-gray-100"
                          disabled={formStep <= 0}
                        >
                          Back
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={sending}
                        onClick={handlePrimaryButtonClick}
                        className="mt-auto !w-full"
                      >
                        {sending && <span className="animate-spin mr-4">+</span>}
                        {formStep === lastInputIndex ? 'Submit' : 'Next'}
                      </button>
                    </div>
                  </form>
                </FormProvider>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export async function getServerSideProps(ctx) {
  const { req, query } = ctx;
  const cookiesHeader = req.headers.cookie || '';
  const keys = ['utm', '_fbc', '_fbp', 'lead'];
  const cookies = {};

  for (const key of keys) {
    const raw = cookiesHeader
      .split('; ')
      .find(c => c.startsWith(`${key}=`))
      ?.split('=')[1];
    if (!raw) continue;
    try {
      const clean = raw.startsWith('j%3A') ? raw.slice(4) : raw;
      cookies[key] = JSON.parse(decodeURIComponent(clean));
    } catch {
      cookies[key] = decodeURIComponent(raw);
    }
  }

  const utmFromQuery = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(param => {
    if (query[param]) utmFromQuery[param] = query[param];
  });

  const utm = Object.keys(utmFromQuery).length > 0 ? utmFromQuery : cookies.utm ?? null;
  const { lead } = cookies;

  return {
    props: {
      lead: {
        fullName: lead?.fullName ?? '',
        phone:    lead?.phone    ?? '',
        whatsapp: lead?.whatsapp ?? '',
        sheetRow: lead?.sheetRow ?? '',
      },
      utm,
    },
  };
}