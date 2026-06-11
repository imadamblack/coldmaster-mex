import Head from 'next/head';
import { info } from '../../../info';
import Header from './header';
import Footer from './footer';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router'

export default function Layout({children}) {
  const router = useRouter()
  const [header, setHeader] = useState(true);

  useEffect(() => {
    setHeader(!router.pathname.startsWith('/survey'));
  }, [router.pathname]);

  return (
    <>
      <Head>
        <title>{`${info.companyName} | ${info.description}`}</title>
        <meta name="description" content={info.description}/>
        <link rel="icon" type="image/png" href="favicon.png"/>
      </Head>
      {header && <Header/>}

      <main className={`flex-grow`}>{children}</main>

      {header && <Footer/>}
    </>
  );
}
