import { useState, type ReactNode } from "react";
import { Banknote, Check, ChevronLeft, CreditCard, Landmark, MapPin, Tag, X } from "lucide-react";
import { checkoutTotals, findCoupon, money, type Coupon } from "@/lib/menu";

type Item = { key: string; name: string; detail: string; price: number; qty: number };
const STEPS = ["Carrito", "Entrega", "Pago", "Resumen"] as const;
const SLOTS = ["12:00 – 14:00", "14:00 – 16:00", "16:00 – 18:00", "18:00 – 20:00"];
const METHODS = [
  { id: "card", label: "Tarjeta de crédito o débito", icon: CreditCard },
  { id: "cash", label: "Efectivo al recibir", icon: Banknote },
  { id: "transfer", label: "Transferencia", icon: Landmark },
] as const;

function nextDays() {
  const fmt = new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short" });
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return i === 0 ? "Hoy" : i === 1 ? "Mañana" : fmt.format(d);
  });
}

export function Checkout({ items, cartList, onClose, onConfirmed }: {
  items: Item[]; cartList: ReactNode; onClose: () => void; onConfirmed: () => void;
}) {
  const [step, setStep] = useState(0);
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<Coupon | undefined>();
  const [couponError, setCouponError] = useState("");
  const [days] = useState(nextDays);
  const [day, setDay] = useState("Hoy");
  const [slot, setSlot] = useState(SLOTS[1] ?? "");
  const [address, setAddress] = useState("Av. Reforma 222, Col. Juárez, CDMX");
  const [method, setMethod] = useState<(typeof METHODS)[number]["id"]>("card");
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const t = checkoutTotals(items, coupon);

  const applyCoupon = () => {
    const c = findCoupon(code);
    setCoupon(c);
    setCouponError(c ? "" : "Este cupón no es válido");
  };
  const canNext = step === 0 ? items.length > 0 : step === 1 ? address.trim().length > 5 : true;

  if (done) {
    return (
      <div className="flex flex-col items-center px-6 py-14 text-center">
        <div className="relative grid size-28 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/30" />
          <span className="animate-in zoom-in-50 spin-in-12 relative grid size-28 place-items-center rounded-full bg-primary text-primary-foreground duration-700">
            <Check className="size-14" strokeWidth={3} />
          </span>
        </div>
        <h2 className="animate-in fade-in slide-in-from-bottom-4 mt-8 text-2xl font-bold delay-300 duration-700 fill-mode-both">¡Pedido confirmado!</h2>
        <p className="animate-in fade-in mt-2 text-muted-foreground delay-500 duration-700 fill-mode-both">
          Llega {day.toLowerCase()} entre {slot}. Te avisaremos cuando vaya en camino.
        </p>
        <button onClick={onConfirmed} className="mt-8 w-full rounded-2xl bg-primary py-4 font-bold text-primary-foreground">
          Ver mi pedido
        </button>
      </div>
    );
  }

  const pill = (on: boolean) =>
    `rounded-2xl border px-4 py-3 text-sm font-semibold transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between">
        {step > 0 ? (
          <button aria-label="Paso anterior" onClick={() => setStep(step - 1)} className="grid size-9 place-items-center rounded-full bg-muted">
            <ChevronLeft className="size-5" />
          </button>
        ) : <span className="size-9" />}
        <h2 className="text-xl font-semibold">{step === 0 ? "Tu carrito" : STEPS[step]}</h2>
        <button aria-label="Cerrar" onClick={onClose} className="grid size-9 place-items-center rounded-full bg-muted">
          <X className="size-5" />
        </button>
      </div>
      <ol className="mt-5 grid grid-cols-4 gap-2" aria-label="Pasos">
        {STEPS.map((s, i) => (
          <li key={s} className="text-center text-[11px] font-semibold">
            <span className={`mb-1 block h-1.5 rounded-full ${i <= step ? "bg-primary" : "bg-muted"}`} />
            <span className={i <= step ? "" : "text-muted-foreground"}>{s}</span>
          </li>
        ))}
      </ol>

      <div key={step} className="animate-in fade-in slide-in-from-right-4 mt-5 duration-300">
        {step === 0 && (
          <>
            {cartList}
            {items.length === 0 && <p className="py-6 text-center text-muted-foreground">Tu carrito está vacío</p>}
            {items.length > 0 && (
              <div className="mt-5">
                <label htmlFor="cupon" className="text-sm font-semibold">Cupón de descuento</label>
                <div className="mt-2 flex gap-2">
                  <div className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl bg-muted px-4">
                    <Tag className="size-4 shrink-0 text-muted-foreground" />
                    <input id="cupon" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Ej. CHIKI10"
                      className="min-w-0 flex-1 bg-transparent py-3 uppercase outline-hidden" />
                  </div>
                  <button onClick={applyCoupon} disabled={!code.trim()} className="shrink-0 rounded-2xl bg-secondary px-4 font-bold text-secondary-foreground disabled:opacity-50">
                    Aplicar
                  </button>
                </div>
                {coupon && (
                  <p className="mt-2 flex items-center justify-between text-sm font-semibold text-primary">
                    {coupon.code} · {coupon.label}
                    <button onClick={() => { setCoupon(undefined); setCode(""); }} className="text-xs text-muted-foreground underline">Quitar</button>
                  </p>
                )}
                {couponError && <p className="mt-2 text-sm text-destructive">{couponError}</p>}
              </div>
            )}
          </>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <p className="text-sm font-semibold">Fecha de entrega</p>
              <div className="no-scrollbar -mx-6 mt-2 flex gap-2 overflow-x-auto px-6">
                {days.map((d) => <button key={d} onClick={() => setDay(d)} className={`shrink-0 capitalize ${pill(day === d)}`}>{d}</button>)}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold">Horario</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {SLOTS.map((s) => <button key={s} onClick={() => setSlot(s)} className={pill(slot === s)}>{s}</button>)}
              </div>
            </div>
            <div>
              <label htmlFor="direccion" className="text-sm font-semibold">Dirección de entrega</label>
              <div className="mt-2 flex items-start gap-2 rounded-2xl bg-muted px-4 py-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <textarea id="direccion" rows={2} value={address} onChange={(e) => setAddress(e.target.value)}
                  className="min-w-0 flex-1 resize-none bg-transparent outline-hidden" />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-2">
            {METHODS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setMethod(id)} aria-pressed={method === id}
                className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left font-semibold ${method === id ? "border-primary ring-2 ring-primary" : ""}`}>
                <Icon className="size-5 shrink-0 text-primary" />
                <span className="flex-1">{label}</span>
                <span className={`grid size-5 place-items-center rounded-full border-2 ${method === id ? "border-primary bg-primary" : ""}`}>
                  {method === id && <Check className="size-3 text-primary-foreground" />}
                </span>
              </button>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 text-sm">
            <ul className="space-y-2 rounded-2xl bg-muted p-4">
              {items.map((i) => (
                <li key={i.key} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <span className="min-w-0"><b>{i.qty}×</b> {i.name}{i.detail && <span className="block truncate text-xs text-muted-foreground">{i.detail}</span>}</span>
                  <span>{money(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="rounded-2xl bg-muted p-4">
              <p className="font-semibold">Entrega: <span className="font-normal capitalize">{day}</span>, {slot}</p>
              <p className="mt-1 text-muted-foreground">{address}</p>
              <p className="mt-2 font-semibold">Pago: <span className="font-normal">{METHODS.find((m) => m.id === method)?.label}</span></p>
            </div>
            <div>
              <label htmlFor="nota" className="font-semibold">Nota del pedido (opcional)</label>
              <textarea id="nota" rows={3} value={note} onChange={(e) => setNote(e.target.value)}
                placeholder="Ej. Escribir «Feliz cumpleaños» en el pastel"
                className="mt-2 w-full resize-none rounded-2xl bg-muted px-4 py-3 outline-hidden" />
            </div>
          </div>
        )}
      </div>

      {items.length > 0 && (
        <dl className="mt-6 space-y-2 border-t pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(t.subtotal)}</dd></div>
          {t.discount > 0 && <div className="flex justify-between text-primary"><dt>Descuento</dt><dd>−{money(t.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Envío</dt><dd>{t.delivery === 0 ? "Gratis" : money(t.delivery)}</dd></div>
          <div className="flex justify-between text-lg font-bold"><dt>Total</dt><dd>{money(t.total)}</dd></div>
        </dl>
      )}
      <button disabled={!canNext} onClick={() => (step < 3 ? setStep(step + 1) : setDone(true))}
        className="mt-6 w-full rounded-2xl bg-primary py-4 font-bold text-primary-foreground disabled:opacity-50">
        {step === 0 ? "Continuar a la entrega" : step === 1 ? "Elegir método de pago" : step === 2 ? "Ver resumen" : `Confirmar y pagar ${money(t.total)}`}
      </button>
    </div>
  );
}
