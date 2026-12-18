export default function StatCard({ label, value, icon: Icon, accent = "text-ink dark:text-paper" }) {
  return (
    <div className="rounded-card border border-line dark:border-ink-light/40 bg-white dark:bg-ink-light/10 p-5">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-ink/50 dark:text-paper/50">{label}</p>
        {Icon && <Icon size={16} className="text-ink/30 dark:text-paper/30" />}
      </div>
      <p className={`font-display font-bold text-2xl ${accent}`}>{value}</p>
    </div>
  );
}
