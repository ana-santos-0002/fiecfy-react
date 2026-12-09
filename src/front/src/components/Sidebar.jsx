import { NavLink } from 'react-router-dom'

export default function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col bg-black p-6 md:flex">
      <NavLink to="/" className="mb-10 text-2xl font-black tracking-tight text-white">fiecfy<span className="text-green-500">.</span></NavLink>
      <nav className="space-y-3">
        <NavLink to="/" className="flex items-center gap-3 rounded-lg px-3 py-2 font-semibold text-zinc-200 hover:bg-zinc-900 hover:text-white"><span aria-hidden="true">⌂</span> Início</NavLink>
      </nav>
      <div className="mt-auto text-xs leading-5 text-zinc-600">Seu espaço para ouvir música.</div>
    </aside>
  )
}
