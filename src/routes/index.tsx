import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Bell, Check, ChevronLeft, ChevronRight, Clock, CreditCard, Heart, Home, MapPin, Minus, Plus, QrCode, Search, ShoppingBag, Star, User, X,
} from "lucide-react";
import {
  cartTotals, categories, FREE_DELIVERY_FROM, isSelectionValid, lineKey, money, products, selectionLabel, unitPrice,
  type Category, type OptionGroup, type Product, type Selection,
} from "@/lib/menu";
import { Checkout } from "@/components/Checkout";
import { BoxBuilder } from "@/components/BoxBuilder";
import { AuthSheet } from "@/components/AuthSheet";
import type { BuiltBox } from "@/lib/box";

type Line = { key: string; product: Product; sel: Selection; qty: number; detail?: string };

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Chikichobs — Postres a domicilio" },
      { name: "description", content: "Pide tus postres favoritos de Chikichobs: pasteles, churros, flan y helado a domicilio." },
      { property: "og:title", content: "Chikichobs — Postres a domicilio" },
      { property: "og:description", content: "Pide tus postres favoritos de Chikichobs: pasteles, churros, flan y helado a domicilio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: App,
});

type Tab = "inicio" | "favoritos" | "pedidos" | "perfil";

const MEMBERSHIP = { id: "DULCE-00482", points: 480, level: "Oro" } as const;

