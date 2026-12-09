const artwork = {
  Estudar: 'from-emerald-950 via-teal-900 to-zinc-900',
  MPB: 'from-orange-950 via-rose-950 to-zinc-900',
  Instrumental: 'from-indigo-950 via-violet-950 to-zinc-900',
}
const symbols = { Estudar: '☾', MPB: '♫', Instrumental: '✦' }

export default function PlaylistCard({ playlist, selected, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className={`group overflow-hidden rounded-xl border text-left transition hover:-translate-y-0.5 hover:border-green-500/60 ${selected ? 'border-green-500 bg-zinc-800' : 'border-zinc-800 bg-zinc-900'}`}>
      <div className={`flex h-32 items-center justify-center bg-gradient-to-br ${artwork[playlist.name] || 'from-zinc-800 to-zinc-950'}`}><span className="text-6xl text-white/90">{symbols[playlist.name] || '♫'}</span></div>
      <div className="p-4"><h3 className="text-lg font-bold text-white">{playlist.name}</h3><p className="mt-1 min-h-10 text-sm text-zinc-400">{playlist.description}</p><p className="mt-2 text-xs text-zinc-500">{playlist.songs?.length || 0} músicas</p></div>
    </button>
  )
}
