import { useEffect, useState } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatPrice,
  SandalProduct,
} from '../data/sandals';
import { ProductImage } from './ProductImage';

interface ProductModalProps {
  product: SandalProduct | null;
  onClose: () => void;
  onAddToCart: (product: SandalProduct, size: number, quantity: number) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<number>(37);
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (product) {
      setSelectedSize(
        product.sizes.includes(37) ? 37 : product.sizes[0]
      );
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const inquiryUrl = buildWhatsAppUrl(
    `¡Hola Soleil Store! Quisiera más información sobre la sandalia "${product.name}" en color ${product.colorName}, talla ${selectedSize}.`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F102E]/45 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-[#EFE6F2]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalles del producto"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#23142E] border border-[#E9DDF0] hover:bg-[#FAF6FB] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E22CE]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 items-stretch">
          <div className="bg-[#F7F3F6] flex items-center justify-center min-h-[280px] md:min-h-[460px]">
            <ProductImage
              src={product.image}
              alt={`${product.name} - ${product.colorName}`}
              title={product.name}
              className="w-full h-full object-cover aspect-[4/3] md:aspect-auto"
            />
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#6E5A7B]">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: product.colorHex }}
                  />
                  {product.colorName}
                </span>
              </div>

              <h2
                id="product-modal-title"
                className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#23142E]"
              >
                {product.name}
              </h2>

              <div className="mt-3 flex items-baseline gap-3 tabular-nums">
                <span className="text-2xl font-bold text-[#6B21A8]">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-base text-[#8C7A99] line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
                {product.discountPercent && (
                  <span className="text-xs font-semibold text-[#BE185D]">
                    Ahorra {product.discountPercent}%
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#4B3957]">
                {product.description}
              </p>

              <dl className="mt-5 grid grid-cols-1 gap-2.5 border-t border-b border-[#EFE6F2] py-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6E5A7B]">Material</dt>
                  <dd className="text-right font-medium text-[#23142E]">
                    {product.material}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6E5A7B]">Altura</dt>
                  <dd className="text-right font-medium text-[#23142E]">
                    {product.heelHeight}
                  </dd>
                </div>
              </dl>

              <div className="mt-5">
                <div className="flex items-center justify-between text-sm mb-2.5">
                  <span className="font-medium text-[#23142E]">
                    Selecciona tu talla (EU)
                  </span>
                  <span className="text-xs text-[#6E5A7B]">
                    Talla elegida: {selectedSize}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`h-10 min-w-[44px] px-3 rounded-lg text-sm font-medium tabular-nums transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E22CE] ${
                          isSelected
                            ? 'bg-[#5B21B6] text-white'
                            : 'bg-[#FAF6FB] text-[#23142E] border border-[#E9DDF0] hover:border-[#C084FC]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-sm font-medium text-[#23142E]">
                  Cantidad
                </span>
                <div className="inline-flex items-center rounded-lg border border-[#E9DDF0] bg-[#FAF6FB]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Disminuir cantidad"
                    className="h-10 w-10 inline-flex items-center justify-center text-[#23142E] hover:text-[#6B21A8] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-9 text-center text-sm font-semibold tabular-nums text-[#23142E]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Aumentar cantidad"
                    className="h-10 w-10 inline-flex items-center justify-center text-[#23142E] hover:text-[#6B21A8] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedSize, quantity);
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#DB2777] px-5 py-3 text-sm font-semibold text-white hover:bg-[#BE185D] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DB2777]"
              >
                <ShoppingBag className="h-4 w-4" />
                Agregar al carrito
              </button>
              <a
                href={inquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8B4FE] bg-[#FAF6FB] px-4 py-3 text-sm font-semibold text-[#5B21B6] hover:bg-[#F3E8FF] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                Consultar
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
