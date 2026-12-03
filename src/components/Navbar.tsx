import { Menu, X } from 'lucide-react'
import { useEffect, useId, useState, type FC } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { BRAND_NAME, navItems } from '../data/content'
import BrandLogo from './BrandLogo'
import LanguageToggle from './LanguageToggle'
import ThemeToggle from './ThemeToggle'

const Navbar: FC = () => {
  const { t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const drawerId = useId()

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const closeMenu = (): void => setIsOpen(false)

  const linkClass = ({ isActive }: { isActive: boolean }): string =>
    `rounded-xl px-2 py-2 text-[0.8rem] font-medium transition whitespace-nowrap ${
      isActive
        ? 'bg-[var(--glass-bg)] text-sky'
        : 'text-[var(--text-secondary)] hover:bg-[var(--glass-bg)] hover:text-sky'
    }`

  return (
    <>
      <header className="nav-shell fixed inset-x-0 top-0 z-50">
        <nav className="container-site flex h-16 items-center justify-between gap-3 sm:h-[4.5rem] sm:gap-4">
          <Link
            to="/"
            className="relative z-10 flex min-w-0 max-w-[58%] items-center sm:max-w-none"
            aria-label={`${BRAND_NAME} — ${t.a11y.brandHome}`}
            onClick={closeMenu}
          >
            <BrandLogo compact />
          </Link>

          <ul className="hidden max-w-[58vw] flex-wrap items-center justify-end gap-0.5 2xl:flex">
            {navItems.map((item) => (
              <li key={item.id}>
                <NavLink to={item.path} end={item.path === '/'} className={linkClass}>
                  {t.nav[item.labelKey]}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <div className="hidden items-center gap-2 sm:flex">
              <LanguageToggle />
              <ThemeToggle />
            </div>

            <Link
              to="/contact"
              className="btn-primary hidden min-h-11 items-center rounded-xl px-4 py-2.5 text-sm font-bold lg:inline-flex"
            >
              {t.nav.cta}
            </Link>

            <button
              type="button"
              className="nav-control touch-target inline-flex items-center justify-center rounded-xl text-[var(--text-primary)] transition hover:border-[var(--glass-border-hover)] 2xl:hidden"
              aria-expanded={isOpen}
              aria-controls={drawerId}
              aria-label={isOpen ? t.nav.closeMenu : t.nav.openMenu}
              onClick={() => setIsOpen((prev) => !prev)}
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </nav>
      </header>

      {isOpen ? (
        <div className="fixed inset-0 z-40 2xl:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            className="absolute inset-0 bg-[var(--bg-deep)]/65 backdrop-blur-sm"
            aria-label={t.nav.closeMenu}
            onClick={closeMenu}
          />

          <aside
            id={drawerId}
            className="animate-drawer-in absolute inset-y-0 end-0 flex w-[min(92vw,22rem)] flex-col border-s border-[var(--glass-border)] bg-[var(--bg-base)]/96 shadow-[var(--shadow-glass)] backdrop-blur-2xl"
          >
            <div className="border-b border-[var(--glass-border)] px-5 py-5 pt-20">
              <p className="text-xs font-semibold tracking-wide text-[var(--text-muted)]">
                {t.nav.menuLabel}
              </p>
              <p className="mt-1 font-display text-base font-bold text-[var(--text-primary)]" dir="ltr">
                {BRAND_NAME}
              </p>
            </div>

            <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
              <div className="flex gap-2 sm:hidden">
                <LanguageToggle className="flex-1" />
                <ThemeToggle className="flex-1 !w-auto" />
              </div>

              <ul className="flex flex-col gap-1.5">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        `flex min-h-14 items-center rounded-2xl px-4 text-base font-semibold transition ${
                          isActive
                            ? 'bg-[var(--glass-bg)] text-sky'
                            : 'text-[var(--text-primary)] hover:bg-[var(--glass-bg)] hover:text-sky'
                        }`
                      }
                    >
                      {t.nav[item.labelKey]}
                    </NavLink>
                  </li>
                ))}
              </ul>

              <Link
                to="/contact"
                onClick={closeMenu}
                className="btn-primary mt-auto flex min-h-14 items-center justify-center rounded-2xl text-sm font-bold"
              >
                {t.nav.cta}
              </Link>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  )
}

export default Navbar
