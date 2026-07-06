'use client';

import { info } from '../../info';
import Link from 'next/link';

export const content = {
  nav: {
    brand: 'Coldmaster',
    cta: 'Cotiza tu equipo',
  },

  hero: {
    badge: 'Refrigeración para transporte de carga',
    titleLine1: 'Que tu producto',
    titleLine2: 'no se descomponga en el camino',
    description:
      'Equipos de refrigeración diseñados para el volumen y la temperatura exacta que exige tu carga, desde lácteos hasta farmacéuticos. Ingeniería mexicana con soporte real en Jalisco.',
    cta: {
      href: '#contact',
      main: 'Cotiza tu equipo por WhatsApp',
    },
    ctaLabel: 'Cotización sin costo. Te respondemos en menos de 24 horas.',
  },

  clients: {
    label: 'Protegemos la cadena de frío de negocios como el tuyo',
    items: [
      'Lácteos',
      'Cárnicos y mariscos',
      'Frutas y flores',
      'Farmacéutico',
      'Distribución y última milla',
    ],
  },

  problema: {
    banner: {
      eyebrow: 'El problema',
      title: 'Un equipo genérico no sostiene tu cadena de frío',
      description:
        'Conservar leche a 3°C, congelar carne a -18°C o mantener flores frescas en una ruta de seis horas bajo el calor de Jalisco no es lo mismo. Si ya perdiste producto por una falla de temperatura, sabes que ese gasto no regresa.',
    },
    items: [
      {
        icon: 'fuel',
        title: 'Rangos de temperatura muy distintos',
        description:
          'Conservación y congelación exigen equipos distintos. Uno que "enfría un poco de todo" no sostiene ninguno de los dos por mucho tiempo.',
      },
      {
        icon: 'wrench',
        title: 'Equipo que no aguanta rutas largas',
        description:
          'Calor extremo, jornadas largas y unidades que trabajan todos los días desgastan un compresor mal calculado para tu caja.',
      },
      {
        icon: 'box',
        title: 'Rechazos y mermas por temperatura',
        description:
          'Una caja rechazada no solo cuesta el producto. Cuesta la llamada incómoda con tu cliente y la relación a futuro.',
      },
      {
        icon: 'settings',
        title: 'Soporte que no llega a tiempo',
        description:
          'Depender de refacciones importadas significa esperar semanas mientras tu unidad está parada.',
      },
    ],
  },

  kits: {
    eyebrow: 'Nuestros equipos',
    title: 'EL EQUIPO CORRECTO PARA TU UNIDAD Y TU CARGA',
    items: [
      {
        emoji: '🚐',
        title: 'SPRINTER',
        desc: 'Para <strong>vans tipo Sprinter</strong>. Conservación en reparto urbano de volumen menor.',
        cta: 'Ver si te conviene →',
      },
      {
        emoji: '🚚',
        title: 'VANS',
        desc: 'Para <strong>vans y unidades ligeras</strong>. Conservación y congelación en reparto de última milla.',
        cta: 'Ver si te conviene →',
      },
      {
        emoji: '🚛',
        title: 'CAMIONES',
        desc: 'Para <strong>camiones rabón y de 5 a 8 toneladas</strong>. Conservación o congelación en rutas más largas.',
        cta: 'Ver si te conviene →',
      },
      {
        emoji: '🔌',
        title: 'SISTEMA STANDBY',
        desc: 'Sistema <strong>standby</strong> que mantiene la temperatura mientras tu unidad está detenida o en carga y descarga.',
        cta: 'Ver si te conviene →',
      },
    ],
    help: '¿No sabes cuál equipo necesita tu unidad?',
    helpHref: '/survey',
    helpLink: 'Responde el diagnóstico de 1 minuto',
    helpEnd: 'y te decimos exactamente cuál te conviene.',
  },

  props: {
    banner: {
      eyebrow: 'Por qué Coldmaster',
      title:
        'No vendemos un equipo genérico. <br/>Diseñamos el sistema correcto para tu carga.',
      description:
        'Calculamos volumen de caja, tipo de producto y temperatura objetivo antes de recomendarte nada. Una sola vez, bien hecho, para que dejes de improvisar en cada temporada de calor.',
    },
    items: [
      {
        icon: 'factory',
        title: 'Fabricación mexicana',
        description:
          'Diseñamos pensando en las condiciones reales de las carreteras de México, no en un laboratorio.',
      },
      {
        icon: 'settings',
        title: 'Ingeniería a la medida',
        description:
          'Elegimos entre equipo acoplado al motor o eléctrico independiente según tu ruta y tu carga.',
      },
      {
        icon: 'wrench',
        title: 'Soporte y refacciones en Jalisco',
        description:
          'Si tu equipo falla, no dependes de tiempos de importación para resolverlo.',
      },
      {
        icon: 'box',
        title: 'Instalación sin detener tu operación',
        description:
          'Coordinamos tiempos por unidad para que tu flota siga despachando mientras avanzamos.',
      },
    ],
  },

  proceso: {
    banner: {
      eyebrow: 'Cómo funciona',
      title: 'De tu unidad sin protección a tu cadena de frío resuelta',
      description:
        'Un proceso simple para que sepas exactamente qué sigue, sin tecnicismos.',
    },
    items: [
      {
        number: '01',
        title: 'Cuéntanos tu operación',
        description: 'Tipo de unidad, volumen de caja y qué producto transportas.',
      },
      {
        number: '02',
        title: 'Te armamos una propuesta',
        description:
          'Elegimos el equipo correcto entre acoplado al motor o eléctrico independiente.',
      },
      {
        number: '03',
        title: 'Instalamos sin detener tus entregas',
        description: 'Coordinamos tiempos por unidad para que tu flota siga operando.',
      },
      {
        number: '04',
        title: 'Te acompañamos después',
        description: 'Garantía y refacciones disponibles en Jalisco.',
      },
    ],
  },

  ctaFinal: {
    title: '¿Listo para dejar de arriesgar tu producto en cada viaje?',
    description:
      'Cotización personalizada según tu unidad y tu carga. Sin costo y sin compromiso.',
    href: `https://wa.me/${info.whatsapp.value}`,
    cta: 'Cotiza por WhatsApp',
    micro: 'Te respondemos en menos de 24 horas.',
  },

  footer: {
    items: ['Coldmaster © 2026', 'Guadalajara, Jalisco', 'contacto@coldmastermx.com'],
  },

  waFloat: {
    href: `https://wa.me/${info.whatsapp.value}`,
    label: 'Escríbenos',
  },
};

