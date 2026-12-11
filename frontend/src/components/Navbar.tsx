import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { CalendarDays, LogOut, Menu, Search, ShieldCheck, Ticket, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { CommandSearchModal } from './CommandSearchModal'
import { Button } from './ui/Button'
import { GrabASeatLogo } from './ui/GrabASeatLogo'

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isAuthenticated])

  const handleLogout = () => {
    logout()
    setMobileOpen(false)
    navigate('/login')
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-medium transition-colors rounded-lg ${
      isActive ? 'text-slate-900 font-semibold' : 'text-slate-500 hover:text-slate-900'
    }`

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link
              to={isAuthenticated ? '/' : '/login'}
              className="flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <GrabASeatLogo size="md" />
            </Link>

            {isAuthenticated && (
              <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
                <NavLink to="/" end className={navLinkClass}>
                  <CalendarDays className="h-4 w-4" />
                  Discover
                </NavLink>
                <NavLink to="/bookings" className={navLinkClass}>
                  <Ticket className="h-4 w-4" />
                  My Bookings
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin" className={navLinkClass}>
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </NavLink>
                )}
              </nav>
            )}
          </div>

          {isAuthenticated && (
            <>
              <div className="hidden items-center gap-3 md:flex">
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Quick search events"
                  className="flex w-64 items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2 text-sm text-slate-400 transition-colors hover:border-slate-300 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <span className="flex items-center gap-2">
                    <Search className="h-4 w-4 text-slate-400" />
                    <span>Search Events...</span>
                  </span>
                  <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-400">
                    Ctrl + K
                  </kbd>
                </button>

                <div className="flex items-center gap-2.5 pl-2">
                  <div
                    title={user?.email}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200"
                  >
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="text-left leading-tight">
                    <p className="text-xs font-semibold text-slate-900">{user?.name}</p>
                    <p className="text-[11px] text-slate-500 capitalize">{user?.role}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={handleLogout} aria-label="Sign out">
                    <LogOut className="h-4 w-4" />
                    <span className="sr-only sm:not-sr-only">Sign out</span>
                  </Button>
                </div>
              </div>

              <button
                type="button"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          )}
        </div>

        {isAuthenticated && mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                setSearchOpen(true)
              }}
              className="mb-2 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            >
              <span className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                Search Events...
              </span>
              <span className="text-xs text-slate-400">Ctrl + K</span>
            </button>
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <CalendarDays className="h-4 w-4" />
                Discover
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <Ticket className="h-4 w-4" />
                My Bookings
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </NavLink>
              )}
            </nav>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
              <div>
                <p className="text-sm font-medium text-slate-900">{user?.name}</p>
                <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
              </div>
              <Button variant="secondary" size="sm" onClick={handleLogout}>
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </Button>
            </div>
          </div>
        )}
      </header>

      <CommandSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
