import type { IslandState } from "../illustrations/island/metrics";
import type { Caption } from "../illustrations/island/timeline";

/** One sub-step of a chapter: what the island shows while it is the current one. */
export type Step = {
  island: IslandState;
  caption: Caption;
  /** Plays the attention bounce on arrival. */
  bounce?: boolean;
  /** Which row of the switcher is highlighted. */
  highlight?: 0 | 1 | 2;
  /** The question option under the pointer. */
  hover?: number;
};

export type Chapter = { title: string; text: string; steps: Step[] };

const compact = (
  mood: "thinking" | "writing" | "working" | "done",
  text: string,
  bell = 0,
  sessions = 1,
): IslandState => ({
  kind: "compact",
  mood,
  text,
  bell,
  sessions,
});

export const CHAPTERS: Chapter[] = [
  {
    title: "Always know what Claude is doing.",
    text: "A small black pill around the camera shows each step: thinking, writing, searching, waiting for you. A bell marks a finished turn you haven't seen.",
    steps: [
      { island: compact("thinking", "Thinking"), caption: { text: "Claude is thinking…", tone: "blue" } },
      { island: compact("writing", "Writing"), caption: { text: "Writing middleware.ts", tone: "blue" } },
      { island: compact("working", "Searching"), caption: { text: "Searching the codebase", tone: "blue" } },
      {
        island: compact("working", "Searching", 1, 2),
        caption: { text: "A second session finished: a bell waits for you", tone: "green" },
      },
    ],
  },
  {
    title: "Answer without switching windows.",
    text: "Permissions, questions and plans pop out of the island. Allow, pick or approve, and Claude carries on.",
    steps: [
      {
        island: { kind: "permission" },
        bounce: true,
        caption: { text: "Claude needs your permission", tone: "coral" },
      },
      {
        island: { kind: "question" },
        bounce: true,
        hover: 1,
        caption: { text: "Claude asks which target to deploy to", tone: "coral" },
      },
      { island: { kind: "plan" }, bounce: true, caption: { text: "Plan ready to approve", tone: "coral" } },
    ],
  },
  {
    title: "Know the moment it's done.",
    text: "The island rings a soft chime and shows Claude's reply, then folds itself away.",
    steps: [
      {
        island: compact("done", "Done", 1, 1),
        bounce: true,
        caption: { text: "Done · all 8 tests pass", tone: "green" },
      },
      { island: { kind: "completion" }, caption: { text: "Claude's reply, then it folds away", tone: "green" } },
    ],
  },
  {
    title: "Back to the session in one move.",
    text: "⌃G opens your sessions from any app. Pick one and you land on its Terminal tab or the exact chat in the Claude app.",
    steps: [
      { island: { kind: "switcher" }, highlight: 0, caption: { text: "⌃G opens your sessions", tone: "blue" } },
      { island: { kind: "switcher" }, highlight: 1, caption: { text: "↓ moves to the next session", tone: "blue" } },
      { island: { kind: "switcher" }, highlight: 2, caption: { text: "↩ jumps straight to it", tone: "blue" } },
    ],
  },
  {
    title: "Quiet when you are.",
    text: "Nothing running? Clawd sleeps. During Focus, a locked screen or a screen share, the island stays silent until you're back.",
    steps: [{ island: { kind: "idle" }, caption: { text: "Asleep until the next prompt", tone: "gray" } }],
  },
];
