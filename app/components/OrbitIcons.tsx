// Use the same search crawlers as the table. The 3xl hero leaves room
// for the longest badge on both sides once the viewport reaches xl.
export function OrbitIcons({ crawlers }: { crawlers: readonly { bot: string }[] }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-screen -translate-x-1/2 xl:block"
    >
      {crawlers.map(({ bot }, index) => (
        <span
          key={bot}
          className={`absolute ${index % 2 === 0 ? "left-6" : "right-6"} -translate-y-1/2 rounded-full border border-border bg-surface px-3 py-1.5 font-mono text-[11px] whitespace-nowrap text-muted shadow-sm`}
          style={{ top: `${12 + index * 18}%` }}
        >
          {bot}
        </span>
      ))}
    </div>
  );
}
