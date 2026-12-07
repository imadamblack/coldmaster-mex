'use client';
import { useForm, FormProvider } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { setCookie } from 'cookies-next';
import StepRenderer from '../components/form/stepRenderer';
import fbEvent from '../services/fbEvents';
import { motion, AnimatePresence } from 'framer-motion';
import { info } from '../../info';
import { Icon } from './index';
import { content } from './refrigeracion';

/* ─────────────────────────────────────────
   CONFIGURACIÓN DE FILTROS — Refrigeración
   Cambia aquí los cortes cuando Vero los confirme.
───────────────────────────────────────── */
const CONFIG = {
  // Rangos de año que NO califican. Vero: en refrigeración el año queda libre.
  disqualifyYears: [],
  // Rangos de m³ que NO califican. Vero: tienen equipos para poca y mucha capacidad, así que no se descarta por m³.
  disqualifyM3: [],
  // Si la caja no tiene aislamiento de 4", ¿descalifica? (Excel de Vero: aislamiento mínimo de 4 pulgadas)
  insulationRequired: true,
  // Piso de presupuesto en MXN (Excel de Vero). standby: null = no se pregunta presupuesto a quien solo busca standby.
  budgetFloor: {
    default: 70000,
    standby: null,
  },
  // Amperaje mínimo del alternador para equipo eléctrico.
  // Mientras sea null, la pregunta del alternador NO aparece y Vero lo pregunta en la llamada.
  alternatorMinAmps: null,
  // true = también manda al webhook los que no califican (sin datos de contacto), para medir.
  // Antes de activarlo, revisar que el webhook / Sheet acepte filas sin nombre ni teléfono.
  sendDisqualifiedToWebhook: false,
};

const LINE_LABEL = {
  'van-sprinter': 'Van / unidad ligera',
  'rabon-truck': 'Camión rabón',
  'truck-5-8t': 'Camión de 5 a 8 t',
  'standby-only': 'Solo standby',
  'mixed-fleet': 'Flota mixta',
};

const money = (n) => `$${n.toLocaleString('es-MX')} MXN`;

// En este quiz la "línea" es el tipo de unidad
const getLine = (a) => a.vehicle_type || null;
const isStandby = (a) => a.vehicle_type === 'standby-only';
const budgetFor = (a) => (isStandby(a) ? CONFIG.budgetFloor.standby : CONFIG.budgetFloor.default);

/* ─────────────────────────────────────────
   MENSAJES DE "NO CALIFICA"
───────────────────────────────────────── */
const DISQUALIFY_MESSAGES = {
  outside_mexico: {
    title: '¡Gracias por tu interés!',
    body: 'Por ahora solo instalamos y damos soporte en México. Si en algún momento operas unidades aquí, con gusto te atendemos.',
  },
  old_unit: {
    title: '¡Gracias por tomarte el tiempo!',
    body: 'Por la antigüedad de tu unidad, instalar un equipo nuevo de refrigeración probablemente no te convenga, y no queremos recomendarte algo que no te rinda. Si renuevas tu flota, te cotizamos con gusto.',
  },
  capacity: {
    title: 'Gracias por tu interés.',
    body: 'Por el tamaño de tu caja, nuestros equipos no serían la mejor opción para mantener la temperatura que necesitas, y preferimos no venderte algo que no funcione bien.',
  },
  insulation: {
    title: 'Gracias por tu interés.',
    body: 'Para sostener la temperatura, la caja necesita al menos 4 pulgadas de aislamiento; sin eso el equipo trabaja de más y no enfría como debe. Cuando la caja esté aislada, con gusto te cotizamos.',
  },
  engine_driven_declined: {
    title: 'Gracias por tu interés.',
    body: 'Con la capacidad de tu alternador, un equipo eléctrico no funcionaría bien y no queremos venderte algo que te dé problemas. Si más adelante quieres evaluar un equipo acoplado al motor, aquí estamos.',
  },
  budget: {
    title: 'Gracias por tu interés.',
    body: `Nuestros equipos de refrigeración parten de ${money(CONFIG.budgetFloor.default)}, así que por ahora no tendríamos una opción que se ajuste. Cuando quieras retomarlo, aquí estamos.`,
  },
};

/* ─────────────────────────────────────────
   HELPERS PARA ARMAR PASOS
───────────────────────────────────────── */
const yearOptions = [
  { value: '2020-plus', label: '2020 o más nuevo' },
  { value: '2015-2019', label: '2015 a 2019' },
  { value: '2010-2014', label: '2010 a 2014' },
  { value: 'before-2010', label: 'Antes de 2010' },
];