function App() {
  const [cat, setCat] = useState<Category>("Todos");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<Line[]>([]);
  const [favs, setFavs] = useState<string[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const [tab, setTab] = useState<Tab>("inicio");
  const [membershipOpen, setMembershipOpen] = useState(false);
  const [boxOpen, setBoxOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const items = cart.map((l) => ({ ...l, price: unitPrice(l.product, l.sel) }));
  const totals = cartTotals(items);
  const count = items.reduce((s, i) => s + i.qty, 0);

  const addLine = (product: Product, sel: Selection, n: number) =>
    setCart((c) => {
      const key = lineKey(product, sel);
      const found = c.find((l) => l.key === key);
      if (found) return c.map((l) => (l.key === key ? { ...l, qty: l.qty + n } : l));
      return [...c, { key, product, sel, qty: n }];
    });
  const changeQty = (key: string, n: number) =>
    setCart((c) => c.map((l) => (l.key === key ? { ...l, qty: l.qty + n } : l)).filter((l) => l.qty > 0));
  const addBox = (box: BuiltBox) => {
    const key = `caja-${box.size}-${box.summary}`;
    const product: Product = {
      id: `caja-${box.size}`,
      name: `Caja de ${box.size} piezas`,
      description: box.summary,
      price: box.total,
      image: "",
      category: "Pasteles",
      rating: 5,
      time: "25-35 min",
    };
    setCart((current) => {
      const found = current.find((line) => line.key === key);
      if (found) return current.map((line) => (line.key === key ? { ...line, qty: line.qty + 1 } : line));
      return [...current, { key, product, sel: {}, qty: 1, detail: box.summary }];
    });
    setBoxOpen(false);
  };
  const quickAdd = (p: Product) => (p.options?.length ? setSelected(p) : addLine(p, {}, 1));
  const toggleFav = (id: string) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  const list = useMemo(
    () =>
      products.filter(
        (p) =>
          (tab !== "favoritos" || favs.includes(p.id)) &&
          (cat === "Todos" || p.category === cat) &&
          p.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [cat, query, tab, favs],
  );

  return (
    <div className="min-h-screen bg-muted sm:py-8">
      <div className="relative mx-auto flex h-dvh max-w-md flex-col overflow-hidden bg-background sm:h-[820px] sm:rounded-[2.5rem] sm:border-8 sm:border-foreground sm:shadow-card">
        <main className="no-scrollbar flex-1 overflow-y-auto pb-40">
          {tab === "perfil" ? (
            <Profile onShowCard={() => setMembershipOpen(true)} onShowAuth={() => setAuthOpen(true)} />
          ) : tab === "pedidos" ? (
            <Orders ordered={ordered} />
          ) : (
            <>
              <header className="bg-hero rounded-b-[2rem] px-5 pt-6 pb-6 text-primary-foreground">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-xs opacity-80">Entregar en</p>
                    <p className="flex items-center gap-1 font-semibold">
                      <MapPin className="size-4 shrink-0" /> <span className="truncate">Av. Reforma 222, CDMX</span>
                    </p>
                  </div>
                  <button aria-label="Notificaciones" className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-foreground/20">
                    <Bell className="size-5" />
                  </button>
                </div>
                <p className="mt-5 font-logo text-3xl leading-tight font-semibold">Chikichobs</p>
                <h1 className="mt-2 font-sans text-2xl leading-tight font-semibold">
                  {tab === "favoritos" ? "Tus favoritos 💖" : "¿Qué se te antoja hoy?"}
                </h1>
                <label className="mt-4 flex items-center gap-2 rounded-2xl bg-card px-4 py-3 text-foreground">
                  <Search className="size-5 text-muted-foreground" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar postres..."
                    aria-label="Buscar postres"
                    className="w-full bg-transparent outline-hidden placeholder:text-muted-foreground"
                  />
                </label>
              </header>

              {tab === "inicio" && (
                <div className="mx-5 mt-5 flex items-center justify-between rounded-3xl bg-accent p-4 text-accent-foreground">
                  <div>
                    <p className="font-sans text-lg font-semibold">Envío gratis 🛵</p>
                    <p className="text-sm">En pedidos desde {money(FREE_DELIVERY_FROM)}</p>
                  </div>
                  <span className="text-4xl">🧁</span>
                </div>
              )}

              {tab === "inicio" && (
                <section className="mx-5 mt-4 overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-card">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-5">
                    <div>
                      <p className="text-xs font-bold tracking-widest uppercase opacity-75">Tu antojo, tus reglas</p>
                      <h2 className="mt-1 text-xl font-bold">Arma tu caja</h2>
                      <p className="mt-1 text-sm opacity-80">Cupcakes, galletas y donas. Elige 4, 6, 9 o 12 piezas.</p>
                      <button
                        onClick={() => setBoxOpen(true)}
                        className="mt-4 flex items-center gap-1 rounded-xl bg-card px-4 py-2.5 text-sm font-bold text-primary"
                      >
                        Empezar mi caja <ChevronRight className="size-4" />
                      </button>
                    </div>
                    <div className="grid rotate-3 grid-cols-2 gap-1.5 rounded-2xl border-4 border-primary-foreground/70 bg-card p-2 shadow-card">
                      {["🧁", "🍩", "🍪", "🧁"].map((emoji, index) => (
                        <span key={index} className="grid size-9 place-items-center rounded-lg bg-muted text-xl" aria-hidden="true">{emoji}</span>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              <div className="no-scrollbar mt-5 flex gap-3 overflow-x-auto px-5">
                {categories.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setCat(c.name)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                      cat === c.name ? "bg-primary text-primary-foreground" : "bg-card text-foreground shadow-card"
                    }`}
                  >
                    <span>{c.emoji}</span> {c.name}
                  </button>
                ))}
              </div>

              <section className="mt-6 px-5">
                <h2 className="mb-3 font-sans text-xl font-semibold">
                  {tab === "favoritos" ? "Guardados" : "Populares cerca de ti"}
                </h2>
                {list.length === 0 && (
                  <p className="py-10 text-center text-muted-foreground">
                    {tab === "favoritos" ? "Toca el ❤️ en un postre para guardarlo." : "No encontramos ese postre."}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-4">
                  {list.map((p, i) => (
                    <article key={p.id} className="overflow-hidden rounded-3xl bg-card shadow-card">
                      <button onClick={() => setSelected(p)} className="block w-full text-left">
                        <div className="relative">
                          <img src={p.image} alt={p.name} loading={i < 2 ? "eager" : "lazy"} width={512} height={512} className="aspect-square w-full object-cover" />
                          {p.popular && (
                            <span className="absolute top-2 left-2 rounded-full bg-card px-2 py-0.5 text-[10px] font-bold text-primary">🔥 Top</span>
                          )}
                        </div>
                        <div className="p-3 pb-1">
                          <h3 className="truncate font-sans font-semibold">{p.name}</h3>
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Star className="size-3 fill-accent text-accent" /> {p.rating} · {p.time}
                          </p>
                        </div>
                      </button>
                      <div className="flex items-center justify-between px-3 pb-3">
                        <span className="font-bold">{money(p.price)}</span>
                        <button
                          aria-label={`Agregar ${p.name}`}
                          onClick={() => quickAdd(p)}
                          className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground active:scale-90"
                        >
                          <Plus className="size-4" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}
        </main>

        {count > 0 && !cartOpen && (
          <button
            onClick={() => setCartOpen(true)}
            className="absolute right-4 bottom-28 left-4 z-10 flex items-center justify-between rounded-2xl bg-foreground px-5 py-4 text-background shadow-card"
          >
            <span className="flex items-center gap-2 font-semibold">
              <span className="grid size-6 place-items-center rounded-full bg-primary text-xs">{count}</span> Ver carrito
            </span>
            <span className="font-bold">{money(totals.total)}</span>
          </button>
        )}

        <nav aria-label="Navegación principal" className="absolute right-4 bottom-4 left-4 z-10 grid grid-cols-4 rounded-[1.75rem] border bg-card p-2 shadow-card">
          {([
            ["inicio", Home, "Inicio"],
            ["favoritos", Heart, "Favoritos"],
            ["pedidos", ShoppingBag, "Pedidos"],
            ["perfil", User, "Perfil"],
          ] as const).map(([id, Icon, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={tab === id ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold transition-colors ${
                tab === id ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              <Icon className="size-5" strokeWidth={tab === id ? 2.5 : 2} /> {label}
            </button>
          ))}
        </nav>

        {selected && (
          <ProductSheet
            key={selected.id}
            product={selected}
            fav={favs.includes(selected.id)}
            onFav={() => toggleFav(selected.id)}
            onClose={() => setSelected(null)}
            onAdd={(sel, qty) => {
              addLine(selected, sel, qty);
              setSelected(null);
            }}
          />
        )}

        {cartOpen && (
          <Sheet onClose={() => setCartOpen(false)}>
            <Checkout
              items={items.map((i) => ({ key: i.key, name: i.product.name, detail: i.detail ?? selectionLabel(i.product, i.sel), price: i.price, qty: i.qty }))}
              cartList={
              <ul className="space-y-3">
                {items.map((i) => (
                  <li key={i.key} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                    {i.product.image ? (
                      <img src={i.product.image} alt="" className="size-14 rounded-2xl object-cover" />
                    ) : (
                      <span className="grid size-14 place-items-center rounded-2xl bg-muted text-2xl" aria-hidden="true">🧁</span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{i.product.name}</p>
                      {(i.detail || selectionLabel(i.product, i.sel)) && (
                        <p className="line-clamp-2 text-xs text-muted-foreground">{i.detail ?? selectionLabel(i.product, i.sel)}</p>
                      )}
                      <p className="text-sm text-muted-foreground">{money(i.price * i.qty)}</p>
                    </div>
                    <Stepper qty={i.qty} onChange={(n) => changeQty(i.key, n)} small />
                  </li>
                ))}
              </ul>
              }
              onClose={() => setCartOpen(false)}
              onConfirmed={() => {
                setCart([]);
                setCartOpen(false);
                setOrdered(true);
                setTab("pedidos");
              }}
            />
          </Sheet>
        )}

        {boxOpen && <BoxBuilder onClose={() => setBoxOpen(false)} onAdd={addBox} />}

        {membershipOpen && <MembershipCard onClose={() => setMembershipOpen(false)} />}

        {authOpen && <AuthSheet onClose={() => setAuthOpen(false)} />}
      </div>
    </div>
  );
}

function Sheet({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-20 flex items-end bg-foreground/40" onClick={onClose}>
      <div
        role="dialog"
        className="animate-in slide-in-from-bottom max-h-[90%] w-full overflow-y-auto rounded-t-[2rem] bg-card duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

function ProductSheet({
  product, fav, onFav, onClose, onAdd,
}: {
  product: Product; fav: boolean; onFav: () => void; onClose: () => void; onAdd: (sel: Selection, qty: number) => void;
}) {
  const [sel, setSel] = useState<Selection>(() =>
    Object.fromEntries((product.options ?? []).map((g) => [g.id, g.min === 1 && g.max === 1 ? [g.choices[0]!.id] : []])),
  );
  const [qty, setQty] = useState(1);
  const valid = isSelectionValid(product, sel);
  const total = unitPrice(product, sel) * qty;

  const toggle = (g: OptionGroup, id: string) =>
    setSel((s) => {
      const cur = s[g.id] ?? [];
      if (g.max === 1) return { ...s, [g.id]: [id] };
      if (cur.includes(id)) return { ...s, [g.id]: cur.filter((x) => x !== id) };
      if (cur.length >= g.max) return s;
      return { ...s, [g.id]: [...cur, id] };
    });

  return (
    <Sheet onClose={onClose}>
      <div className="relative">
        <img src={product.image} alt={product.name} className="aspect-[4/3] w-full rounded-t-[2rem] object-cover" />
        <button aria-label="Cerrar" onClick={onClose} className="absolute top-4 left-4 grid size-10 place-items-center rounded-full bg-card">
          <ChevronLeft className="size-5" />
        </button>
        <button aria-label="Favorito" onClick={onFav} className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-card">
          <Heart className={`size-5 ${fav ? "fill-primary text-primary" : ""}`} />
        </button>
      </div>
      <div className="p-6 pb-0">
        <h2 className="font-sans text-2xl font-semibold">{product.name}</h2>
        <p className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1"><Star className="size-4 fill-accent text-accent" /> {product.rating}</span>
          <span className="flex items-center gap-1"><Clock className="size-4" /> {product.time}</span>
        </p>
        <p className="mt-4 text-muted-foreground">{product.description}</p>
      </div>

      {(product.options ?? []).map((g) => {
        const picked = sel[g.id] ?? [];
        const single = g.max === 1;
        const hint = single ? "Elige 1" : g.min === g.max ? `Elige ${g.max}` : g.min === 0 ? `Hasta ${g.max}` : `Elige de ${g.min} a ${g.max}`;
        const done = picked.length >= g.min;
        return (
          <fieldset key={g.id} className="mt-6">
            <legend className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 bg-muted px-6 py-3">
              <span className="min-w-0">
                <span className="block font-sans text-lg font-semibold">{g.name}</span>
                <span className="text-xs text-muted-foreground">{hint}{!single && ` · ${picked.length}/${g.max}`}</span>
              </span>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${g.min === 0 ? "bg-card text-muted-foreground" : done ? "bg-primary/15 text-primary" : "bg-foreground text-background"}`}>
                {g.min === 0 ? "Opcional" : done ? "Listo ✓" : "Obligatorio"}
              </span>
            </legend>
            <ul className="divide-y px-6">
              {g.choices.map((c) => {
                const on = picked.includes(c.id);
                const blocked = !on && !single && picked.length >= g.max;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      role={single ? "radio" : "checkbox"}
                      aria-checked={on}
                      disabled={blocked}
                      onClick={() => toggle(g, c.id)}
                      className="grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 py-3.5 text-left disabled:opacity-40"
                    >
                      <span className="min-w-0 truncate font-medium">{c.name}</span>
                      <span className="text-sm text-muted-foreground">{c.price ? `+${money(c.price)}` : ""}</span>
                      <span className={`grid size-6 shrink-0 place-items-center border-2 transition ${single ? "rounded-full" : "rounded-md"} ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
                        {on && (single ? <span className="size-2 rounded-full bg-primary-foreground" /> : <Check className="size-4" />)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        );
      })}

      <div className="sticky bottom-0 mt-4 flex items-center gap-4 border-t bg-card p-6">
        <Stepper qty={qty} onChange={(n) => setQty((q) => Math.max(1, q + n))} />
        <button
          disabled={!valid}
          onClick={() => onAdd(sel, qty)}
          className="flex-1 rounded-2xl bg-primary py-4 font-bold text-primary-foreground disabled:opacity-50"
        >
          {valid ? `Agregar · ${money(total)}` : "Completa tu elección"}
        </button>
      </div>
    </Sheet>
  );
}

function Stepper({ qty, onChange, small }: { qty: number; onChange: (n: number) => void; small?: boolean }) {
  const s = small ? "size-7" : "size-10";
  return (
    <div className="flex items-center gap-2 rounded-full bg-muted p-1">
      <button aria-label="Quitar uno" onClick={() => onChange(-1)} className={`${s} grid place-items-center rounded-full bg-card`}>
        <Minus className="size-4" />
      </button>
      <span className="w-5 text-center font-bold">{qty}</span>
      <button aria-label="Agregar uno" onClick={() => onChange(1)} className={`${s} grid place-items-center rounded-full bg-primary text-primary-foreground`}>
        <Plus className="size-4" />
      </button>
    </div>
  );
}

function Orders({ ordered }: { ordered: boolean }) {
  return (
    <div className="px-5 pt-8">
      <h1 className="font-sans text-3xl font-semibold">Mis pedidos</h1>
      {ordered ? (
        <div className="mt-6 rounded-3xl bg-card p-5 shadow-card">
          <p className="font-sans text-lg font-semibold">¡Pedido confirmado! 🎉</p>
          <p className="text-sm text-muted-foreground">Llega en aprox. 25 min</p>
          <ol className="mt-5 space-y-4">
            {["Pedido recibido", "Preparando tus postres", "En camino", "Entregado"].map((s, i) => (
              <li key={s} className="flex items-center gap-3">
                <span className={`grid size-7 place-items-center rounded-full ${i < 2 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                  {i < 2 ? <Check className="size-4" /> : i + 1}
                </span>
                <span className={i < 2 ? "font-semibold" : "text-muted-foreground"}>{s}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <p className="mt-10 text-center text-muted-foreground">Aún no tienes pedidos. ¡Date un gusto! 🍩</p>
      )}
    </div>
  );
}

function Profile({ onShowCard, onShowAuth }: { onShowCard: () => void; onShowAuth: () => void }) {
  return (
    <div className="px-5 pt-8">
      <div className="flex items-center gap-4">
        <div className="grid size-16 place-items-center rounded-full bg-secondary text-3xl text-secondary-foreground">😋</div>
        <div>
          <h1 className="font-sans text-2xl font-semibold">Hola, golos@</h1>
          <p className="text-sm text-muted-foreground">Miembro de Chikichobs</p>
        </div>
      </div>

      <button
        onClick={onShowAuth}
        className="mt-5 flex w-full items-center justify-between rounded-2xl bg-secondary px-5 py-4 font-bold text-secondary-foreground"
      >
        <span className="flex items-center gap-2"><User className="size-5" /> Iniciar sesión o crear cuenta</span>
        <ChevronRight className="size-5" />
      </button>

      <section aria-label="Resumen de Chikichobs Club" className="mt-5 overflow-hidden rounded-[2rem] bg-primary text-primary-foreground shadow-card">
        <div className="p-5">
          <div className="flex items-center justify-between">
            <p className="font-sans text-xl font-semibold">Chikichobs Club</p>
            <QrCode className="size-6" />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-primary-foreground/70">Mis puntos</p>
              <p className="mt-1 font-sans text-3xl font-semibold">{MEMBERSHIP.points}</p>
            </div>
            <div>
              <p className="text-xs text-primary-foreground/70">Mi nivel</p>
              <p className="mt-1 font-sans text-2xl font-semibold">{MEMBERSHIP.level}</p>
            </div>
          </div>
        </div>
        <button onClick={onShowCard} className="flex w-full items-center justify-between bg-secondary px-5 py-4 text-left font-bold text-secondary-foreground">
          <span className="flex items-center gap-2"><CreditCard className="size-5" /> Ver mi tarjeta</span>
          <ChevronRight className="size-5" />
        </button>
      </section>

      <ul className="mt-6 divide-y rounded-3xl bg-card shadow-card">
        {["Mis direcciones", "Métodos de pago", "Cupones", "Ayuda"].map((x) => (
          <li key={x} className="px-5 py-4 font-semibold">{x}</li>
        ))}
      </ul>
    </div>
  );
}

function MembershipCard({ onClose }: { onClose: () => void }) {
  return (
    <Sheet onClose={onClose}>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-2xl font-semibold">Mi tarjeta</h2>
          <button aria-label="Cerrar tarjeta" onClick={onClose} className="grid size-9 place-items-center rounded-full bg-muted">
            <X className="size-5" />
          </button>
        </div>
        <div className="mt-5 overflow-hidden rounded-[2rem] bg-primary text-primary-foreground shadow-card">
          <div className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-primary-foreground/70">Chikichobs Club</p>
                <p className="mt-1 font-sans text-xl font-semibold">Tarjeta de cliente</p>
              </div>
              <QrCode className="size-7" />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-primary-foreground/70">Puntos disponibles</p>
                <p className="mt-1 font-sans text-3xl font-semibold">{MEMBERSHIP.points}</p>
              </div>
              <div>
                <p className="text-xs text-primary-foreground/70">Nivel actual</p>
                <p className="mt-1 font-sans text-2xl font-semibold">{MEMBERSHIP.level}</p>
              </div>
            </div>
          </div>
          <div className="bg-card px-6 py-5 text-center text-card-foreground">
            <div className="mx-auto w-fit rounded-2xl border bg-card p-3 text-foreground">
              <QRCodeSVG
                value={MEMBERSHIP.id}
                size={176}
                level="M"
                marginSize={2}
                bgColor="var(--card)"
                fgColor="var(--foreground)"
                title={`Código QR de cliente ${MEMBERSHIP.id}`}
              />
            </div>
            <p className="mt-4 text-[11px] font-bold tracking-widest text-muted-foreground uppercase">Número de cliente</p>
            <p className="mt-1 font-sans text-xl font-semibold tracking-wide">{MEMBERSHIP.id}</p>
            <p className="mt-3 text-sm text-muted-foreground">Muéstralo en caja para acumular puntos.</p>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