// ─── ICON ──────────────────────────────────────────────────────────────────────
export const Icon = ({name, className = 'w-5 h-5'}) => {
  const icons = {
    arrow: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
      </svg>
    ),
    menu: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"/>
      </svg>
    ),
    x: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
      </svg>
    ),
    wrench: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round"
              d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l5.654-4.654m5.65-4.647 3.012-3.012a1.556 1.556 0 0 1 2.2 2.2l-3.012 3.012M5.5 7H4a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h1.5"/>
      </svg>
    ),
    fuel: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round"
              d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z"/>
        <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 18a3.75 3.75 0 0 0 .495-7.468 5.99 5.99 0 0 0-1.925 3.547 5.975 5.975 0 0 1-2.133-1.001A3.75 3.75 0 0 0 12 18Z"/>
      </svg>
    ),
    factory: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round"
              d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"/>
      </svg>
    ),
    box: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round"
              d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"/>
      </svg>
    ),
    settings: (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round"
              d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z"/>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>
      </svg>
    ),
    whatsapp: (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path
          d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
      </svg>
    ),
  };
  return icons[name] || null;
};

// ─── CTA BUTTON ────────────────────────────────────────────────────────────────
export const CTAButton = ({children, href = '#contact', className = ''}) => (
  <Link href={href}>
    <a
      className={`cursor-pointer inline-flex items-center gap-2 bg-brand-5 hover:bg-[#1a3478] text-white font-semibold px-7 py-4 rounded-xl transition-all duration-200 shadow-lg shadow-[#264596]/30 hover:shadow-[#264596]/50 ft-1 ${className}`}
    >
      {children}
      <Icon name="arrow" className="w-4 h-4"/>
    </a>
  </Link>
);

