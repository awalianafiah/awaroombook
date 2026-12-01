import Ikon from './Ikon'

// Banner judul tiap halaman, gaya sama dengan Overview
export default function HeaderHalaman({ judul, deskripsi, ikon = 'grid', children }) {
  return (
    <section
      className="relative overflow-hidden rounded-3xl bg-brand-navy text-white p-6 md:p-8 flex flex-wrap items-center justify-between gap-4"
      style={{ backgroundImage: 'var(--grad-banner)' }}
    >
      <div className="absolute -right-10 -top-16 w-56 h-56 rounded-full bg-white/10" />
      <div className="absolute right-32 -bottom-24 w-44 h-44 rounded-full border-[14px] border-white/10" />

      <div className="relative flex items-center gap-4 min-w-0">
        <span className="hidden sm:flex w-14 h-14 shrink-0 rounded-2xl bg-white/10 border border-white/20 items-center justify-center text-brand-lime">
          <Ikon nama={ikon} className="w-7 h-7" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-bold">{judul}</h1>
          {deskripsi && <p className="mt-1 text-sm md:text-base text-white/85">{deskripsi}</p>}
        </div>
      </div>

      {children && <div className="relative flex flex-wrap gap-2">{children}</div>}
    </section>
  )
}