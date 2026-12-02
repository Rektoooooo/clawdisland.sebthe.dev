import { isPending, type Fact as FactValue } from "../lib/legal";
import { InlineLink } from "./typography";

/** A gap the seller still has to fill: loud on purpose, so it can't ship unnoticed. */
function Gap({ what }: { what: string }) {
  return (
    <mark
      data-pending={what}
      className="rounded-[5px] bg-amber-400/15 box-decoration-clone px-1.5 py-px font-medium text-amber-300 ring-1 ring-amber-400/40 ring-inset"
    >
      [{what}]
    </mark>
  );
}

/** One seller fact from `LEGAL`, or its marked gap while it's pending. */
export function Fact({ value }: { value: FactValue }) {
  return isPending(value) ? <Gap what={value.pending} /> : <>{value}</>;
}

/** The support email as a mail link, or its gap. */
export function Email({ value }: { value: FactValue }) {
  return isPending(value) ? <Gap what={value.pending} /> : <InlineLink href={`mailto:${value}`}>{value}</InlineLink>;
}
