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
  /** How far Claude Code in the terminal behind has got (see desktop/Terminal.tsx). */
  term: number;
};

export type Chapter = { title: string; text: string; steps: Step[] };

const compact = (
  mood: "thinking" | "writing" | "working" | "searching" | "done",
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
      { term: 2, island: compact("thinking", "Thinking"), caption: { text: "Claude is thinking…", tone: "blue" } },
      { term: 4, island: compact("writing", "Writing"), caption: { text: "Writing middleware.ts", tone: "blue" } },
      { term: 8, island: compact("searching", "Searching"), caption: { text: "Searching the codebase", tone: "blue" } },
      {
        term: 8,
        island: compact("searching", "Searching", 1, 2),
        caption: { text: "A second session finished: a bell waits for you", tone: "green" },
      },
    ],
  },
  {
    title: "Answer without switching windows.",
    text: "Permissions, questions and plans pop out of the island. Allow, pick or approve, and Claude carries on.",
    steps: [
      {
        term: 5,
        island: { kind: "permission" },
        bounce: true,
        caption: { text: "Claude needs your permission", tone: "coral" },
      },
      {
        term: 9,
        island: { kind: "question" },
        bounce: true,
        hover: 1,
        caption: { text: "Claude asks which target to deploy to", tone: "coral" },
      },
      { term: 10, island: { kind: "plan" }, bounce: true, caption: { text: "Plan ready to approve", tone: "coral" } },
    ],
  },
  {
    title: "Know the moment it's done.",
    text: "The island rings a soft chime and shows Claude's reply, then folds itself away.",
    steps: [
      {
        term: 7,
        island: compact("done", "Done", 1, 1),
        bounce: true,
        caption: { text: "Done · all 8 tests pass", tone: "green" },
      },
      {
        term: 7,
        island: { kind: "completion" },
        caption: { text: "Claude's reply, then it folds away", tone: "green" },
      },
    ],
  },
  {
    title: "Back to the session in one move.",
    text: "⌃G opens your sessions from any app. Pick one to land on its tab in Terminal, iTerm2 or Ghostty, tmux pane included, or its chat in the Claude app.",
    steps: [
      {
        term: 7,
        island: { kind: "switcher" },
        highlight: 0,
        caption: { text: "⌃G opens your sessions", tone: "blue" },
      },
      {
        term: 7,
        island: { kind: "switcher" },
        highlight: 1,
        caption: { text: "↓ moves to the next session", tone: "blue" },
      },
      {
        term: 7,
        island: { kind: "switcher" },
        highlight: 2,
        caption: { text: "↩ jumps straight to it", tone: "blue" },
      },
    ],
  },
  {
    title: "Quiet when you are.",
    text: "Nothing running? Clawd sleeps. During Focus, a locked screen or a screen share, the island stays silent until you're back.",
    steps: [{ term: 0, island: { kind: "idle" }, caption: { text: "Asleep until the next prompt", tone: "gray" } }],
  },
];
