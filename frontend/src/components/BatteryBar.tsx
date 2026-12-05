export function BatteryBar({ battery }: { battery: number | null }) {
  if (battery === null) {
    return <span className="text-sm text-midnight/50 font-sans">Không có pin</span>
  }
  const pct = Math.max(0, Math.min(100, battery))
  const color =
    pct >= 70 ? 'bg-sea-green' : pct >= 40 ? 'bg-marigold' : 'bg-raspberry'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-sea-mist rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
      </div>
      <span className="font-mono text-sm text-midnight w-10 text-right">{pct}%</span>
    </div>
  )
}
