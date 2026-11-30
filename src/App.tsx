import { Hero } from "./sections/Hero";
import { StickyNav } from "./components/Nav";
import { Section, Rail } from "./components/layout";
import { Pill } from "./sections/Pill";
import { Answer } from "./sections/Answer";
import { Jump } from "./sections/Jump";
import { ClaudeApp } from "./sections/ClaudeApp";
import { Clawd } from "./sections/Clawd";
import { Details } from "./sections/Details";
import { FirstLaunch } from "./sections/FirstLaunch";
import { Shortcuts } from "./sections/Shortcuts";
import { Privacy } from "./sections/Privacy";
import { Closing } from "./sections/Closing";
import { Footer } from "./sections/Footer";

export default function App() {
  return (
    <>
      <main>
        <Hero />
        <StickyNav />
        <Pill />
        <Answer />
        <Section>
          <Rail pad="none" className="grid divide-white/6 max-lg:divide-y lg:grid-cols-2 lg:divide-x">
            <Jump />
            <ClaudeApp />
          </Rail>
        </Section>
        <Clawd />
        <Details />
        <FirstLaunch />
        <Shortcuts />
        <Privacy />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
