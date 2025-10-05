import { Link } from "react-router-dom"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faLinkedin } from "@fortawesome/free-brands-svg-icons"

export default function Footer() {
  return (
    <footer className="bg-gray-900 border-t border-gray-800">
      <div className="mx-auto max-w-7xl px-6 py-12 md:flex md:items-center md:justify-between lg:px-8">
        
        <div className="flex flex-col md:flex-row md:items-center md:gap-6 text-gray-400 text-sm">
          <p className="text-indigo-500 font-leckerli hover:text-indigo-400 text-lg cursor-pointer">MaRecherche</p>
          <Link to="/mentions-legales" className="hover:text-indigo-400">
            Mentions légales
          </Link>
          <Link to="/contact" className="hover:text-indigo-400">
            Contact
          </Link>
        </div>

        <div className="mt-6 md:mt-0 flex justify-center">
          <a
            href="https://www.linkedin.com"
            target="_blank"
            rel="noreferrer"
            className="text-gray-400 hover:text-indigo-400"
          >
            <FontAwesomeIcon icon={faLinkedin} className="h-6 w-6" />
          </a>
        </div>
      </div>

      <div className="border-t border-gray-800 py-6">
        <p className="text-center text-xs text-gray-500">
          © 2025 MaRecherche. Tous droits réservés.
        </p>
      </div>
    </footer>
  )
}
