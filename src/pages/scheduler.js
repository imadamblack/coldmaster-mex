import Head from 'next/head';
import { useEffect } from 'react';
import { InlineWidget } from 'react-calendly';

export default function Scheduler() {
  useEffect(() => {
    console.log('done');
  }, []);

  return (
    <div className="h-screen">
      <section className="h-screen">
        <InlineWidget
          url=""
          styles={{height: '100vh'}}
        />
      </section>
    </div>
  );
}