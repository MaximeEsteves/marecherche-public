import { Dialog, DialogPanel } from "@headlessui/react"
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline"
import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import { useAuth } from "../context/AuthContext" 
import QuotaStatus from "../components/QuotaStatus";
export default function Nav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  return (
    <>
      <nav aria-label="Global" className="flex items-center justify-between p-6 lg:px-8">
        {/* Logo */}
        <div className="flex lg:flex-1">
          <Link to="/" className="-m-1.5 p-1.5 z-10">
            <span className="sr-only">marecherche</span>
            <p className="text-indigo-500 font-leckerli hover:text-indigo-400">
              MaRecherche
            </p>
          </Link>
        </div>

        {/* Bouton burger */}
        <div className="flex lg:hidden z-1">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-200"
          >
            <span className="sr-only">Open main menu</span>
            <Bars3Icon aria-hidden="true" className="size-6" />
          </button>
        </div>

        {/* Desktop */}
        <div className="hidden lg:flex lg:flex-1 lg:justify-end gap-6 items-center">
          {token ? (
            <>
            <QuotaStatus />
              <button
                onClick={handleLogout}
                className="text-sm font-semibold leading-6 text-red-400 hover:text-red-300 z-1 cursor-pointer"
              >
                Déconnexion
              </button>
              <Link
                to="/historique"
                className="text-sm font-semibold leading-6 text-indigo-400 hover:text-indigo-300 z-1"
              >
                Historique
              </Link>
              <Link
                to="/profile"
                className="text-sm font-semibold leading-6 text-indigo-400 hover:text-indigo-300 z-1"
              >
                Profil
              </Link>
            </>
          ) : (
            <Link
              to="/auth"
              className="text-sm font-semibold leading-6 text-gray-400 hover:text-indigo-400 z-1"
            >
              Connexion <span aria-hidden="true">&rarr;</span>
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile */}
      <Dialog open={mobileMenuOpen} onClose={setMobileMenuOpen} className="lg:hidden ">
        <div className="fixed inset-0 z-50" />
        <DialogPanel className="fixed inset-y-0 right-0 z-5000 w-full overflow-y-auto bg-gray-900 p-6 sm:max-w-sm sm:ring-1 sm:ring-gray-100/10">
          <div className="flex items-center justify-between ">
            <Link to="/" className="-m-1.5 p-1.5 z-1" onClick={() => setMobileMenuOpen(false)}>
              <span className="sr-only">marecherche</span>
              <p className="text-indigo-400 font-leckerli">MaRecherche</p>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="-m-2.5 rounded-md p-2.5 text-gray-200 "
            >
              <span className="sr-only">Close menu</span>
              <XMarkIcon aria-hidden="true" className="size-6" />
            </button>
          </div>
          <div className="mt-6 flow-root">
            <div className="-my-6 divide-y divide-white/10">
              <div className="py-6 flex flex-col gap-4">
                {token ? (
                  <>
                    <button
                      onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                      className="block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-red-400 hover:bg-white/5 z-1"
                    >
                      Déconnexion
                    </button>
                  <QuotaStatus 
                  className="w-fit"
                  />
                    <Link
                    onClick={() => setMobileMenuOpen(false)}
                      to="/profile"
                      className="block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-indigo-400 hover:bg-white/5 z-1"
                    >
                      Profil
                    </Link>
                    <Link
                    onClick={() => setMobileMenuOpen(false)}
                      to="/search"
                      className="block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-indigo-400 hover:bg-white/5 z-1"
                    >
                      Recherche
                    </Link>
                    <Link
                    onClick={() => setMobileMenuOpen(false)}
                to="/historique"
                className="block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-indigo-400 hover:bg-white/5 z-1"
              >
                Historique
              </Link>
                  </>
                ) : (
                  <Link
                  onClick={() => setMobileMenuOpen(false)}
                    to="/auth"
                    className="block rounded-lg px-3 py-2.5 text-base font-semibold leading-7 text-white hover:bg-white/5 z-1"
                  >
                    Connexion
                  </Link>
                )}
              </div>
            </div>
          </div>
        </DialogPanel>
      </Dialog>
    </>
  )
}
