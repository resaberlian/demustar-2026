"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Menu, X } from "lucide-react"
import { supabase } from "../../../src/lib/supabase"

const menu = [
  { name: "Program Kerja", href: "/admin/program-kerja", icon: "📋" },
  { name: "Laporan", href: "/admin/laporan", icon: "📝" },
  { name: "Guidebook", href: "/admin/guidebook", icon: "📘" },
]

function MenuAdmin({ onPilih }: { onPilih?: () => void }) {
  const pathname = usePathname()

  return (
    <>
      <nav className="flex-1 space-y-2">
        {menu.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onPilih}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition
              ${
                pathname === item.href || pathname.startsWith(`${item.href}/`)
                  ? "bg-yellow-500 text-black font-semibold"
                  : "hover:bg-zinc-800"
              }`}
          >
            <span>{item.icon}</span>
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>

      <button
        type="button"
        onClick={() => supabase.auth.signOut()}
        className="mt-auto min-h-11 text-sm text-red-400 hover:underline"
      >
        Logout
      </button>
    </>
  )
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [login, setLogin] = useState(false)
  const laci = useRef<HTMLDialogElement>(null)

  // Semua halaman admin hanya untuk yang sudah login. Datanya dijaga juga oleh aturan database.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setLogin(Boolean(session))
      if (!session) router.replace("/admin/login")
    })
    return () => data.subscription.unsubscribe()
  }, [router])

  if (!login) return <div className="min-h-screen bg-zinc-950 p-8 text-gray-400">Memuat...</div>

  return (
    <div className="min-h-screen bg-zinc-950 text-white lg:flex">
      {/* Layar lebar: menu di samping */}
      <aside className="hidden sticky top-0 h-dvh w-64 shrink-0 overflow-y-auto bg-zinc-900 border-r border-zinc-800 p-6 lg:flex flex-col">
        <p className="text-xl font-bold text-yellow-500 mb-8">Admin Demustar</p>
        <MenuAdmin />
      </aside>

      {/* Ponsel dan tablet: bilah atas dengan menu geser */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-zinc-800 bg-zinc-900 py-2 pl-4 pr-2 lg:hidden">
        <p className="text-lg font-bold text-yellow-500">Admin Demustar</p>
        <button
          type="button"
          aria-label="Buka menu"
          aria-haspopup="dialog"
          onClick={() => laci.current?.showModal()}
          className="grid size-11 place-items-center rounded-lg hover:bg-zinc-800"
        >
          <Menu size={24} aria-hidden="true" />
        </button>
      </header>
      {/* <dialog> bawaan browser: Escape, fokus, dan isi di belakangnya sudah tertangani */}
      <dialog
        ref={laci}
        aria-label="Menu admin"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="laci-admin fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-zinc-900 text-white backdrop:bg-black/60 lg:hidden"
      >
        <div className="flex h-full flex-col p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="mb-4 flex items-center justify-between">
            <p className="pl-2 text-lg font-bold text-yellow-500">Menu</p>
            <button type="button" aria-label="Tutup menu" onClick={() => laci.current?.close()} className="grid size-11 place-items-center rounded-lg hover:bg-zinc-800">
              <X size={24} aria-hidden="true" />
            </button>
          </div>
          <MenuAdmin onPilih={() => laci.current?.close()} />
        </div>
      </dialog>

      {/* Content */}
      <main className="min-w-0 flex-1 p-4 sm:p-8 lg:p-16">{children}</main>
    </div>
  )
}
