import { Hero } from "./sections/Hero";
import { StickyNav } from "./components/Nav";
import { Story } from "./sections/Story";
import { Clawd } from "./sections/Clawd";
import { Details } from "./sections/Details";
import { Shortcuts } from "./sections/Shortcuts";
import { WorksWith } from "./sections/WorksWith";
import { Privacy } from "./sections/Privacy";
import { Closing } from "./sections/Closing";
import { Footer } from "./sections/Footer";

export default function App() {
  return (
    <>
      <main>
        <Hero />
        <StickyNav />
        <Story />
        <Clawd />
        <Details />
        <Shortcuts />
        <WorksWith />
        <Privacy />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
