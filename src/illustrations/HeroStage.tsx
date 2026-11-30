/**
 * The framed stage under the hero headline: a screen top with a wallpaper glow and the camera pill at
 * its top centre.
 *
 * TODO(worker 2): replace the inside of `#hero-stage` with the live island (asleep, thinking, a
 * permission with Allow, done). Keep the outer frame, size and the `id` so the layout does not shift.
 */
export function HeroStage() {
  return (
    <div
      id="hero-stage"
      className="relative mx-auto h-[300px] w-full max-w-[1100px] overflow-hidden rounded-3xl border border-white/8 wallpaper shadow-[0_40px_80px_-40px_rgba(217,119,87,0.35),0_30px_60px_-30px_rgba(0,0,0,0.9)] sm:h-[400px] md:h-[520px]"
    >
      <div className="absolute inset-0 dot-grid" aria-hidden="true" />
      {/* Fake menu bar band, like the top edge of a MacBook screen. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 flex h-7 items-center justify-between bg-black/25 px-4 text-[11px] font-medium text-white/60"
      >
        <span className="flex gap-4">
          <span className="size-2.5 rounded-full bg-white/50" />
          <span className="hidden sm:inline">Terminal</span>
          <span className="hidden sm:inline">Shell</span>
          <span className="hidden sm:inline">Edit</span>
        </span>
        <span>Tue 9:41</span>
      </div>
      {/* Camera pill. */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 h-[34px] w-[126px] -translate-x-1/2 rounded-b-[18px] bg-black"
      >
        <span className="absolute top-1/2 right-4 size-2 -translate-y-1/2 rounded-full bg-[#15151a]" />
      </div>
    </div>
  );
}
