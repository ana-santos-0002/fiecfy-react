export function PlaylistSkeleton() {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-52 animate-pulse rounded-xl bg-zinc-800" />)}</div>
}

export function SongSkeleton() {
  return <div className="space-y-3">{[1, 2, 3, 4].map((item) => <div key={item} className="h-14 animate-pulse rounded-lg bg-zinc-800" />)}</div>
}
