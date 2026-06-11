import Link from 'next/link';
import { info } from '../../../info';
import Image from 'next/image';
import logo from '../../../public/logo-light.png';
import { content } from '/content';
import { CTAButton, Icon } from '../../pages/index';
import { useState } from 'react';

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed py-6 top-0 left-0 right-0 z-50 bg-[#0d1629]/90 backdrop-blur-md border-b border-white/5">
      <div className="container mx-auto px-6 flex items-center justify-between">
        <div className="relative flex items-center w-[17rem] h-12">
          <Link href="/" passHref>
            <Image
              src='/logo-light.png'
              alt={info.companyName}
              layout="fill"
              objectFit="cover"
            />
          </Link>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <CTAButton
            href={content.nav.ctaHref}
            className="!py-2.5 !px-5 !-ft-1"
          >
            {content.nav.cta}
          </CTAButton>
        </div>
        <button
          className="md:hidden text-[#264596]"
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? 'x' : 'menu'} className="w-6 h-6" />
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#0d1629] px-6 py-4 flex flex-col gap-4">
          <CTAButton
            href={content.nav.ctaHref}
            className="!py-3 !-ft-1 justify-center"
          >
            {content.nav.cta}
          </CTAButton>
        </div>
      )}
    </header>
  );
}
