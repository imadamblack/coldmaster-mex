import { info } from './info';

export const content = {
  nav: {
    brand: 'Coldmaster',
    cta: 'Cotizar',
    ctaHref: '/survey',
  },
  hero: {
    badge: 'Sistemas de A/C para transporte',
    titleLine1: 'Cada día con el A/C fallando,',
    titleLine2: 'tu flotilla te está cobrando.',
    description:
      'Fabricamos e instalamos sistemas de A/C para autobuses, sprinters, tractocamiones y carga refrigerada',
    ctaLabel:
      'Dinos cuántas unidades tienes y de qué tipo. Te mandamos una cotización en menos de 24 horas.',
    cta: {
      main: 'Comienza a cotizar',
      href: '/survey',
    },
    micro: 'Sin costo · Sin compromiso · Respuesta en menos de 24 hrs',
  },
  clients: {
    label: 'Confían en Coldmaster',
    items: [
      'Hino',
      'Mercedes-Benz',
      'Volkswagen',
      'Isuzu',
      'International',
      'Nestlé',
      'Busscar',
      'Traxion',
      'Iveco',
      'Ayco',
    ],
  },
  problema: {
    banner: {
      eyebrow: 'El problema real',
      title: 'Lo que le cuesta a tu flotilla tener el A/C mal resuelto',
      description:
        'Una unidad parada no solo pierde el viaje. Pierde la ruta, pierde pasajeros y drena tu margen mientras esperas que alguien la resuelva.',
    },
    items: [
      {
        icon: 'wrench',
        title: 'Fallas frecuentes = unidades en baja',
        description:
          'Cada hora parada en temporada de calor es dinero que no recuperas. Diesel quemado. Nómina pagada. Rutas perdidas.',
      },
      {
        icon: 'fuel',
        title: 'Diesel desperdiciado en frío',
        description:
          'Un A/C que necesita motor encendido para operar en paradas puede costarte miles de pesos extra al mes innecesariamente.',
      },
      {
        icon: 'factory',
        title: 'Equipos importados sin respaldo local',
        description:
          'Garantías que no se cumplen. Talleres que no conocen el equipo. Refacciones que tardan semanas en llegar.',
      },
      {
        icon: 'box',
        title: 'Equipo genérico para flotilla específica',
        description:
          'Un autobús de 12 metros no necesita lo mismo que una sprinter. Instalar el equipo equivocado es instalar el problema dos veces.',
      },
    ],
  },
  kits: {
    eyebrow: 'Nuestros equipos',
    title: 'Equipo recomendado según el tipo de flotilla',
    items: [
      {
        emoji: '🚌',
        title: 'Autobuses de pasajeros',
        desc: 'Eléctrico, bajo consumo<br/>Instalación no invasiva',
        cta: 'Cotízalo →',
        href: '/survey',
      },
      {
        emoji: '🚐',
        title: 'Sprinters o vans de pasajeros',
        desc: 'Eléctrico compacto<br/>Silencioso y ligero',
        cta: 'Cotízalo →',
        href: '/survey',
      },
      {
        emoji: '🚛',
        title: 'Tractocamiones de carga',
        desc: 'Eléctrico a motor parado, 24V<br/>Ahorro de diesel inmediato',
        cta: 'Cotízalo →',
        href: '/survey',
      },
      {
        emoji: '🚚',
        title: 'Carga refrigerada',
        desc: 'Eléctrico EV + Standby RSB<br/>Frío continuo sin motor encendido',
        cta: 'Cotízalo →',
        href: '/survey',
      },
    ],
    help: 'No estás seguro de cual kit necesitas?',
    helpLink: 'Llena este quiz con tu información →',
    helpHref: '/survey',
    helpEnd: 'Nosotros lo identificamos y te contactamos.',
  },
  props: {
    banner: {
      eyebrow: 'Lo que nos hace diferentes',
      title: 'Fabricante.<br/>No distribuidor.',
      description:
        'Hay una diferencia entre quien te vende un equipo y quien te respalda cuando ese equipo tiene que trabajar 12 horas bajo el sol de Mérida.',
    },
    items: [
      {
        icon: 'factory',
        title: 'Fabricación propia, 30 años en las Américas',
        description:
          'Diseñamos y fabricamos nuestros equipos. No vendemos lo que otros hacen. Sede en Tonalá, Jalisco.',
      },
      {
        icon: 'wrench',
        title: 'Instalación con equipo propio, sin talleres externos',
        description:
          'Nuestro técnico va, instala y responde. No invasivo, sin modificar la estructura de tu vehículo.',
      },
      {
        icon: 'settings',
        title: 'Ingeniería a medida para tu tipo de flotilla',
        description:
          'Autobuses, sprinters, tractocamiones y refrigeración. El equipo correcto para cada tipo de unidad.',
      },
      {
        icon: 'fuel',
        title: 'Opera a motor parado, ahorra diesel desde el día 1',
        description:
          'Nuestros sistemas funcionan eléctricamente sin motor encendido. Menos gasto. Menos desgaste.',
      },
    ],
  },
  proceso: {
    banner: {
      eyebrow: 'Cómo funciona',
      title: 'Así de simple es trabajar con nosotros',
      description:
        'No te pedimos que investigues modelos ni coordines instalaciones. Eso es nuestro trabajo.',
    },
    items: [
      {
        number: '01',
        title: 'Cuéntanos tu flotilla',
        description:
          'Tipo de vehículo, número de unidades y zona de operación. Con eso hacemos el diagnóstico.',
      },
      {
        number: '02',
        title: 'Te recomendamos el equipo correcto',
        description:
          'Un especialista evalúa tu caso y te dice exactamente qué necesitas y por qué. Sin catálogos genéricos.',
      },
      {
        number: '03',
        title: 'Cotización clara por unidad',
        description:
          'Precio por equipo e instalación. Números reales para que puedas decidir con certeza.',
      },
      {
        number: '04',
        title: 'Instalamos nosotros',
        description:
          'Nuestro equipo va directamente. Sin que coordines talleres externos. Tu unidad sale lista para operar.',
      },
    ],
  },
  ctaFinal: {
    title: 'Tu flotilla no puede esperar otra temporada de calor.',
    description:
      'Dinos cuántas unidades tienes y de qué tipo. En menos de 24 horas tienes tu cotización personalizada.',
    cta: 'Cotizar por WhatsApp',
    href: `https://wa.me/${info.whatsapp.value}?text=Hola%2C%20quiero%20una%20cotizaci%C3%B3n%20de%20A%2FC%20para%20mi%20flotilla%20de%20transporte.`,
    micro: 'Sin catálogos · Sin presión · Solo los números que necesitas para decidir',
  },
  footer: {
    items: [
      '🏭 Fabricante, no distribuidor',
      '🔧 Instalación con equipo propio',
      '📍 Tonalá, Jalisco · +30 años',
    ],
  },
  waFloat: {
    label: 'Cotizar ahora',
    href: 'https://wa.me/523336903866?text=Hola%2C%20quiero%20informaci%C3%B3n%20sobre%20A%2FC%20para%20mi%20flotilla.',
  },
};