const GRADE_CONFIG = {
  A: { label: 'Như mới', bg: 'bg-sea-green', text: 'text-midnight' },
  B: { label: 'Trầy nhẹ', bg: 'bg-marigold', text: 'text-midnight' },
  C: { label: 'Trầy rõ', bg: 'bg-coral', text: 'text-midnight' },
  Parts: { label: 'Lấy linh kiện', bg: 'bg-raspberry', text: 'text-white' },
} as const

export function GradeBadge({ grade }: { grade: keyof typeof GRADE_CONFIG }) {
  const cfg = GRADE_CONFIG[grade] ?? GRADE_CONFIG['C']
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold font-sans ${cfg.bg} ${cfg.text}`}
    >
      <span className="font-mono font-bold">{grade}</span>
      <span>{cfg.label}</span>
    </span>
  )
}
