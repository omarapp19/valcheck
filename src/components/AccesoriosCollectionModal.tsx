import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Gift, Sparkles } from "lucide-react";
import fondoVerdeLazo from "@/assets/navidad/fondo-verde-lazo.png";
import fondoRojoOndas from "@/assets/navidad/fondo-rojo-ondas.png";
import fondoRosaRayas from "@/assets/navidad/fondo-rosa-rayas.png";
import stickerFelizNavidad from "@/assets/navidad/sticker-esfera-feliz-navidad.png";
import stickerArbol from "@/assets/navidad/sticker-arbol.png";
import stickerRegaloRosa from "@/assets/navidad/sticker-regalo-rosa.png";
import { SnowCap, SnowMound } from "@/components/ChristmasSnow";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const SESSION_KEY = "valcheck_accesorios_navidad_seen_v1";

export function AccesoriosCollectionModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem(SESSION_KEY);
      if (!seen) {
        const timer = window.setTimeout(() => {
          setOpen(true);
        }, 250);
        return () => window.clearTimeout(timer);
      }
    } catch {
      setOpen(true);
    }
  }, []);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* ignore */
      }
    }
  };

  const closeModal = () => handleOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        style={{ backgroundImage: `url(${fondoVerdeLazo})` }}
        className="w-[calc(100%-2rem)] max-w-lg overflow-visible rounded-[2rem] border-3 border-[#fff0a0]/80 bg-cover bg-center p-4 sm:p-6 shadow-2xl [&>button]:right-3 [&>button]:top-3 [&>button]:z-30 [&>button]:rounded-full [&>button]:bg-[#faf6ed] [&>button]:p-1.5 [&>button]:text-[#3f170d] [&>button]:opacity-100 [&>button]:shadow-md [&>button]:hover:bg-[#fff0a0]"
      >
        {/* Stickers navideños decorativos */}
        <SnowMound className="absolute -top-4 right-14 z-20 h-6 w-20" />
        <img
          src={stickerFelizNavidad}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -left-5 -top-7 sm:-left-7 sm:-top-8 z-20 w-20 sm:w-24 -rotate-12 drop-shadow-xl"
        />
        <img
          src={stickerArbol}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-4 -bottom-6 sm:-right-7 sm:-bottom-7 z-20 w-20 sm:w-24 rotate-6 drop-shadow-xl"
        />
        <img
          src={stickerRegaloRosa}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none hidden sm:block absolute -left-5 -bottom-4 z-20 w-16 -rotate-6 drop-shadow-lg"
        />

        {/* Tarjeta editorial interior con nieve */}
        <div className="relative overflow-hidden rounded-[1.5rem] border-2 border-[#3f170d]/20 bg-[#faf6ed]/97 shadow-xl">
          {/* Nieve acumulada en el borde superior */}
          <SnowCap className="absolute inset-x-0 top-0 z-10 h-3.5 w-full opacity-95" />

          {/* Cinta decorativa superior */}
          <div
            style={{ backgroundImage: `url(${fondoRojoOndas})` }}
            className="h-4 w-full bg-cover bg-center border-b border-[#3f170d]/15"
          />

          <div className="px-5 pt-7 pb-6 sm:px-8 sm:pt-8 sm:pb-7 space-y-4">
            <DialogHeader className="text-center sm:text-left space-y-2.5">
              <div className="flex justify-center sm:justify-start">
                <span
                  style={{ backgroundImage: `url(${fondoRosaRayas})` }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#3f170d]/25 bg-cover bg-center px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#3f170d] shadow-xs"
                >
                  <Sparkles className="size-3.5 text-[#88261e]" />
                  Edición Navidad · Nueva Colección
                </span>
              </div>

              <DialogTitle className="font-display text-2xl sm:text-3xl font-semibold leading-tight text-[#3f170d]">
                ¡Llegó la colección navideña de{" "}
                <span className="relative inline-block">
                  accesorios
                  <span className="absolute inset-x-0 bottom-0.5 -z-10 h-2.5 bg-[#fff0a0] rounded-sm" />
                </span>
                !
              </DialogTitle>

              <DialogDescription className="text-sm sm:text-base text-[#3f170d]/80 leading-relaxed">
                Brilla en estas fiestas con nuestros nuevos collares, aretes, pulseras, anillos y
                relojes en acero inoxidable. Piezas especiales listas para regalar o regalarte.
              </DialogDescription>
            </DialogHeader>

            {/* Etiquetas destacadas */}
            <div className="flex flex-wrap justify-center sm:justify-start gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#3f170d]/20 bg-white/85 px-3 py-1 text-xs font-semibold text-[#3f170d]">
                <Gift className="size-3 text-[#88261e]" />
                Ideal para regalar
              </span>
              <span className="rounded-full border border-[#3f170d]/20 bg-white/85 px-3 py-1 text-xs font-semibold text-[#3f170d]">
                Acero inoxidable
              </span>
              <span className="rounded-full border border-[#3f170d]/20 bg-white/85 px-3 py-1 text-xs font-semibold text-[#3f170d]">
                Piezas limitadas
              </span>
            </div>

            {/* Botones de acción */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2 pr-0 sm:pr-8">
              <Link
                to="/tienda"
                onClick={closeModal}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#88261e] px-6 py-3 text-xs sm:text-sm font-bold text-[#fff0a0] shadow-md transition-all hover:bg-[#6f1d16] hover:scale-[1.02] active:scale-95"
              >
                <span>Explorar colección</span>
                <ArrowRight className="size-4" />
              </Link>
              <button
                type="button"
                onClick={closeModal}
                className="inline-flex items-center justify-center rounded-full border-2 border-[#3f170d] bg-white/80 px-5 py-3 text-xs sm:text-sm font-bold text-[#3f170d] transition-colors hover:bg-[#fff0a0]/60 cursor-pointer"
              >
                Ver destacados
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
