import { CardRow, FeatureCard } from "../components/cards";
import { Rail, Section, headerPad, cx } from "../components/layout";
import { SectionHeader } from "../components/typography";
import { Shot } from "../components/Shot";

export function Answer() {
  return (
    <Section id="features">
      <Rail pad="none">
        <div className={cx(headerPad, "pt-14 pb-10 sm:pt-16 md:pt-24 md:pb-14")}>
          <SectionHeader
            eyebrow="Answer from the island"
            title="Answer without switching windows."
            lead="Permissions, questions and plans pop out of the island for a few seconds, then wait in the pill until you hover. Every answer goes straight back to Claude Code."
          />
        </div>
        <div className="pb-14 md:pb-24">
          <CardRow cols={3}>
            <FeatureCard
              index={0}
              title="Permissions"
              art={
                <Shot
                  name="permission"
                  alt="A permission request for an edit, with the diff and Deny, Always allow and Allow buttons"
                />
              }
            >
              Allow, deny or always allow, with the diff of the edit.
            </FeatureCard>
            <FeatureCard
              index={1}
              title="Questions"
              art={<Shot name="question" alt="A question from Claude with choices to pick from" />}
            >
              Single or multiple choice, even several questions at once.
            </FeatureCard>
            <FeatureCard
              index={2}
              title="Plans"
              art={<Shot name="plan" alt="A plan from Claude with Approve and Keep planning buttons" />}
            >
              Read the plan, then approve it or keep planning.
            </FeatureCard>
          </CardRow>
        </div>
      </Rail>
    </Section>
  );
}
