import Link from "next/link";

import { categorias } from "../lib/categorias";
import CarritoBadge from "./CarritoBadge";
import MenuUsuario from "./MenuUsuario";

export default function Header() {
  return (
    <header className="bg-fondo-secundario sticky top-0 z-10 border-b border-white/10">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-y-2 px-4 py-4">
        <Link href="/" className="text-lg font-bold">
          Suplementos <span className="text-acento">FitStrong</span>
        </Link>

        <nav aria-label="Categorías">
          <ul className="flex flex-wrap gap-4 text-sm sm:gap-6">
            {Object.entries(categorias).map(([slug, { nombre }]) => (
              <li key={slug}>
                <Link
                  href={`/productos/${slug}`}
                  className="text-texto-secundario hover:text-acento transition-colors"
                >
                  {nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-4">
          <MenuUsuario/>
          <CarritoBadge/>
        </div>
      </div>
    </header>
  );
}
