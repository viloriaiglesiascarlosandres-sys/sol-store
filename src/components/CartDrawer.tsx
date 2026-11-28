import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildWhatsAppOrderText,
  buildWhatsAppUrl,
  CartItem,
  FLAT_SHIPPING_COST,
  formatPrice,
  FREE_SHIPPING_THRESHOLD,
} from '../data/sandals';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, size: number, delta: number) => void;
  onRemoveItem: (productId: string, size: number) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const savings = items.reduce((sum, item) => {
    if (!item.product.originalPrice) return sum;
    return (
      sum + (item.product.originalPrice - item.product.price) * item.quantity
    );
  }, 0);
  const shipping =
    items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : FLAT_SHIPPING_COST;
  const total = subtotal + shipping;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );

  const orderText = buildWhatsAppOrderText(
    items,
    subtotal,
    shipping,
    total,
    customerName,
    customerCity
  );
  const whatsappUrl = buildWhatsAppUrl(orderText);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(orderText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1F102E]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-[#EFE6F2]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#EFE6F2] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#6B21A8]" />
            <h2
              id="cart-drawer-title"
              className="font-display text-xl font-semibold text-[#23142E]"
            >
              Tu Carrito ({totalUnits})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar carrito"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#4B3957] hover:bg-[#FAF6FB] hover:text-[#23142E] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-[#EFE6F2] bg-[#FAF6FB] px-6 py-2.5 text-xs text-[#4B3957]">
            {remainingForFreeShipping === 0 ? (
              <span className="font-medium text-[#6B21A8]">
                Tu pedido califica para envío gratis.
              </span>
            ) : (
              <span>
                Agrega{' '}
                <strong className="font-semibold tabular-nums text-[#23142E]">
                  {formatPrice(remainingForFreeShipping)}
                </strong>{' '}
                más para obtener envío gratis.
              </span>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF6FB] text-[#86198F] border border-[#EFE6F2]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="font-display text-lg font-semibold text-[#23142E]">
                Tu carrito está vacío
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#6E5A7B]">
                Explora nuestras sandalias casuales, elegantes y deportivas para
                encontrar tu próximo par favorito.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-xl bg-[#5B21B6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4C1D95] transition-colors cursor-pointer"
              >
                Ver catálogo
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.size}`}
                  className="flex gap-4 border-b border-[#F3ECF6] pb-4"
                >
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F7F3F6] border border-[#EFE6F2]">
                    <ProductImage
                      src={item.product.image}
                      alt={item.product.name}
                      title={item.product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-[#23142E]">
                          {item.product.name}
                        </h3>
                        <p className="text-xs text-[#6E5A7B]">
                          {item.product.colorName} · Talla {item.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onRemoveItem(item.product.id, item.size)
                        }
                        aria-label={`Quitar ${item.product.name} talla ${item.size}`}
                        className="p-1.5 text-[#8C7A99] hover:text-[#BE185D] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-[#E9DDF0] bg-[#FAF6FB]">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.size, -1)
                          }
                          aria-label="Restar una unidad"
                          className="h-8 w-8 inline-flex items-center justify-center text-[#23142E] hover:text-[#6B21A8] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#23142E]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.size, 1)
                          }
                          aria-label="Sumar una unidad"
                          className="h-8 w-8 inline-flex items-center justify-center text-[#23142E] hover:text-[#6B21A8] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-[#23142E]">
                        {formatPrice(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-2 space-y-3">
                <p className="text-xs font-medium uppercase tracking-wider text-[#6E5A7B]">
                  Datos opcionales para tu pedido
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Tu nombre"
                    aria-label="Tu nombre"
                    className="w-full rounded-xl border border-[#E9DDF0] bg-[#FAF6FB] px-3.5 py-2.5 text-sm text-[#23142E] placeholder:text-[#8C7A99] focus:border-[#7E22CE] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    placeholder="Ciudad o dirección de entrega"
                    aria-label="Ciudad o dirección de entrega"
                    className="w-full rounded-xl border border-[#E9DDF0] bg-[#FAF6FB] px-3.5 py-2.5 text-sm text-[#23142E] placeholder:text-[#8C7A99] focus:border-[#7E22CE] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#EFE6F2] bg-[#FAF6FB] px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#4B3957]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium">
                  {formatPrice(subtotal)}
                </span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-[#BE185D]">
                  <span>Ahorro en ofertas</span>
                  <span className="tabular-nums font-medium">
                    -{formatPrice(savings)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#4B3957]">
                <span>Envío</span>
                <span className="tabular-nums font-medium">
                  {shipping === 0 ? 'Gratis' : formatPrice(shipping)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E9DDF0] pt-2.5 text-base font-bold text-[#23142E]">
                <span>Total</span>
                <span className="tabular-nums text-lg text-[#5B21B6]">
                  {formatPrice(total)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DB2777] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#BE185D] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                Realizar pedido por WhatsApp
              </a>
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B21B6] hover:text-[#4C1D95] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Resumen copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copiar resumen del pedido
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-medium text-[#6E5A7B] hover:text-[#BE185D] cursor-pointer"
                >
                  Vaciar carrito
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
