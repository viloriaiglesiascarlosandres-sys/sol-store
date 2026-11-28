import { useEffect, useMemo, useState } from 'react';
import {
  Instagram,
  Menu,
  MessageCircle,
  Search,
  Share2,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { ProductImage } from './components/ProductImage';
import { ProductModal } from './components/ProductModal';
import {
  buildWhatsAppUrl,
  CartItem,
  formatPrice,
  HERO_IMAGE,
  PriceRangeKey,
  SandalCategory,
  SandalProduct,
  SANDALS,
} from './data/sandals';

const CATEGORIES: Array<'Todas' | SandalCategory> = [
  'Todas',
  'Casuales',
  'Elegantes',
  'Deportivas',
];

const PRICE_OPTIONS: Array<{ value: PriceRangeKey; label: string }> = [
  { value: 'all', label: 'Todos los precios' },
  { value: 'under-55', label: 'Hasta $55' },
  { value: '55-70', label: '$55 – $70' },
  { value: 'over-70', label: 'Más de $70' },
];

const CART_STORAGE_KEY = 'soleil_store_cart_v1';

export default function App() {
  const [showPromoBanner, setShowPromoBanner] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'Todas' | SandalCategory
  >('Todas');
  const [priceRange, setPriceRange] = useState<PriceRangeKey>('all');
  const [onlyOffers, setOnlyOffers] = useState(false);

  const [activeProduct, setActiveProduct] = useState<SandalProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as CartItem[];
      }
    } catch {
      // Ignore storage read errors in restricted environments
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage write errors
    }
  }, [cart]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const filteredSandals = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return SANDALS.filter((sandal) => {
      if (selectedCategory !== 'Todas' && sandal.category !== selectedCategory) {
        return false;
      }
      if (onlyOffers && !sandal.isOffer) {
        return false;
      }
      if (priceRange === 'under-55' && sandal.price > 55) {
        return false;
      }
      if (
        priceRange === '55-70' &&
        (sandal.price < 55 || sandal.price > 70)
      ) {
        return false;
      }
      if (priceRange === 'over-70' && sandal.price <= 70) {
        return false;
      }
      if (query) {
        const haystack =
          `${sandal.name} ${sandal.category} ${sandal.colorName} ${sandal.material} ${sandal.description}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [searchQuery, selectedCategory, priceRange, onlyOffers]);

  const offersCount = useMemo(
    () => SANDALS.filter((s) => s.isOffer).length,
    []
  );

  const handleAddToCart = (
    product: SandalProduct,
    size: number,
    quantity = 1
  ) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.size === size
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { product, size, quantity }];
    });
    setToastMessage(`${product.name} (Talla ${size}) agregada al carrito`);
  };

  const handleUpdateQuantity = (
    productId: string,
    size: number,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, size: number) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.size === size)
      )
    );
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Todas');
    setPriceRange('all');
    setOnlyOffers(false);
  };

  const jumpToOffers = () => {
    setSelectedCategory('Todas');
    setPriceRange('all');
    setSearchQuery('');
    setOnlyOffers(true);
    setMobileMenuOpen(false);
    document.getElementById('ofertas')?.scrollIntoView({ behavior: 'smooth' });
  };

  const jumpToCatalogWithCategory = (category: 'Todas' | SandalCategory) => {
    setSelectedCategory(category);
    setOnlyOffers(false);
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  };

  const directWhatsAppUrl = buildWhatsAppUrl(
    '¡Hola Soleil Store! Me gustaría recibir asesoría para elegir mis sandalias.'
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'Todas' ||
    priceRange !== 'all' ||
    onlyOffers;

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBFC] text-[#23142E]">
      {showPromoBanner && (
        <div className="bg-[#4C1D95] text-white text-xs h-9 px-4 flex items-center justify-center relative">
          <p className="truncate pr-8 text-center font-medium">
            Envío gratis en pedidos desde $80 · Hasta 25% de descuento en
            sandalias seleccionadas
          </p>
          <button
            type="button"
            onClick={() => setShowPromoBanner(false)}
            aria-label="Cerrar aviso promocional"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-[#EFE6F2] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#inicio"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#23142E] whitespace-nowrap shrink-0"
          >
            Soleil Store
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4B3957]"
          >
            <a
              href="#inicio"
              className="hover:text-[#DB2777] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Inicio
            </a>
            <a
              href="#catalogo"
              onClick={() => setOnlyOffers(false)}
              className="hover:text-[#DB2777] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Catálogo
            </a>
            <a
              href="#ofertas"
              onClick={(e) => {
                e.preventDefault();
                jumpToOffers();
              }}
              className="hover:text-[#DB2777] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Ofertas
            </a>
            <a
              href="#nosotros"
              className="hover:text-[#DB2777] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Nosotros
            </a>
            <a
              href="#contacto"
              className="hover:text-[#DB2777] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Contacto
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5B21B6] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#4C1D95] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B21B6]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="tabular-nums">Carrito ({totalCartItems})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E9DDF0] text-[#23142E] hover:bg-[#FAF6FB] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Navegación móvil"
            className="md:hidden border-t border-[#EFE6F2] bg-white px-4 py-3 flex flex-col gap-1"
          >
            <a
              href="#inicio"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#23142E] hover:bg-[#FAF6FB]"
            >
              Inicio
            </a>
            <a
              href="#catalogo"
              onClick={() => {
                setOnlyOffers(false);
                setMobileMenuOpen(false);
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#23142E] hover:bg-[#FAF6FB]"
            >
              Catálogo
            </a>
            <a
              href="#ofertas"
              onClick={(e) => {
                e.preventDefault();
                jumpToOffers();
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#BE185D] hover:bg-[#FAF6FB]"
            >
              Ofertas Especiales
            </a>
            <a
              href="#nosotros"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#23142E] hover:bg-[#FAF6FB]"
            >
              Sobre Nosotros
            </a>
            <a
              href="#contacto"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#23142E] hover:bg-[#FAF6FB]"
            >
              Contacto
            </a>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* Section 1: Inicio (Hero Split) */}
        <section
          id="inicio"
          className="border-b border-[#EFE6F2] bg-gradient-to-b from-white to-[#FAF6FB]"
        >
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-center">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#86198F]">
                  Colección Primavera · Verano
                </p>
                <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.1] font-semibold tracking-tight text-[#23142E]">
                  Pasos luminosos con elegancia en cada detalle
                </h1>
                <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#4B3957] max-w-xl">
                  Sandalias femeninas diseñadas para acompañar tu ritmo diario
                  con suavidad y estilo. Explora nuestras líneas casuales,
                  elegantes y deportivas en tonos rosados, blancos y morados.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#catalogo"
                    onClick={() => setOnlyOffers(false)}
                    className="inline-flex items-center justify-center rounded-xl bg-[#DB2777] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#BE185D] transition-colors whitespace-nowrap"
                  >
                    Explorar catálogo
                  </a>
                  <button
                    type="button"
                    onClick={jumpToOffers}
                    className="inline-flex items-center justify-center rounded-xl border border-[#D8B4FE] bg-white px-5 py-3.5 text-sm font-semibold text-[#5B21B6] hover:bg-[#F5EEFD] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Ver ofertas (-25%)
                  </button>
                </div>

                <div className="mt-10 pt-6 border-t border-[#EAE0EE] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#6E5A7B]">
                  <button
                    type="button"
                    onClick={() => jumpToCatalogWithCategory('Casuales')}
                    className="hover:text-[#5B21B6] transition-colors cursor-pointer"
                  >
                    Casuales · 2 estilos
                  </button>
                  <span aria-hidden="true">/</span>
                  <button
                    type="button"
                    onClick={() => jumpToCatalogWithCategory('Elegantes')}
                    className="hover:text-[#5B21B6] transition-colors cursor-pointer"
                  >
                    Elegantes · 2 estilos
                  </button>
                  <span aria-hidden="true">/</span>
                  <button
                    type="button"
                    onClick={() => jumpToCatalogWithCategory('Deportivas')}
                    className="hover:text-[#5B21B6] transition-colors cursor-pointer"
                  >
                    Deportivas · 2 estilos
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7">
                <button
                  type="button"
                  onClick={() => setActiveProduct(SANDALS[0])}
                  aria-label="Ver detalles de Soleil Perla Rosa"
                  className="group relative block h-full min-h-[260px] sm:min-h-[380px] lg:min-h-[460px] w-full overflow-hidden rounded-2xl border border-[#EFE6F2] bg-[#F7F3F6] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E22CE]"
                >
                  <ProductImage
                    src={HERO_IMAGE}
                    alt="Sandalia Soleil Perla Rosa en satén rosado sobre piedra travertino"
                    title="Soleil Perla Rosa"
                    className="h-full w-full lg:h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F102E]/75 via-[#1F102E]/30 to-transparent p-5 sm:p-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-[#FCE7F3]">
                        Edición destacada · Elegantes
                      </p>
                      <p className="mt-0.5 font-display text-lg sm:text-xl font-semibold text-white">
                        Soleil Perla Rosa — {formatPrice(68)}
                      </p>
                    </div>
                    <span className="hidden sm:inline-flex rounded-lg bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#23142E] whitespace-nowrap">
                      Ver detalles
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Ofertas Especiales, Categorías y Catálogo */}
        <section id="catalogo" className="py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Ofertas Banner Anchor */}
            <div
              id="ofertas"
              className="mb-10 rounded-2xl border border-[#F3D5E8] bg-gradient-to-r from-[#FDF2F8] via-white to-[#F5F0FF] p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#BE185D]">
                  Promociones de temporada
                </p>
                <h2 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#23142E]">
                  Hasta 25% de descuento en modelos seleccionados
                </h2>
                <p className="mt-1 text-sm text-[#4B3957]">
                  Aplica automáticamente en tu carrito para Soleil Perla Rosa,
                  Alba Lavanda y Senda Rosa.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOnlyOffers((prev) => !prev)}
                className={`inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  onlyOffers
                    ? 'bg-[#5B21B6] text-white hover:bg-[#4C1D95]'
                    : 'bg-white text-[#BE185D] border border-[#F3C6DE] hover:bg-[#FCE7F3]'
                }`}
              >
                {onlyOffers
                  ? 'Mostrando solo ofertas · Ver todas'
                  : `Ver ofertas especiales (${offersCount})`}
              </button>
            </div>

            {/* Catalog Header & Filters */}
            <div className="flex flex-col gap-6 border-b border-[#EFE6F2] pb-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#23142E]">
                    {onlyOffers ? 'Ofertas en Sandalias' : 'Nuestro Catálogo'}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#6E5A7B]">
                    Elige entre estilos casuales, elegantes y deportivos o filtra
                    según tu presupuesto.
                  </p>
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-80">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C7A99]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar sandalia, color o estilo..."
                    aria-label="Buscar productos"
                    className="w-full rounded-xl border border-[#E9DDF0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#23142E] placeholder:text-[#8C7A99] focus:border-[#7E22CE] focus:outline-none"
                  />
                </div>
              </div>

              {/* Category Tabs & Price Filter */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div
                  role="tablist"
                  aria-label="Filtrar por categoría"
                  className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F5EFF8] p-1 w-fit"
                >
                  {CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedCategory(category)}
                        className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-white text-[#5B21B6] shadow-xs font-semibold'
                            : 'text-[#4B3957] hover:text-[#23142E]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#4B3957]">
                    <SlidersHorizontal
                      className="h-4 w-4 text-[#6B21A8]"
                      aria-hidden="true"
                    />
                    <span className="whitespace-nowrap">Precio:</span>
                    <select
                      value={priceRange}
                      onChange={(e) =>
                        setPriceRange(e.target.value as PriceRangeKey)
                      }
                      aria-label="Filtrar por precio"
                      className="rounded-xl border border-[#E9DDF0] bg-white px-3 py-2 text-xs sm:text-sm font-medium text-[#23142E] focus:border-[#7E22CE] focus:outline-none cursor-pointer"
                    >
                      {PRICE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-xs sm:text-sm font-medium text-[#BE185D] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      Limpiar filtros
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Product Grid */}
            {filteredSandals.length === 0 ? (
              <div className="mt-12 rounded-2xl border border-[#EFE6F2] bg-white p-12 text-center">
                <p className="font-display text-xl font-semibold text-[#23142E]">
                  No encontramos sandalias con esos filtros
                </p>
                <p className="mt-2 text-sm text-[#6E5A7B]">
                  Prueba otra palabra clave o amplía el rango de precio para ver
                  toda la colección.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-6 rounded-xl bg-[#5B21B6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4C1D95] transition-colors cursor-pointer"
                >
                  Mostrar todo el catálogo
                </button>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {filteredSandals.map((sandal) => (
                  <article
                    key={sandal.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#EFE6F2] bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveProduct(sandal)}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7F3F6] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E22CE]"
                    >
                      <ProductImage
                        src={sandal.image}
                        alt={`${sandal.name} - ${sandal.colorName}`}
                        title={sandal.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>

                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#6E5A7B]">
                          <span className="uppercase tracking-wider font-medium">
                            {sandal.category} · {sandal.colorName}
                          </span>
                          {sandal.discountPercent && (
                            <span className="font-semibold text-[#BE185D] whitespace-nowrap">
                              -{sandal.discountPercent}%
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveProduct(sandal)}
                          className="mt-1.5 text-left cursor-pointer"
                        >
                          <h3 className="font-display text-lg font-semibold text-[#23142E] group-hover:text-[#5B21B6] transition-colors">
                            {sandal.name}
                          </h3>
                        </button>

                        <p className="mt-1.5 text-xs text-[#6E5A7B] line-clamp-2">
                          {sandal.material}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#F3ECF6] flex items-center justify-between gap-3">
                        <div className="flex items-baseline gap-2 tabular-nums">
                          <span className="text-base font-bold text-[#5B21B6]">
                            {formatPrice(sandal.price)}
                          </span>
                          {sandal.originalPrice && (
                            <span className="text-xs text-[#8C7A99] line-through">
                              {formatPrice(sandal.originalPrice)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveProduct(sandal)}
                            className="rounded-lg border border-[#E9DDF0] px-3 py-2 text-xs font-semibold text-[#23142E] hover:bg-[#FAF6FB] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Detalles
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleAddToCart(
                                sandal,
                                sandal.sizes.includes(37)
                                  ? 37
                                  : sandal.sizes[0],
                                1
                              )
                            }
                            className="rounded-lg bg-[#DB2777] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#BE185D] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Agregar
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Section 3: Sobre Nosotros */}
        <section
          id="nosotros"
          className="border-y border-[#EFE6F2] bg-[#FAF6FB] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#86198F]">
                  Sobre Nosotros
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#23142E]">
                  Calzado femenino pensado para disfrutar cada paso
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-[#4B3957]">
                  En Soleil Store creemos que unas buenas sandalias combinan
                  ligereza, estética cuidada y versatilidad real. Nacimos con el
                  propósito de ofrecer diseños actuales para cada momento del
                  día: desde tardes relajadas y recorridos activos hasta
                  celebraciones inolvidables.
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-[#4B3957]">
                  Seleccionamos materiales suaves al tacto, hormas anatómicas y
                  una paleta luminosa en rosados, blancos y morados que realza
                  cualquier look.
                </p>
              </div>

              <div className="lg:col-span-7 divide-y divide-[#E5D7EC] border-t border-b border-[#E5D7EC]">
                <div className="py-5">
                  <h3 className="text-base font-semibold text-[#23142E]">
                    01. Diseño femenino y versátil
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B3957]">
                    Tres colecciones pensadas para tu ritmo: Casuales para el
                    día a día, Elegantes para ocasiones especiales y Deportivas
                    con soporte acolchado.
                  </p>
                </div>
                <div className="py-5">
                  <h3 className="text-base font-semibold text-[#23142E]">
                    02. Comodidad sin compromisos
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B3957]">
                    Plantillas suaves, correas ajustables y suelas ligeras que
                    cuidan tus pies desde la mañana hasta la noche.
                  </p>
                </div>
                <div className="py-5">
                  <h3 className="text-base font-semibold text-[#23142E]">
                    03. Atención cercana por WhatsApp
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B3957]">
                    Arma tu carrito en segundos y finaliza tu pedido directamente
                    por WhatsApp con asesoría de talla y envío rápido.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Section 4: Contacto & Footer */}
      <footer id="contacto" className="bg-white pt-14 pb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#EFE6F2]">
            <div className="md:col-span-5">
              <p className="font-display text-2xl font-bold text-[#23142E]">
                Soleil Store
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#4B3957] max-w-sm">
                ¿Tienes dudas sobre tu talla o deseas realizar un pedido
                personalizado? Escríbenos directo y te ayudamos al instante.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#DB2777] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE185D] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  Pedir o consultar por WhatsApp
                </a>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6E5A7B]">
                Explorar
              </p>
              <ul className="space-y-2 text-[#4B3957]">
                <li>
                  <a href="#inicio" className="hover:text-[#DB2777]">
                    Inicio
                  </a>
                </li>
                <li>
                  <a href="#catalogo" className="hover:text-[#DB2777]">
                    Catálogo de sandalias
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={jumpToOffers}
                    className="hover:text-[#DB2777] cursor-pointer"
                  >
                    Ofertas especiales
                  </button>
                </li>
                <li>
                  <a href="#nosotros" className="hover:text-[#DB2777]">
                    Sobre nosotros
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6E5A7B]">
                Contacto y Redes Sociales
              </p>
              <p className="text-[#4B3957]">
                WhatsApp: +57 300 123 4567 · hola@soleilstore.com
              </p>
              <p className="text-[#6E5A7B]">
                Atención: Lunes a Sábado · 9:00 a 19:00
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DDF0] px-3 py-2 text-xs font-semibold text-[#5B21B6] hover:bg-[#FAF6FB] transition-colors"
                >
                  <Instagram className="h-4 w-4" />
                  Instagram
                </a>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DDF0] px-3 py-2 text-xs font-semibold text-[#5B21B6] hover:bg-[#FAF6FB] transition-colors"
                >
                  <Share2 className="h-4 w-4" />
                  TikTok
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DDF0] px-3 py-2 text-xs font-semibold text-[#5B21B6] hover:bg-[#FAF6FB] transition-colors"
                >
                  <Share2 className="h-4 w-4" />
                  Facebook
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E5A7B]">
            <p>© 2026 Soleil Store. Todos los derechos reservados.</p>
            <p>Sandalias para mujer · Casuales, Elegantes y Deportivas</p>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Subtle Toast Feedback when adding items */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl bg-[#23142E] px-4 py-3 text-xs sm:text-sm font-medium text-white shadow-lg"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setCartOpen(true);
            }}
            className="font-semibold text-[#F9A8D4] hover:text-white underline underline-offset-2 cursor-pointer whitespace-nowrap"
          >
            Ver carrito
          </button>
        </div>
      )}
    </div>
  );
}