const yesNo = (yesLabel = 'Sí', noLabel = 'No') => [
  { value: 'yes', label: yesLabel },
  { value: 'no', label: noLabel },
];

const radio = (name, eyebrow, title, options, extra = {}) => ({
  type: 'radio',
  name,
  eyebrow,
  title,
  inputOptions: { required: 'Selecciona una opción' },
  options,
  cols: 1,
  ...extra,
});

const needsAlternatorQuestion = (a) =>
  CONFIG.alternatorMinAmps !== null && !isStandby(a) && a.equipment_type === 'electric';

/* ─────────────────────────────────────────
   FORM STEPS — Refrigeración
   Cada paso puede tener:
   - showIf(respuestas): si el paso se muestra
   - disqualifyIf(valor, respuestas): devuelve el motivo si NO califica
───────────────────────────────────────── */
const allSteps = () => {
  const amps = CONFIG.alternatorMinAmps;
  const started = (a) => !!getLine(a);
  const notStandby = (a) => started(a) && !isStandby(a);

  return [
    // 1. Tipo de unidad (igual que hoy)
    radio('vehicle_type', 'Tu unidad', '¿Qué tipo de unidad necesitas equipar?', [
      { value: 'van-sprinter', label: '🚐 Van o unidad ligera (tipo Sprinter)', sub: 'Reparto urbano o última milla' },
      { value: 'rabon-truck', label: '🚚 Camión rabón', sub: 'Carga media, rutas cortas o medias' },
      { value: 'truck-5-8t', label: '🚛 Camión de 5 a 8 toneladas', sub: 'Rutas más largas, mayor volumen' },
      { value: 'standby-only', label: '🔌 Ya tengo equipo, necesito standby', sub: 'Mantener el frío en carga y descarga' },
      { value: 'mixed-fleet', label: '🗂️ Flota mixta', sub: 'Tengo varios tipos de unidad' },
    ]),

    // 2. Año y modelo (nuevo)
    radio('unit_year', 'Tu unidad', '¿De qué año es tu unidad? (si tienes varias, la más reciente)', yearOptions, {
      showIf: started,
      disqualifyIf: (v) => CONFIG.disqualifyYears.includes(v) && 'old_unit',
    }),
    {
      type: 'text',
      name: 'unit_model',
      eyebrow: 'Tu unidad',
      title: '¿Qué marca y modelo es?',
      placeholder: 'Ej. Isuzu ELF 400, Sprinter 415',
      inputOptions: { required: 'Escribe la marca y modelo' },
      showIf: started,
    },

    // 3. Zona y ciudad (nuevo en este quiz)
    radio(
      'operation_zone',
      'Tu territorio',
      '¿En qué zona opera principalmente tu unidad?',
      [
        { value: 'guadalajara-zmg', label: '📍 Guadalajara y zona metropolitana' },
        { value: 'cdmx-metro', label: '📍 Ciudad de México y área metropolitana' },
        { value: 'north', label: '📍 Norte — Monterrey, Tijuana, Chihuahua' },
        { value: 'southeast', label: '📍 Sureste — Mérida, Cancún, Veracruz' },
        { value: 'national', label: '🗺️ Operación nacional / varias regiones' },
        { value: 'outside-mexico', label: '🌎 Fuera de México' },
      ],
      {
        showIf: started,
        disqualifyIf: (v) => v === 'outside-mexico' && 'outside_mexico',
      },
    ),
    {
      type: 'text',
      name: 'city',
      eyebrow: 'Tu territorio',
      title: '¿En qué ciudad opera principalmente?',
      placeholder: 'Ej. Guadalajara, Mexicali, Veracruz',
      inputOptions: { required: 'Escribe tu ciudad' },
      showIf: started,
    },

    // 4. Producto (igual que hoy)
    radio(
      'product_type',
      'Tu carga',
      '¿Qué producto transportas principalmente?',
      [
        { value: 'dairy-refrigerated', label: '🥛 Lácteos o refrigerados', sub: 'Conservación entre 2°C y 3°C' },
        { value: 'frozen-meat-seafood', label: '🥩 Congelados, cárnicos o mariscos', sub: 'Congelación entre -15°C y -18°C' },
        { value: 'flowers-produce', label: '🌸 Flores o frutas frescas' },
        { value: 'pharma', label: '💊 Productos farmacéuticos' },
        { value: 'other-perishable', label: '📦 Otro tipo de carga perecedera' },
      ],
      { showIf: started },
    ),
    {
      type: 'text',
      name: 'target_temperature',
      eyebrow: 'Tu carga',
      title: '¿A qué temperatura necesitas mantenerlo?',
      placeholder: 'Ej. entre 2°C y 8°C',
      inputOptions: { required: 'Escribe la temperatura' },
      showIf: (a) => started(a) && ['pharma', 'other-perishable'].includes(a.product_type),
    },

    // 5. m³ de la caja (no aplica a standby)
    radio(
      'box_m3',
      'Tu caja',
      '¿Cuántos metros cúbicos (m³) tiene el área refrigerada?',
      [
        { value: 'under-8', label: 'Menos de 8 m³' },
        { value: '8-15', label: '8 a 15 m³' },
        { value: '15-25', label: '15 a 25 m³' },
        { value: 'over-25', label: 'Más de 25 m³' },
        { value: 'not-sure', label: 'No sé' },
      ],
      {
        showIf: notStandby,
        disqualifyIf: (v) => CONFIG.disqualifyM3.includes(v) && 'capacity',
      },
    ),

    // 6. Aislamiento (no aplica a standby)
    radio(
      'insulation_4in',
      'Tu caja',
      '¿La caja tiene aislamiento de al menos 4 pulgadas?',
      [
        { value: 'yes', label: 'Sí' },
        { value: 'no', label: 'No' },
        { value: 'not-sure', label: 'No sé' },
      ],
      {
        showIf: notStandby,
        disqualifyIf: (v) => CONFIG.insulationRequired && v === 'no' && 'insulation',
      },
    ),

    // 7. Tipo de equipo (no aplica a standby)
    radio(
      'equipment_type',
      'Tu equipo',
      '¿Qué tipo de equipo buscas?',
      [
        { value: 'electric', label: '⚡ Eléctrico' },
        { value: 'engine-driven', label: '⚙️ Acoplado al motor' },
        { value: 'not-sure', label: '🤔 No sé, recomiéndenme' },
      ],
      { showIf: notStandby },
    ),

    // 7b. Alternador (solo eléctrico, y solo cuando Vero confirme el amperaje mínimo)
    radio(
      'alternator',
      'Tu equipo',
      '¿Cuántos amperes tiene el alternador de tu unidad?',
      [
        { value: 'enough', label: `${amps} A o más` },
        { value: 'insufficient', label: `Menos de ${amps} A` },
        { value: 'not-sure', label: 'No sé' },
      ],
      { showIf: (a) => started(a) && needsAlternatorQuestion(a) },
    ),
    radio(
      'engine_driven_offer',
      'Nuestra recomendación',
      'Con ese alternador, un equipo eléctrico no funcionaría bien. Te recomendamos un equipo <b>acoplado al motor</b>, que no depende del alternador. ¿Te interesa?',
      yesNo('Sí, me interesa', 'No, gracias'),
      {
        showIf: (a) => started(a) && needsAlternatorQuestion(a) && a.alternator === 'insufficient',
        disqualifyIf: (v) => v === 'no' && 'engine_driven_declined',
      },
    ),

    // 8. Unidades (igual que hoy)
    radio(
      'fleet_size',
      'Tu operación',
      '¿Cuántas unidades quieres equipar?',
      [
        { value: '1', label: '🔹 1 unidad' },
        { value: '2-5', label: '🔹 2 a 5 unidades' },
        { value: '6-15', label: '🔷 6 a 15 unidades' },
        { value: '15-plus', label: '🏭 Más de 15 unidades' },
      ],
      { showIf: started },
    ),

    // 9. Situación actual (igual que hoy)
    radio(
      'current_situation',
      'Tu situación actual',
      '¿Cómo describirías tu situación con el frío en tus unidades hoy?',
      [
        { value: 'no-equipment', label: '⚠️ No tengo sistema de refrigeración todavía', sub: 'Quiero instalarlo por primera vez' },
        { value: 'equipment-fails', label: '🔧 Tengo un equipo, pero no sostiene bien la temperatura', sub: 'Rechazos o mermas frecuentes' },
        { value: 'adding-unit', label: '➕ Tengo un equipo funcional, busco cotizar una unidad adicional' },
        { value: 'recent-loss', label: '🚨 Tuve una pérdida reciente de producto por falla de temperatura' },
      ],
      { showIf: started },
    ),

    // 10. Presupuesto (nuevo)
    {
      ...radio('budget_ok', 'Tu inversión', '', [
        { value: 'yes', label: 'Sí, está dentro de mi presupuesto' },
        { value: 'no', label: 'No, busco algo más económico' },
      ]),
      showIf: (a) => started(a) && budgetFor(a) !== null,
      titleFor: (a) =>
        `Los equipos de refrigeración parten de <b>${money(budgetFor(a) || CONFIG.budgetFloor.default)}</b>. ¿Está dentro de tu presupuesto?`,
      disqualifyIf: (v) => v === 'no' && 'budget',
    },

    // 11. Tiempo (igual que hoy)
    radio(
      'decision_timing',
      'Tu decisión',
      '¿Para cuándo necesitas el equipo instalado?',
      [
        { value: 'asap', label: '🔴 Lo antes posible, menos de 1 mes', sub: 'Necesito solución en las próximas semanas' },
        { value: '1-3-months', label: '🟡 En 1 a 3 meses', sub: 'Estoy cotizando y comparando opciones' },
        { value: 'next-quarter', label: '🟢 Estoy planeando para el próximo trimestre' },
        { value: 'exploring', label: '🔵 Solo estoy investigando opciones' },
      ],
      { showIf: started },
    ),

    // 12. Comentarios
    {
      type: 'textarea',
      name: 'comments',
      title: '¿Hay algo específico que debamos saber sobre tu operación?',
      placeholder: 'Cantidad exacta, otros modelos, problema actual o cualquier detalle importante',
      inputOptions: { required: false },
      cols: 4,
      showIf: started,
    },

    // 13. Datos
    {
      type: 'opt-in',
      title: 'Último paso.',
      description:
        'Tu unidad sí califica. Déjanos tus datos y Vero, de nuestro equipo, te escribirá por WhatsApp en menos de 24 horas con tu cotización.',
      fields: [
        { type: 'text', name: 'fullName', title: 'Nombre completo', inputOptions: { required: 'Escribe tu nombre' } },
        { type: 'text', name: 'email', title: 'Correo electrónico', inputOptions: { required: 'Escribe tu correo' } },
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
      showIf: started,
    },
  ];
};

// Pasos visibles según las respuestas actuales
const buildSteps = (answers = {}) =>
  allSteps()
    .filter((s) => !s.showIf || s.showIf(answers))
    .map((s) => (s.titleFor ? { ...s, title: s.titleFor(answers) } : s));

/* ─────────────────────────────────────────
   RECOMENDACIÓN, PRIORIDAD Y RESUMEN PARA VERO
───────────────────────────────────────── */
const getRecommendation = (a) => {
  if (isStandby(a)) return 'Equipo standby';
  if (a.engine_driven_offer === 'yes') return 'Acoplado al motor (alternador insuficiente para eléctrico)';
  return {
    electric: 'Equipo eléctrico (validar alternador)',
    'engine-driven': 'Equipo acoplado al motor',
    'not-sure': 'Por definir con el cliente',
  }[a.equipment_type] || '';
};

const getPriority = (a) => {
  if (a.decision_timing === 'asap' || ['6-15', '15-plus'].includes(a.fleet_size) || a.current_situation === 'recent-loss') return 'Alta';
  if (a.decision_timing === '1-3-months') return 'Media';
  return 'Baja';
};

// Texto de la opción elegida (para que el resumen sea legible)
const labelOf = (steps, name, value) => {
  const step = steps.find((s) => s.name === name);
  const opt = step?.options?.find((o) => o.value === value);
  return (opt?.label || value || '').replace(/<[^>]+>/g, '').replace(/^[^\p{L}\d$]+/u, '');
};

const buildSummary = (steps, a, contact) => {
  const L = (name) => labelOf(steps, name, a[name]);
  const toConfirm = [];
  if (!isStandby(a) && a.equipment_type === 'electric' && (CONFIG.alternatorMinAmps === null || a.alternator === 'not-sure')) {
    toConfirm.push('capacidad del alternador');
  }
  if (a.box_m3 === 'not-sure') toConfirm.push('m³ de la caja');
  if (a.insulation_4in === 'not-sure') toConfirm.push('aislamiento de la caja');
  if (isStandby(a)) toConfirm.push('datos del equipo actual (standby)');

  const product = a.target_temperature ? `${L('product_type')} (${a.target_temperature})` : L('product_type');
  const box = isStandby(a)
    ? null
    : `📦 Caja: ${L('box_m3')} · Aislamiento 4": ${L('insulation_4in')} · Interés: ${L('equipment_type')}`;
  const budget = budgetFor(a);

  return [
    `🟢 Lead calificado · Refrigeración · ${LINE_LABEL[a.vehicle_type]} · Prioridad ${getPriority(a)}`,
    `👤 ${contact.fullName} · 📱 ${contact.phone} · ✉️ ${contact.email}`,
    `📍 ${L('operation_zone')} · ${a.city || ''}`,
    `🚚 Unidad: ${a.unit_model || ''} · Año: ${L('unit_year')}`,
    `❄️ Producto: ${product}`,
    box,
    `🔢 Unidades: ${L('fleet_size')} · Situación: ${L('current_situation')}`,
    `💡 Recomendación preliminar: ${getRecommendation(a)}`,
    budget ? `💰 Confirmó presupuesto desde ${money(budget)}` : null,
    `⏱️ Decisión: ${L('decision_timing')}`,
    a.comments ? `📝 ${a.comments}` : null,
    toConfirm.length ? `⚠️ Confirmar en llamada: ${[...new Set(toConfirm)].join(', ')}` : null,
  ]
    .filter(Boolean)
    .join('\n');
};

// Solo las respuestas de los pasos visibles (descarta las de ramas que ya no aplican)
const visibleAnswers = (steps, all) => {
  const out = {};
  steps.forEach((s) => {
    if (s.name && all[s.name] !== undefined) out[s.name] = all[s.name];
  });
  return out;
};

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
          <h1 className="ft-6 font-black text-white leading-[1.05] tracking-tight mb-6">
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
   PANTALLA DE "NO CALIFICA"
───────────────────────────────────────── */
const Disqualified = ({ reason, onBack }) => {
  const msg = DISQUALIFY_MESSAGES[reason] || DISQUALIFY_MESSAGES.outside_mexico;
  return (
    <motion.div
      key="disqualified"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col flex-grow items-center justify-center px-8 py-24"
    >
      <div className="survey-card text-center">
        <p className="ft-4 sans font-bold mb-8">{msg.title}</p>
        <p className="ft-2 mb-12">{msg.body}</p>
        <button
          type="button"
          onClick={onBack}
          className="!bg-transparent !text-brand-1 border-none hover:text-brand-1 -ft-1 underline"
        >
          Me equivoqué en mi respuesta, regresar
        </button>
      </div>
    </motion.div>
  );
};

/* ─────────────────────────────────────────
   PAGE
───────────────────────────────────────── */
export default function Survey({ lead, utm }) {
  const [showIntro, setShowIntro] = useState(true);
  const [formStep, setFormStep] = useState(0);
  const [inputError, setInputError] = useState(null);
  const [sending, setSending] = useState(false);
  const [disqualified, setDisqualified] = useState(null); // motivo o null

  const methods = useForm({ mode: 'all' });
  const { register, formState: { errors }, watch } = methods;
  const router = useRouter();

  useEffect(() => {
    if (showIntro) {
      const timer = setTimeout(() => setShowIntro(true), 6000);
      return () => clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [showIntro]);

  // Los pasos se recalculan con cada respuesta (ramas por tipo de unidad)
  const answers = watch();
  const formSteps = buildSteps(answers);
  const safeStep = Math.min(formStep, formSteps.length - 1);
  const currentStep = formSteps[safeStep];
  // Antes de elegir tipo de unidad solo hay 1 paso visible; se usa un estimado para que la barra no salte a 100%
  const progressTotal = getLine(answers) ? formSteps.length : 15;

  useEffect(() => {
    if (formStep !== safeStep) setFormStep(safeStep);
  }, [formStep, safeStep]);

  useEffect(() => {
    if (currentStep?.autoAdvance) {
      const timer = setTimeout(
        () => setFormStep((prev) => Math.min(prev + 1, formSteps.length - 1)),
        5000,
      );
      return () => clearTimeout(timer);
    }
  }, [safeStep]);

  useEffect(() => {
    if (currentStep?.type === 'checkpoint') {
      fbEvent(currentStep?.name);
    }
  }, [safeStep]);

  const lastInputIndex = formSteps.reduce((lastIndex, step, i) => {
    return step.type !== 'checkpoint' ? i : lastIndex;
  }, 0);

  const getStepFieldNames = (step) => {
    if (!step) return [];
    if (step.type === 'opt-in') return step.fields.map((field) => field.name);
    if (step.name) return [step.name];
    return [];
  };

  const requiredContactFields = ['fullName', 'email', 'phone'];

  const reportDisqualified = async (reason) => {
    const all = methods.getValues();
    try {
      fbEvent('LeadNoCalificado', {});
    } catch (err) {
      console.error('fbEvent error:', err);
    }
    if (!CONFIG.sendDisqualifiedToWebhook) return;
    try {
      await fetch(info.surveyWebhook, {
        method: 'POST',
        body: JSON.stringify({
          ...visibleAnswers(formSteps, all),
          ...utm,
          dateAdded: Date.now(),
          user_type: 'refrigeracion',
          vehicle_line: getLine(all),
          qualification_status: 'descalificado',
          disqualify_reason: reason,
        }),
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (err) {
      console.error('Disqualified webhook error:', err);
    }
  };

  const handlePrimaryButtonClick = async () => {
    if (sending) return;

    const fieldNames = getStepFieldNames(currentStep);
    const currentStepIsValid = await methods.trigger(fieldNames, { shouldFocus: true });

    if (!currentStepIsValid) {
      setInputError(safeStep);
      return;
    }

    // ¿La respuesta descalifica?
    if (currentStep.disqualifyIf) {
      const all = methods.getValues();
      const reason = currentStep.disqualifyIf(all[currentStep.name], all);
      if (reason) {
        setInputError(null);
        window.scrollTo(0, 0);
        setDisqualified(reason);
        reportDisqualified(reason);
        return;
      }
    }

    if (safeStep !== lastInputIndex) {
      setInputError(null);
      window.scrollTo(0, 0);
      setFormStep(safeStep + 1);
      return;
    }

    const contactIsValid = await methods.trigger(requiredContactFields, { shouldFocus: true });

    if (!contactIsValid) {
      setInputError(safeStep);
      return;
    }

    // Se usa getValues en lugar de handleSubmit para no validar preguntas de ramas que ya no aplican
    onSubmit(methods.getValues());
  };

  const onSubmit = async (data) => {
    const fullName = data.fullName?.trim();
    const email = data.email?.trim();
    const phone = data.phone?.trim();

    if (!fullName || !email || !phone) {
      console.warn('Blocked incomplete lead:', data);
      await methods.trigger(['fullName', 'email', 'phone'], { shouldFocus: true });
      return;
    }

    setSending(true);

    try {
      const steps = buildSteps(data);
      const cleanAnswers = visibleAnswers(steps, data);
      const contact = { fullName, email, phone };

      const payload = {
        ...lead,
        ...cleanAnswers,
        ...utm,
        dateAdded: Date.now(),
        fullName,
        email,
        phone,
        user_type: 'refrigeracion',
        vehicle_line: getLine(data),
        qualification_status: 'calificado',
        recommendation: getRecommendation(data),
        priority: getPriority(data),
        vero_summary: buildSummary(steps, data, contact),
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

      // Lead solo se dispara para calificados
      fbEvent('Lead', {
        phone,
        externalID: result.id,
      });

      setCookie('lead', {
        ...cleanAnswers,
        fullName,
        email,
        phone,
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

        {!showIntro && disqualified && (
          <Disqualified reason={disqualified} onBack={() => setDisqualified(null)} />
        )}

        {!showIntro && !disqualified && (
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
                  style={{ width: `${((safeStep + 1) / progressTotal) * 100}%` }}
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
                        key={currentStep?.name || safeStep}
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ duration: 0.4, ease: 'easeInOut' }}
                      >
                        <StepRenderer
                          step={currentStep}
                          index={safeStep}
                          currentStep={safeStep}
                          errors={errors}
                          inputError={inputError}
                          errorMessage={errors[currentStep?.name]?.message}
                          register={register}
                        />
                      </motion.div>
                    </AnimatePresence>

                    {/* Nav buttons */}
                    <div className={`fixed p-8 bottom-0 inset-x-0 grid ${currentStep?.type === 'checkpoint' ? 'grid-cols-1' : 'grid-cols-2'} gap-8 w-full mt-auto bg-white border-t-2 border-gray-200 z-50`}>
                      {currentStep?.type !== 'checkpoint' && (
                        <button
                          type="button"
                          onClick={() => setFormStep(Math.max(safeStep - 1, 0))}
                          className="!bg-transparent !text-brand-1 border-none !w-full hover:text-brand-1 disabled:!text-gray-100"
                          disabled={safeStep <= 0}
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
                        {safeStep === lastInputIndex ? 'Submit' : 'Next'}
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
