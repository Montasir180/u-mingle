import React from 'react';
import Hero from './components/Hero';
import About from './components/About';
import RecentServices from './components/RecentServices';

const page = () => {
  return (
    <div>
      <Hero />
      <RecentServices />
     <About />
    </div>
  );
};

export default page;