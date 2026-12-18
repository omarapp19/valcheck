import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { productos, isProductoDisponible, type Producto } from "./products";
import { getLiveCatalogProducts, isLiveCatalogSynced, useOptionalAdminStore } from "./admin-store";
import { toast } from "sonner";

export interface CartItem {
  producto: Producto;
  cantidad: number;
}

interface StoredCartEntry {
  id: string;
  cantidad: number;
}

interface CartContextValue {
  items: CartItem[];
  agregar: (id: string, options?: { openCart?: boolean; notify?: boolean }) => void;
  quitar: (id: string) => void;
  cambiarCantidad: (id: string, cantidad: number) => void;
  vaciar: () => void;
  totalUSD: number;
  totalItems: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  abrirCarrito: () => void;
  cerrarCarrito: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "valcheck-cart";

function obtenerCatalogoDisponible(adminProds?: Producto[]): Producto[] {
  const map = new Map<string, Producto>();
  let deletedIds = new Set<string>();

  if (typeof window !== "undefined") {
    try {
      const rawDel = localStorage.getItem("valcheck_deleted_product_ids_v2");
      if (rawDel) deletedIds = new Set<string>(JSON.parse(rawDel));
    } catch {
      /* ignore */
    }
  }

  // 1. Catálogo base estático
  for (const p of productos) {
    if (!deletedIds.has(p.id)) map.set(p.id, p);
  }

  // 2. Respaldo en localStorage
  if (typeof window !== "undefined") {
    try {
      const raw =
        localStorage.getItem("valcheck_catalog_products_v4") ||
        localStorage.getItem("valcheck_catalog_products");
      if (raw) {
        const parsed: Producto[] = JSON.parse(raw);
        for (const p of parsed) {
          if (!deletedIds.has(p.id)) map.set(p.id, p);
        }
      }
    } catch {
      /* ignore */
    }
  }

  // 3. Caché en memoria viva (incluye productos consultados directamente en /producto/$id)
  for (const p of getLiveCatalogProducts()) {
    if (!deletedIds.has(p.id)) map.set(p.id, p);
  }

  // 4. Estado reactivo de AdminStore (catálogo completo de Supabase, incluyendo imágenes Base64)
  if (adminProds) {
    for (const p of adminProds) {
      if (!deletedIds.has(p.id)) map.set(p.id, p);
    }
  }

  return Array.from(map.values());
}

export function CartProvider({ children }: { children: ReactNode }) {
  const adminStore = useOptionalAdminStore();
  const adminProds = adminStore?.productos;

  const [entries, setEntries] = useState<StoredCartEntry[]>([]);
  const [cachedProducts, setCachedProducts] = useState<Record<string, Producto>>({});
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Restaurar entradas guardadas del carrito al montar en el cliente
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: StoredCartEntry[] = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setEntries(
            parsed.filter(
              (e) => e && typeof e.id === "string" && typeof e.cantidad === "number" && e.cantidad > 0
            )
          );
        }
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  // Limpiar entradas de productos eliminados una vez que el catálogo remoto ya sincronizó
  useEffect(() => {
    if (!hydrated || !isLiveCatalogSynced()) return;
    const catalogo = obtenerCatalogoDisponible(adminProds);
    const validIds = new Set(catalogo.map((p) => p.id));
    setEntries((prev) => {
      const filtered = prev.filter((e) => validIds.has(e.id) || Boolean(cachedProducts[e.id]));
      return filtered.length === prev.length ? prev : filtered;
    });
  }, [adminProds, hydrated, cachedProducts]);

  // Persistir entradas en localStorage sin borrar IDs pendientes de sincronizar con Supabase
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      /* ignore */
    }
  }, [entries, hydrated]);

  // Resolver CartItem[] reactivamente combinando entradas y el catálogo actualizado
  const items: CartItem[] = useMemo(() => {
    const catalogo = obtenerCatalogoDisponible(adminProds);
    const byId = new Map(catalogo.map((p) => [p.id, p]));
    return entries
      .map((entry) => {
        const producto = byId.get(entry.id) ?? cachedProducts[entry.id];
        return producto ? { producto, cantidad: entry.cantidad } : null;
      })
      .filter((i): i is CartItem => i !== null);
  }, [entries, adminProds, cachedProducts]);

  const abrirCarrito = () => setIsOpen(true);
  const cerrarCarrito = () => setIsOpen(false);

  const agregar = (id: string, options?: { openCart?: boolean; notify?: boolean }) => {
    const catalogo = obtenerCatalogoDisponible(adminProds);
    const producto = catalogo.find((p) => p.id === id) ?? cachedProducts[id];
    if (!producto) return;

    if (!isProductoDisponible(producto)) {
      toast.error("Este producto está agotado o no está disponible actualmente.");
      return;
    }

    const maxStock = producto.stock ?? 10;
    const currentEntry = entries.find((e) => e.id === id);
    if (currentEntry && currentEntry.cantidad >= maxStock) {
      toast.warning(`Solo hay ${maxStock} unidades disponibles en stock.`);
      return;
    }

    setCachedProducts((prev) => (prev[id] ? prev : { ...prev, [id]: producto }));

    setEntries((prev) => {
      const existing = prev.find((e) => e.id === id);
      if (existing) {
        if (existing.cantidad >= maxStock) {
          toast.warning(`Solo hay ${maxStock} unidades disponibles en stock.`);
          return prev;
        }
        return prev.map((e) => (e.id === id ? { ...e, cantidad: e.cantidad + 1 } : e));
      }
      return [...prev, { id, cantidad: 1 }];
    });

    // Por defecto NO se abre el panel desplegable
    if (options?.openCart === true) {
      setIsOpen(true);
    }

    if (options?.notify ?? true) {
      toast.success(producto.nombre, {
        description: "Agregado al carrito",
        duration: 2500,
        action: {
          label: "Ver bolsa",
          onClick: () => setIsOpen(true),
        },
      });
    }
  };

  const quitar = (id: string) => setEntries((prev) => prev.filter((e) => e.id !== id));

  const cambiarCantidad = (id: string, cantidad: number) => {
    if (cantidad <= 0) return quitar(id);
    const catalogo = obtenerCatalogoDisponible(adminProds);
    const producto = catalogo.find((p) => p.id === id) ?? cachedProducts[id];
    const maxStock = producto?.stock ?? 10;
    const finalCantidad = Math.min(cantidad, maxStock);
    if (cantidad > maxStock) {
      toast.warning(`Solo hay ${maxStock} unidades disponibles en stock.`);
    }
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, cantidad: finalCantidad } : e)));
  };

  const vaciar = () => setEntries([]);

  const totalUSD = items.reduce((s, i) => s + i.producto.precioUSD * i.cantidad, 0);
  const totalItems = items.reduce((s, i) => s + i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        agregar,
        quitar,
        cambiarCantidad,
        vaciar,
        totalUSD,
        totalItems,
        isOpen,
        setIsOpen,
        abrirCarrito,
        cerrarCarrito,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
