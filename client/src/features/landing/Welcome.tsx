import React, { useEffect } from 'react';
import { Container } from "./components/Container";
import { Header } from "./components/Header";
import { HomePageHero } from "./components/HomePageHero";
import { useTheme } from '../../components/theme-provider';

const Welcome: React.FC = () => {
  const { setForceDarkMode } = useTheme();

  useEffect(() => {
    document.documentElement.style.setProperty('font-size', '62.5%', 'important');
    return () => {
      document.documentElement.style.removeProperty('font-size');
    };
  }, []);

  useEffect(() => {
    setForceDarkMode(true);
    return () => setForceDarkMode(false);
  }, [setForceDarkMode]);

  return (
    <>
      <Header />
      <main className="bg-page-gradient pt-nav-height">
        <div className="overflow-hidden pb-[16.4rem] md:pb-[25.6rem]">
          <Container className="pt-[12.4rem]">
            <HomePageHero />
          </Container>
        </div>
      </main>
    </>
  );
};

export default Welcome;
