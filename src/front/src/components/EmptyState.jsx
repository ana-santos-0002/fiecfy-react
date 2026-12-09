export default function EmptyState({ title, description }) {
  return <div className="rounded-xl border border-dashed border-zinc-700 px-5 py-10 text-center"><p className="font-semibold text-zinc-200">{title}</p><p className="mt-2 text-sm text-zinc-500">{description}</p></div>
}
