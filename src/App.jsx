import { useState, useEffect } from "react";
import useTheme from "./application/useTheme";
import ptData from "./data/pt.json";
import enData from "./data/en.json";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Loader from "./components/Loader";
import MainPortfolio from "./pages/MainPortfolio";
import OpenBookTerminal from "./pages/OpenBookTerminal";
import DeskScene from "./presentation/scene/DeskScene";

export default function App() {
  const [language, setLanguage] = useState("pt");
  const { theme, toggleTheme } = useTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [setIsMobile] = useState(window.innerWidth < 768);
  const [focus, setFocus] = useState("overview");
  const isOpenBook = focus === "desk_laptop";

  const content = language === "pt" ? ptData : enData;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () =>
    setLanguage((prev) => (prev === "pt" ? "en" : "pt"));
  const toggleOpenBook = () =>
    setFocus(isOpenBook ? "overview" : "desk_laptop");

  if (isLoading) return <Loader />;

  return (
    <div className="relative min-h-screen pt-24 bg-(--bg) text-(--fg) overflow-x-hidden">
      {/* Imagem de fundo com opacidade original de 0.7 e zoom focado no portátil */}
        <DeskScene
          focus={focus}
          onFocusChange={setFocus}
          theme={theme}
          renderLaptop={(screen) => <OpenBookTerminal content={content} screen={screen} /> }
        />

      <div className="relative z-10 pointer-events-none [&_:is(nav,main,footer)]:pointer-events-auto">
        <Navbar
          content={content.nav}
          theme={theme}
          toggleTheme={toggleTheme}
          language={language}
          toggleLanguage={toggleLanguage}
          isOpenBook={isOpenBook}
          toggleOpenBook={toggleOpenBook}
        />

        <div hidden={focus !== "overview"}>
          <MainPortfolio content={content} />
          <Footer content={content.footer} />
        </div>
      </div>
    </div>
  );
}