// ─── EYEBROW ───────────────────────────────────────────────────────────────────
const Eyebrow = ({children}) => (
  <span className="-ft-3 inline-block font-bold tracking-[0.2em] uppercase text-[#264596] mb-3">
    {children}
  </span>
);

// ─── HERO ──────────────────────────────────────────────────────────────────────
export const Hero = () => (
  <section
    className="h-[100dvh] pt-56 pb-8 px-6 relative overflow-hidden z-0"
    style={{backgroundColor: '#0d1629'}}
  >
    <div
      className="absolute inset-0 opacity-[0.07] z-10"
      style={{
        backgroundImage:
          'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    />
    <div
      className="absolute inset-0 bg-gradient-to-b from-[#0d1629] via-[#0d1629]/80 to-transparent pointer-events-none z-10"/>
    <div className="absolute inset-0 bg-[url('/hero.jpg')] bg-cover bg-bottom pointer-events-none -z-10"/>

    <div className="container flex flex-col mx-auto relative h-full z-10">
      <div className="max-w-5xl flex flex-col flex-grow">
        {/* Badge */}
        <div className="mb-6">
          <span
            className="inline-flex items-center gap-4 -ft-3 font-bold tracking-widest uppercase bg-white/10 text-neutral-300 border border-white/10 px-6 py-2 rounded-full">
            <span className="w-2 h-2 rounded-full bg-[#264596] animate-pulse"/>
            {content.hero.badge}
          </span>
        </div>

        {/* Headline */}
        <h1 className="ft-8 font-black text-white leading-[1.05] tracking-tight mb-6">
          {content.hero.titleLine1}{' '}{content.hero.titleLine2}
        </h1>

        <p className="ft-1 text-neutral-300 mb-4 leading-relaxed max-w-2xl flex-grow">
          {content.hero.description}
        </p>

        {/* CTA */}
        <div className="flex flex-col gap-4 mb-6">
          <CTAButton href={content.hero.cta.href} className="!py-5 !px-8">
            {/*<Icon name="whatsapp" className="w-5 h-5" />*/}
            {content.hero.cta.main}
          </CTAButton>
          <div className="-ft-2 text-neutral-200">
            {content.hero.ctaLabel}
          </div>
        </div>
      </div>
    </div>
  </section>
);

// ─── CLIENTS ───────────────────────────────────────────────────────────────────
const Clients = () => (
  <section className="py-12 px-6 bg-white border-b border-neutral-100">
    <div className="container mx-auto">
      <p className="-ft-3 font-bold tracking-[0.2em] uppercase text-neutral-400 text-center mb-8">
        {content.clients.label}
      </p>
      <div className="flex flex-wrap justify-center gap-x-10 gap-y-4">
        {content.clients.items.map((name) => (
          <span
            key={name}
            className="ft-1 font-bold text-neutral-500 tracking-wide"
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  </section>
);

// ─── PROBLEMA ──────────────────────────────────────────────────────────────────
const Problema = () => (
  <section
    className="py-24 px-6 relative overflow-hidden"
    style={{backgroundColor: '#0d1629'}}
  >
    <div
      className="absolute inset-0 opacity-[0.04]"
      style={{
        backgroundImage:
          'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    />
    <div className="container mx-auto relative z-10">
      <div className="max-w-2xl mb-16">
        <Eyebrow>{content.problema.banner.eyebrow}</Eyebrow>
        <h2 className="ft-7 font-black text-white mb-4">
          {content.problema.banner.title}
        </h2>
        <p className="ft-1 text-neutral-400 leading-relaxed">
          {content.problema.banner.description}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {content.problema.items.map((item, i) => (
          <div
            key={i}
            className="group p-6 rounded-2xl bg-white/5 border border-white/8 hover:border-[#264596]/40 transition-all duration-300"
          >
            <div
              className="w-10 h-10 rounded-xl bg-[#264596]/20 text-[#264596] flex items-center justify-center mb-4 group-hover:bg-[#264596] group-hover:text-white transition-colors duration-300">
              <Icon name={item.icon} className="w-5 h-5"/>
            </div>
            <h3 className="font-bold text-white ft-2 mb-2 leading-snug">
              {item.title}
            </h3>
            <p className="text-neutral-400 ft-1 leading-relaxed">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

function Kits() {
  return (
    <section id="kits" className="py-20 bg-brand-4">
      <div className="container py-20">
        <div>
          <div className="text-center mb-13">
            <Eyebrow>{content.kits.eyebrow}</Eyebrow>
            <h2
              className="font-black uppercase text-white">
              {content.kits.title}
            </h2>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mx-auto mb-7 items-stretch">
          {content.kits.items.map((kit) => (
            <div key={kit.title}>
              <div
                className="group flex flex-col h-full bg-[#1e2a38] border border-white/[0.06] hover:border-[#1a6fff] hover:-translate-y-1 hover:bg-[#243347] rounded-lg px-6 py-8 text-center transition-all duration-200 text-white"
              >
                <span className="text-4xl mb-3.5 block">{kit.emoji}</span>
                <h3 className="ft-2 font-extrabold uppercase mb-2">
                  {kit.title}
                </h3>
                <p className="ft-1 text-[#8a9ab0] leading-snug mb-4 flex-grow" dangerouslySetInnerHTML={{__html: kit.desc}}/>
                <Link href="/survey">
                  <a className="-ft-2 font-bold uppercase text-[#1a6fff]">
                    {kit.cta}
                  </a>
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div>
          <p className="text-center ft-0 font-semibold text-[#8a9ab0]">
            {content.kits.help}<br/>
            <a href={content.kits.helpHref} className="text-[#1a6fff] hover:underline">
              {content.kits.helpLink}
            </a><br/>
            {content.kits.helpEnd}
          </p>
        </div>

        <div className="flex flex-wrap gap-4 w-[32rem] mx-auto justify-center my-8">
          <Link href="/survey" passHref>
            <div
              className="ft-0 w-full bg-white hover:bg-[#d6f0ff] text-[#1a6fff] text-center font-extrabold uppercase px-10 py-4 rounded hover:-translate-y-0.5 transition-all duration-200"
            >
              Encuentra tu kit →
            </div>
          </Link>
          <a
            href={`tel:${info.phoneNumber}`}
            target={"_blank"}
            onClick={() => fbEvent('PhoneCall Click')}
            className="ft-0 w-full border-2 border-white/50 hover:border-white hover:bg-white/10 text-white text-center font-bold uppercase px-8 py-4 rounded transition-all duration-200"
          >
            📞 Llámanos
          </a>
        </div>
      </div>
    </section>
  );
}

// ─── PROPS ─────────────────────────────────────────────────────────────────────
const Props = () => (
  <section className="py-24 px-6 bg-white">
    <div className="container mx-auto">
      <div className="max-w-2xl mb-16">
        <Eyebrow>{content.props.banner.eyebrow}</Eyebrow>
        <h2 className="ft-7 font-black text-neutral-900 mb-4"
            dangerouslySetInnerHTML={{__html: content.props.banner.title}}/>
        <p className="ft-1 text-neutral-500 leading-relaxed">
          {content.props.banner.description}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {content.props.items.map((item, i) => (
          <div
            key={i}
            className="group p-6 rounded-2xl border border-neutral-100 hover:border-[#264596]/20 hover:shadow-xl transition-all duration-300 cursor-default"
          >
            <div
              className="w-10 h-10 rounded-xl bg-[#EBF0FF] text-[#264596] flex items-center justify-center mb-4 group-hover:bg-[#264596] group-hover:text-white transition-colors duration-300">
              <Icon name={item.icon} className="w-5 h-5"/>
            </div>
            <h3 className="font-bold text-neutral-900 ft-2 mb-2 leading-snug">
              {item.title}
            </h3>
            <p className="text-neutral-500 ft-1 leading-relaxed">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// ─── PROCESO ───────────────────────────────────────────────────────────────────
const Proceso = () => (
  <section className="py-24 px-6 bg-neutral-50">
    <div className="container mx-auto">
      <div className="grid lg:grid-cols-2 gap-16 items-start">
        <div>
          <Eyebrow>{content.proceso.banner.eyebrow}</Eyebrow>
          <h2 className="ft-7 font-black text-neutral-900 mb-4">
            {content.proceso.banner.title}
          </h2>
          <p className="ft-1 text-neutral-500 leading-relaxed mb-10">
            {content.proceso.banner.description}
          </p>
          <CTAButton href={content.ctaFinal.href}>
            {content.nav.cta}
          </CTAButton>
        </div>

        <div className="flex flex-col gap-4">
          {content.proceso.items.map((item) => (
            <div
              key={item.number}
              className="flex gap-8 p-5 rounded-2xl bg-white border border-neutral-100 hover:border-[#264596]/30 transition-colors duration-200"
            >
              <div className="flex-shrink-0 ft-4 font-black text-[#264596]/30 leading-none w-10 text-right">
                {item.number}
              </div>
              <div>
                <h3 className="font-bold text-neutral-900 mb-1.5 ft-2">
                  {item.title}
                </h3>
                <p className="text-neutral-500 ft-1 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

// ─── CTA FINAL ─────────────────────────────────────────────────────────────────
const CTAFinal = () => (
  <section
    id="contact"
    className="py-24 px-6 bg-[#264596] relative overflow-hidden"
  >
    <div
      className="absolute inset-0 opacity-[0.07]"
      style={{
        backgroundImage:
          'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    />
    <div className="max-w-3xl mx-auto relative z-10">
      <h2 className="ft-7 font-black text-white mb-4">
        {content.ctaFinal.title}
      </h2>
      <p className="text-white/80 ft-1 leading-relaxed mb-10">
        {content.ctaFinal.description}
      </p>
      <a
        href={content.ctaFinal.href}
        className="cursor-pointer inline-flex items-center gap-2 bg-white hover:bg-neutral-100 text-[#264596] font-bold px-8 py-5 rounded-xl transition-all duration-200 shadow-xl ft-1"
        target="_blank"
      >
        <Icon name="whatsapp" className="w-5 h-5"/>
        {content.ctaFinal.cta}
        <Icon name="arrow" className="w-4 h-4"/>
      </a>
      <p className="-ft-3 text-white/50 mt-6">{content.ctaFinal.micro}</p>
    </div>
  </section>
);

// ─── FOOTER ────────────────────────────────────────────────────────────────────
const Footer = () => (
  <footer
    className="py-10 px-6 border-t border-white/5"
    style={{backgroundColor: '#0d1629'}}
  >
    <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
      <span className="font-black text-white ft-1 tracking-tight">
        {content.nav.brand}
      </span>
      <div className="flex flex-col sm:flex-row items-center gap-4">
        {content.footer.items.map((item, i) => (
          <span key={i} className="text-neutral-500 -ft-2">
            {item}
          </span>
        ))}
      </div>
    </div>
  </footer>
);

// ─── WA FLOAT ──────────────────────────────────────────────────────────────────
const WAFloat = () => (
  <a
    href={content.waFloat.href}
    className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20bb5a] text-white font-semibold px-5 py-3.5 rounded-full shadow-2xl transition-all duration-200 -ft-1"
  >
    <Icon name="whatsapp" className="w-5 h-5"/>
    {content.waFloat.label}
  </a>
);

// ─── PAGE ──────────────────────────────────────────────────────────────────────
export default function ColdmasterLandingPage() {
  return (
    <main className="font-sans antialiased">
      <Hero/>
      <Clients/>
      <Problema/>
      <Kits/>
      <Props/>
      <Proceso/>
      <CTAFinal/>
      {/*<Footer/>*/}
      {/*<WAFloat />*/}
    </main>
  );
}
