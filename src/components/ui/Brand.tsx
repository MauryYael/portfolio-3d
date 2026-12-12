export function Brand() {
  return (
    <header className="clay absolute top-3 left-3 flex items-center gap-3 rounded-2xl py-2 pr-4 pl-2 md:top-5 md:left-5">
      <span
        className="font-display grid size-10 place-items-center rounded-xl bg-codacut text-lg font-bold text-base-100"
        aria-hidden="true"
      >
        C
      </span>
      <span className="flex flex-col leading-tight">
        <span className="font-display text-lg font-semibold text-ink">CodaCut</span>
        <span className="text-xs text-ink/60">Portfolio · Développeur web</span>
      </span>
    </header>
  )
}
