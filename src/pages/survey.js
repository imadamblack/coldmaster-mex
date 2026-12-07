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
import { content } from '../../content';

/* ─────────────────────────────────────────
   CONFIGURACIÓN DE FILTROS
   Cambia aquí los cortes cuando Vero los confirme.
───────────────────────────────────────── */
const CONFIG = {
  // Rangos de año que NO califican, por línea. Corte actual: 2015 (por confirmar con Vero).
  disqualifyYears: {
    bus: ['before-2005'],
    van: ['before-2005'],
    tractor: [], // Tractocamión: el año solo es informativo (por confirmar)
  },
  // Pisos de presupuesto en MXN (Excel de Vero)
  budgetFloor: {
    bus: 250000,
    van: 25000,
    tractor: 17000,
  },
  // Amperaje mínimo del alternador para equipo eléctrico.
  // Mientras sea null, la pregunta del alternador NO aparece y Vero lo pregunta en la llamada.
  alternatorMinAmps: null,
  // true = también manda al webhook los que no califican (sin datos de contacto), para medir.
  // Antes de activarlo, revisar que el webhook / Sheet acepte filas sin nombre ni teléfono.
  sendDisqualifiedToWebhook: false,
};

const LINE = {
  'urban-passenger-buses': 'bus',
  'passenger-vans-sprinters': 'van',
  'tractors-cargo-trucks': 'tractor',
};

const LINE_LABEL = { bus: 'Autobús', van: 'Van / Sprinter', tractor: 'Tractocamión' };

const money = (n) => `$${n.toLocaleString('es-MX')} MXN`;

// Línea efectiva: si es flota mixta, la que eligió cotizar primero
const getLine = (a) =>
  a.vehicle_type === 'mixed-fleet' ? LINE[a.mixed_first_type] : LINE[a.vehicle_type];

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
    body: 'En unidades anteriores a 2015, instalar un A/C nuevo suele costar más de lo que conviene invertir en la unidad, y no queremos recomendarte algo que no te rinda. Si renuevas tu flota, te cotizamos con gusto.',
  },
  electric_not_applicable: {
    title: 'Gracias por tu interés.',
    body: 'Los equipos eléctricos solo aplican para autobuses eléctricos; en diésel o gas el A/C va acoplado al motor. Si más adelante quieres evaluar esa opción, aquí estamos.',
  },
  budget_bus: {
    title: 'Gracias por tu interés.',
    body: `Nuestros equipos para autobús parten de ${money(CONFIG.budgetFloor.bus)} por unidad y por ahora no tenemos una alternativa más económica para este tipo de unidad. Cuando el proyecto esté en ese rango, con gusto te atendemos.`,
  },
  budget_van: {
    title: 'Gracias por tu interés.',
    body: `Este equipo parte de ${money(CONFIG.budgetFloor.van)}, así que por ahora no tendríamos una opción que se ajuste. Cuando quieras retomarlo, aquí estamos.`,
  },
  budget_tractor: {
    title: 'Gracias por tu interés.',
    body: `Este equipo parte de ${money(CONFIG.budgetFloor.tractor)}, así que por ahora no tendríamos una opción que se ajuste. Cuando quieras retomarlo, aquí estamos.`,
  },
  engine_driven_declined: {
    title: 'Gracias por tu interés.',
    body: 'Con la capacidad de tu alternador, un equipo eléctrico no funcionaría bien y no queremos venderte algo que te dé problemas. Si más adelante quieres evaluar un equipo acoplado al motor, aquí estamos.',
  },
};

