import { NavLink, Outlet } from "react-router-dom";

import { NAV_ITEMS } from "../config/navigation";
import NotificationBell from "../components/notifications/NotificationBell";

export default function MainLayout() {
  return (
    <div className="flex min-h-full">
      {/* Barra lateral: computadora */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-cacao-900 text-masa-100 lg:flex">
        <div className="flex items-center gap-3 px-5 py-6">
          <div className="grid size-10 place-items-center rounded-xl bg-frambuesa-600 font-display text-lg text-white">
            TD
          </div>
          <div>
            <p className="font-display text-xl leading-tight text-white">Trompita Dulce</p>
            <p className="text-xs text-cacao-300">Gestión de pastelería</p>
          </div>
        </div>

        <nav aria-label="Principal" className="flex flex-1 flex-col gap-1 px-3 py-2">
          {NAV_ITEMS.map(({ to, label, icon: Icono }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-frambuesa-600 text-white"
                    : "text-cacao-300 hover:bg-cacao-700 hover:text-white"
                }`
              }
            >
              <Icono className="size-[18px]" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Cabecera: móvil y tablet */}
        <header className="sticky top-0 z-20 flex items-center gap-3 bg-cacao-900 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-white lg:hidden">
          <div className="grid size-8 place-items-center rounded-lg bg-frambuesa-600 font-display text-sm">
            TD
          </div>
          <p className="font-display text-lg">Trompita Dulce</p>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 pb-28 sm:px-6 lg:px-10 lg:py-8 lg:pb-10">
          <div className="mx-auto w-full max-w-screen-2xl">
            <div className="mb-3 flex justify-end">
              <NotificationBell />
            </div>
            <Outlet />
          </div>
        </main>

        {/* Barra inferior: móvil y tablet */}
        <nav
          aria-label="Principal"
          className="fixed inset-x-0 bottom-0 z-20 flex overflow-x-auto overscroll-x-contain border-t border-masa-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          {NAV_ITEMS.map(({ to, short, icon: Icono }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex min-w-[4.5rem] flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${
                  isActive ? "text-frambuesa-600" : "text-cacao-500"
                }`
              }
            >
              <Icono className="size-5" aria-hidden />
              {short}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
