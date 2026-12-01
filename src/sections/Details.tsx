import { Reveal } from "../components/Reveal";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { FollowsPill } from "./details/FollowsPill";
import { Sounds } from "./details/Sounds";
import { StayAwakeTile } from "./details/StayAwakeTile";
import { Glass } from "./details/Glass";
import { PillStyles } from "./details/PillStyles";
import { Tidy } from "./details/Tidy";
import { UsageTile } from "./details/Usage";
import { NeverInWay } from "./details/NeverInWay";
import "./details/details.css";

/** Each tile is a small live scene; the wide ones span two columns, so every row adds up to four. */
const TILES: { Scene: () => React.JSX.Element; wide?: boolean }[] = [
  { Scene: FollowsPill, wide: true },
  { Scene: Sounds },
  { Scene: StayAwakeTile },
  { Scene: Glass },
  { Scene: Tidy },
  { Scene: PillStyles, wide: true },
  { Scene: UsageTile, wide: true },
  { Scene: NeverInWay, wide: true },
];

export function Details() {
  return (
    <Section>
      <Rail pad="none">
        <div className={cx(headerPad, "pt-14 pb-10 sm:pt-16 md:pt-24 md:pb-14")}>
          <SectionHeader eyebrow="Details" title="Small things, done properly." />
        </div>
        <div className="px-5 pb-14 sm:px-6 md:px-10 md:pb-24 xl:px-12">
          <ul id="details-grid" className="grid gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-4">
            {TILES.map(({ Scene, wide }, i) => (
              <li key={i} className={cx("flex", wide && "md:col-span-2 lg:col-span-1 xl:col-span-2")}>
                <Reveal delay={(i % 4) * 80} threshold={0} className="flex w-full">
                  <Scene />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Rail>
    </Section>
  );
}
