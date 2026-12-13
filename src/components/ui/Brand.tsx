export function Brand() {
  return (
    <header className="clay absolute top-3 left-3 flex items-center gap-3 rounded-2xl py-2 pr-4 pl-3 md:top-5 md:left-5">
      <img src="/brand/codacut-mark.webp" alt="" width={365} height={297} className="h-9 w-auto" />
      <span className="flex flex-col leading-tight">
        <span className="font-display text-lg font-semibold text-ink">
          Coda<span className="text-codacut">Cut</span>
        </span>
        <span className="text-xs text-ink/60">Le portfolio de Yael Maury</span>
      </span>
    </header>
  )
}
