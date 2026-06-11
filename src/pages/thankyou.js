import Image from 'next/image';
import { info } from '../../info';

export default function ThankYou() {
  return (
    <section className="relative flex flex-col flex-grow justify-center pt-20 px-0">
      <div className="container md:w-1/2 flex flex-col items-center">
        <h2 className="ft-8 text-center">
          Acabas de dar el primer paso hacia la inversión más exclusiva de <nobr>real estate en USA.</nobr>
        </h2>
        <p className="text-center ft-6 mt-20">Si no se abrió nuestro calendario para agendar tu sesión estratégica</p>
        <a
          className="button !bg-brand-2 ft-4 flex justify-center items-center mt-6"
          href={info.surveyRedirect}
          target="_blank"
        >
          <span className="material-icons">arrow_forward</span>Da click aquí<span
          className="text-white material-icons">arrow_back</span>
        </a>
        <a className="ft-2 link" href={`https://wa.me/${info.whatsapp.value}`}>O contáctanos por WhatsApp</a>
      </div>
    </section>
  );
}
