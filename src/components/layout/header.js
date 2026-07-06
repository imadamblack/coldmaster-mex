import Link from 'next/link';
import { info } from '../../../info';
import Image from 'next/image';
import { content } from '/content';
import { CTAButton } from '../../pages/index';
import { useState } from 'react';

export default function Header() {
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
        <div className="fixed inset-x-0 bottom-0 md:hidden border-t border-white/10 bg-[#0d1629]/50 backdrop-blur px-6 py-4 flex flex-col gap-4">
          <CTAButton
            href={`https://wa.me/${info.whatsapp.value}`}
            className="!py-3 !-ft-1 justify-center"
          >
            Cotiza en WhatsApp
          </CTAButton>
        </div>
      </div>
    </header>
  );
}