/* ─────────────────────────────────────────
   HELPERS PARA ARMAR PASOS
───────────────────────────────────────── */
const yearOptions = [
  { value: '2020-plus', label: '2020 o más nuevo' },
  { value: '2015-2019', label: '2015 a 2019' },
  { value: '2010-2014', label: '2006 a 2014' },
  { value: '2006-2010', label: '2006 a 2010' },
  { value: 'before-2005', label: 'Antes de 2005' },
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
  CONFIG.alternatorMinAmps !== null && ['electric', 'not-sure'].includes(a.equipment_type);

/* ─────────────────────────────────────────
   FORM STEPS
   Cada paso puede tener:
   - showIf(respuestas): si el paso se muestra
   - disqualifyIf(valor, respuestas): devuelve el motivo si NO califica
───────────────────────────────────────── */
const allSteps = () => {
  const amps = CONFIG.alternatorMinAmps;

  return [
    // 1. Tipo de unidad (para todos). Se quitó la opción de refrigerados.
    radio('vehicle_type', 'Tu flota', '¿Qué tipo de unidad quieres equipar?', [
      {
        value: 'urban-passenger-buses',
        label: '🚌 Autobuses urbanos o de pasajeros',
        sub: 'Transporte colectivo, turismo, escolares',
      },
      {
        value: 'passenger-vans-sprinters',
        label: '🚐 Sprinter, Urban o van',
        sub: 'De pasajeros o de carga',
      },
      {
        value: 'tractors-cargo-trucks',
        label: '🚚 Tractocamiones',
        sub: 'Cabina para operador, rutas largas',
      },
      {
        value: 'mixed-fleet',
        label: '🗂️ Flota mixta',
        sub: 'Tengo varios tipos de unidad',
      },
    ]),

    // 1b. Flota mixta: ¿cuál cotizar primero?
    radio(
      'mixed_first_type',
      'Tu flota',
      '¿Qué tipo de unidad quieres cotizar primero?',
      [
        { value: 'urban-passenger-buses', label: '🚌 Autobuses' },
        { value: 'passenger-vans-sprinters', label: '🚐 Sprinter, Urban o van' },
        { value: 'tractors-cargo-trucks', label: '🚚 Tractocamiones' },
      ],
      { showIf: (a) => a.vehicle_type === 'mixed-fleet' },
    ),

    // 2. Año
    radio('unit_year', 'Tu unidad', '¿De qué año es tu unidad? (si tienes varias, la más reciente)', yearOptions, {
      showIf: (a) => !!getLine(a),
      disqualifyIf: (v, a) => (CONFIG.disqualifyYears[getLine(a)] || []).includes(v) && 'old_unit',
    }),

    // 3. Combustible (solo autobús)
    radio(
      'fuel_type',
      'Tu autobús',
      '¿Qué combustible usa tu autobús?',
      [
        { value: 'diesel', label: '⛽ Diésel' },
        { value: 'natural-gas', label: '🔥 Gas natural' },
        { value: 'hybrid', label: '🔋 Híbrido' },
        { value: 'electric', label: '⚡ Eléctrico' },
      ],
      { showIf: (a) => getLine(a) === 'bus' },
    ),

    // 3b. Aviso: en combustión el equipo va acoplado al motor
    radio(
      'bus_engine_driven_ok',
      'Importante',
      'Para autobuses de diésel o gas, el A/C va <b>acoplado al motor</b>. Los equipos eléctricos no aplican. ¿Te interesa cotizar un equipo acoplado al motor?',
      yesNo('Sí, me interesa', 'No, solo busco eléctrico'),
      {
        showIf: (a) => getLine(a) === 'bus' && ['diesel', 'natural-gas', 'hybrid'].includes(a.fuel_type),
        disqualifyIf: (v) => v === 'no' && 'electric_not_applicable',
      },
    ),

    // 4. Zona (se agrega "Fuera de México")
    radio(
      'operation_zone',
      'Tu territorio',
      '¿En qué zona opera principalmente tu flota?',
      [
        { value: 'guadalajara-zmg', label: '📍 Guadalajara y zona metropolitana' },
        { value: 'cdmx-metro', label: '📍 Ciudad de México y área metropolitana' },
        { value: 'north', label: '📍 Norte — Monterrey, Tijuana, Chihuahua' },
        { value: 'southeast', label: '📍 Sureste — Mérida, Cancún, Veracruz' },
        { value: 'national', label: '🗺️ Operación nacional / varias regiones' },
        { value: 'outside-mexico', label: '🌎 Fuera de México' },
      ],
      {
        showIf: (a) => !!getLine(a),
        disqualifyIf: (v) => v === 'outside-mexico' && 'outside_mexico',
      },
    ),

    // 4b. Ciudad
    {
      type: 'text',
      name: 'city',
      eyebrow: 'Tu territorio',
      title: '¿En qué ciudad opera principalmente?',
      placeholder: 'Ej. Guadalajara, Mexicali, Veracruz',
      inputOptions: { required: 'Escribe tu ciudad' },
      showIf: (a) => !!getLine(a),
    },

    /* ── AUTOBÚS ── */
    radio(
      'bus_brand',
      'Tu autobús',
      '¿De qué marca es tu autobús?',
      [
        { value: 'mercedes-benz', label: 'Mercedes-Benz' },
        { value: 'volvo', label: 'Volvo' },
        { value: 'scania', label: 'Scania' },
        { value: 'irizar', label: 'Irizar' },
        { value: 'international', label: 'International' },
        { value: 'dina', label: 'Dina' },
        { value: 'volkswagen', label: 'Volkswagen' },
        { value: 'other', label: 'Otra' },
      ],
      { showIf: (a) => getLine(a) === 'bus' },
    ),
    {
      type: 'text',
      name: 'bus_model_engine',
      eyebrow: 'Tu autobús',
      title: '¿Qué modelo y motor tiene?',
      placeholder: 'Ej. Boxer OF 1724, motor OM 924',
      inputOptions: { required: 'Escribe el modelo' },
      showIf: (a) => getLine(a) === 'bus',
    },
    radio(
      'bus_length',
      'Tu autobús',
      '¿Cuántos metros mide la unidad?',
      [
        { value: 'under-8', label: 'Menos de 8 m' },
        { value: '8-10', label: '8 a 10 m' },
        { value: '10-12', label: '10 a 12 m' },
        { value: 'over-12', label: 'Más de 12 m' },
        { value: 'not-sure', label: 'No sé' },
      ],
      { showIf: (a) => getLine(a) === 'bus' },
    ),
    radio(
      'bus_usage',
      'Tu autobús',
      '¿Para qué se usa la unidad?',
      [
        { value: 'staff', label: 'Transporte de personal' },
        { value: 'urban', label: 'Urbano' },
        { value: 'tourism', label: 'Turismo' },
        { value: 'school', label: 'Escolar' },
        { value: 'intercity', label: 'Foráneo' },
        { value: 'other', label: 'Otro' },
      ],
      { showIf: (a) => getLine(a) === 'bus' },
    ),

    /* ── VAN / SPRINTER ── */
    radio(
      'van_model',
      'Tu unidad',
      '¿Qué modelo es tu unidad?',
      [
        { value: 'sprinter', label: 'Sprinter' },
        { value: 'urban', label: 'Urban' },
        { value: 'transit', label: 'Transit' },
        { value: 'crafter', label: 'Crafter' },
        { value: 'hiace', label: 'Hiace' },
        { value: 'other', label: 'Otro' },
      ],
      { showIf: (a) => getLine(a) === 'van' },
    ),
    radio(
      'van_front_ac',
      'Tu unidad',
      '¿Tu unidad tiene aire acondicionado de fábrica en la parte de adelante?',
      yesNo(),
      { showIf: (a) => getLine(a) === 'van' },
    ),
    radio(
      'van_ac_role',
      'Tu unidad',
      '¿El equipo que buscas es de apoyo o principal?',
      [
        { value: 'support', label: 'De apoyo', sub: 'Para complementar el A/C que ya tengo' },
        { value: 'main', label: 'Principal', sub: 'Que sea el A/C principal de la unidad' },
      ],
      { showIf: (a) => getLine(a) === 'van' && a.van_front_ac === 'yes' },
    ),

    /* ── TRACTOCAMIÓN ── */
    radio(
      'tractor_brand',
      'Tu tractocamión',
      '¿De qué marca es tu tractocamión?',
      [
        { value: 'freightliner', label: 'Freightliner' },
        { value: 'kenworth', label: 'Kenworth' },
        { value: 'international', label: 'International' },
        { value: 'volvo', label: 'Volvo' },
        { value: 'other', label: 'Otra' },
      ],
      { showIf: (a) => getLine(a) === 'tractor' },
    ),

    /* ── TIPO DE EQUIPO (van y tractocamión) ── */
    radio(
      'equipment_type',
      'Tu equipo',
      '¿Qué tipo de equipo te interesa?',
      [
        { value: 'electric', label: '⚡ Eléctrico' },
        { value: 'engine-driven', label: '⚙️ Acoplado al motor' },
        { value: 'not-sure', label: '🤔 No sé, recomiéndenme' },
      ],
      { showIf: (a) => ['van', 'tractor'].includes(getLine(a)) },
    ),

    // Alternador (solo van, y solo cuando Vero confirme el amperaje mínimo)
    radio(
      'alternator',
      'Tu equipo',
      '¿Cuántos amperes tiene el alternador de tu unidad?',
      [
        { value: 'enough', label: `${amps} A o más` },
        { value: 'insufficient', label: `Menos de ${amps} A` },
        { value: 'not-sure', label: 'No sé' },
      ],
      { showIf: (a) => getLine(a) === 'van' && needsAlternatorQuestion(a) },
    ),
    radio(
      'engine_driven_offer',
      'Nuestra recomendación',
      'Con ese alternador, un equipo eléctrico no funcionaría bien. Te recomendamos un equipo <b>acoplado al motor</b>, que no depende del alternador. ¿Te interesa?',
      yesNo('Sí, me interesa', 'No, gracias'),
      {
        showIf: (a) => getLine(a) === 'van' && needsAlternatorQuestion(a) && a.alternator === 'insufficient',
        disqualifyIf: (v) => v === 'no' && 'engine_driven_declined',
      },
    ),

    /* ── COMUNES ── */
    radio(
      'fleet_size',
      'Tu operación',
      '¿Cuántas unidades tiene tu flota?',
      [
        { value: '1-5', label: '🔹 1 a 5 unidades' },
        { value: '6-15', label: '🔹 6 a 15 unidades' },
        { value: '16-50', label: '🔷 16 a 50 unidades' },
        { value: '50-plus', label: '🏭 Más de 50 unidades' },
      ],
      { showIf: (a) => !!getLine(a) },
    ),

    // Presupuesto (texto según línea)
    {
      ...radio('budget_ok', 'Tu inversión', '', [
        { value: 'yes', label: 'Sí, está dentro de mi presupuesto' },
        { value: 'no', label: 'No, busco algo más económico' },
      ]),
      showIf: (a) => !!getLine(a),
      titleFor: (a) => {
        const line = getLine(a);
        const unit = { bus: 'autobús', van: 'van', tractor: 'tractocamión' }[line];
        return `El equipo para ${unit} parte de <b>${money(CONFIG.budgetFloor[line])}</b>${
          line === 'bus' ? ' por unidad' : ''
        }. ¿Está dentro de tu presupuesto?`;
      },
      disqualifyIf: (v, a) => v === 'no' && `budget_${getLine(a)}`,
    },

    radio(
      'decision_timing',
      'Tu decisión',
      '¿En qué momento planeas tomar una decisión?',
      [
        { value: 'asap', label: '🔴 Lo antes posible — es urgente', sub: 'Necesito solución en las próximas semanas' },
        { value: '1-3-months', label: '🟡 En 1 a 3 meses', sub: 'Estoy cotizando y comparando opciones' },
        { value: 'exploring', label: '🟢 Solo estoy explorando por ahora', sub: 'Quiero entender las opciones antes de decidir' },
      ],
      { showIf: (a) => !!getLine(a) },
    ),
    {
      type: 'textarea',
      name: 'comments',
      title: '¿Hay algo específico que debamos saber sobre tu flota?',
      placeholder: 'Cantidad exacta, otros modelos, problema actual o cualquier detalle importante',
      inputOptions: { required: false },
      cols: 4,
      showIf: (a) => !!getLine(a),
    },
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
      showIf: (a) => !!getLine(a),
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
  const line = getLine(a);
  if (line === 'bus') {
    return a.fuel_type === 'electric'
      ? 'Autobús eléctrico: revisar opción de equipo'
      : 'Equipo acoplado al motor';
  }
  if (line === 'van') {
    if (a.engine_driven_offer === 'yes') return 'Acoplado al motor (alternador insuficiente para eléctrico)';
    if (a.van_front_ac === 'yes' && a.van_ac_role === 'support') return '1 equipo eléctrico White Rhino (apoyo)';
    if (['sprinter', 'crafter', 'transit'].includes(a.van_model)) return '2 equipos White Rhino o 1 acoplado al motor (principal)';
    return 'Acoplado al motor o 1 White Rhino (principal, revisar)';
  }
  if (line === 'tractor') {
    return { electric: 'Equipo eléctrico', 'engine-driven': 'Equipo acoplado al motor', 'not-sure': 'Por definir con el cliente' }[
      a.equipment_type
      ];
  }
  return '';
};

const getPriority = (a) => {
  if (a.decision_timing === 'asap' || ['16-50', '50-plus'].includes(a.fleet_size)) return 'Alta';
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
  const line = getLine(a);
  const toConfirm = [];
  if (line === 'van' && CONFIG.alternatorMinAmps === null && a.equipment_type !== 'engine-driven') toConfirm.push('capacidad del alternador');
  if (a.alternator === 'not-sure') toConfirm.push('capacidad del alternador');
  if (a.bus_length === 'not-sure') toConfirm.push('metros de la unidad');

  const unit = {
    bus: `${L('bus_brand')} ${a.bus_model_engine || ''} · ${L('fuel_type')} · ${L('bus_length')} · ${L('bus_usage')}`,
    van: `${L('van_model')} · A/C delantero: ${L('van_front_ac')}${a.van_ac_role ? ` · ${L('van_ac_role')}` : ''} · Interés: ${L('equipment_type')}`,
    tractor: `${L('tractor_brand')} · Interés: ${L('equipment_type')}`,
  }[line];

  return [
    `🟢 Lead calificado · ${LINE_LABEL[line]} · Prioridad ${getPriority(a)}`,
    `👤 ${contact.fullName} · 📱 ${contact.phone} · ✉️ ${contact.email}`,
    `📍 ${L('operation_zone')} · ${a.city || ''}`,
    `🚐 ${unit} · Año: ${L('unit_year')}`,
    `🔢 Unidades: ${L('fleet_size')}${a.vehicle_type === 'mixed-fleet' ? ' · Flota mixta' : ''}`,
    `💡 Recomendación preliminar: ${getRecommendation(a)}`,
    `💰 Confirmó presupuesto desde ${money(CONFIG.budgetFloor[line])}`,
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
  const progressTotal = getLine(answers) ? formSteps.length : 13;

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
          user_type: 'a/c',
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
        user_type: 'a/c',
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
