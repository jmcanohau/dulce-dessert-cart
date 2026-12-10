import { useState } from "react";
import { Check, Minus, PackageOpen, Plus, RotateCcw, X } from "lucide-react";
import {
  BOX_SIZES,
  addTreat,
  boxCount,
  boxPieces,
  boxSummary,
  boxTotal,
  removeTreat,
  treats,
  type BoxPicks,
  type BoxSize,
  type BuiltBox,
  type TreatKind,
} from "@/lib/box";
import { money } from "@/lib/menu";

const KINDS: TreatKind[] = ["Cupcakes", "Galletas", "Donas"];
const GRID_COLUMNS: Record<BoxSize, string> = {
  4: "grid-cols-2",
  6: "grid-cols-3",
  9: "grid-cols-3",
  12: "grid-cols-4",
};

export function BoxBuilder({ onClose, onAdd }: { onClose: () => void; onAdd: (box: BuiltBox) => void }) {
  const [size, setSize] = useState<BoxSize>(6);
  const [kind, setKind] = useState<TreatKind>("Cupcakes");
  const [picks, setPicks] = useState<BoxPicks>({});
  const count = boxCount(picks);
  const pieces = boxPieces(picks);
  const remaining = size - count;
  const total = boxTotal(picks);
  const visibleTreats = treats.filter((treat) => treat.kind === kind);

  return (
    <div className="absolute inset-0 z-30 flex items-end bg-foreground/40" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="box-title"
        className="animate-in slide-in-from-bottom flex max-h-[94%] w-full flex-col overflow-hidden rounded-t-[2rem] bg-card duration-300"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-2xl bg-primary text-primary-foreground">
              <PackageOpen className="size-5" />
            </span>
            <div>
              <h2 id="box-title" className="text-xl font-bold">Arma tu caja</h2>
              <p className="text-xs text-muted-foreground">Una caja, todos tus antojos</p>
            </div>
          </div>
          <button aria-label="Cerrar caja" onClick={onClose} className="grid size-9 place-items-center rounded-full bg-muted">
            <X className="size-5" />
          </button>
        </header>

        <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-5">
          <fieldset className="mt-5">
            <legend className="text-sm font-bold">1. Elige el tamaño</legend>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {BOX_SIZES.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={size === option}
                  disabled={option < count}
                  onClick={() => setSize(option)}
                  className={`rounded-2xl border px-2 py-3 text-center transition disabled:opacity-35 ${
                    size === option ? "border-primary bg-primary text-primary-foreground" : "bg-card"
                  }`}
                >
                  <span className="block text-lg font-bold">{option}</span>
                  <span className={`text-[10px] ${size === option ? "text-primary-foreground/75" : "text-muted-foreground"}`}>piezas</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-5 rounded-[1.75rem] bg-muted p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold">Tu caja de {size}</p>
              <p aria-live="polite" className="text-xs font-semibold text-muted-foreground">
                {count}/{size} piezas
              </p>
            </div>
            <div className="rounded-[1.4rem] border-4 border-primary bg-primary p-2 shadow-card">
              <div className="rounded-[1rem] bg-card p-2">
                <div
                  className={`grid ${GRID_COLUMNS[size]} gap-2`}
                  role="img"
                  aria-label={`Caja de ${size} piezas: ${count} espacios ocupados y ${remaining} disponibles`}
                >
                  {Array.from({ length: size }, (_, index) => {
                    const piece = pieces[index];
                    return (
                      <div
                        key={index}
                        className={`grid aspect-square place-items-center rounded-xl border ${
                          piece ? "animate-in zoom-in-50 border-transparent bg-muted duration-300" : "border-dashed bg-background"
                        }`}
                      >
                        {piece ? (
                          <span className="text-2xl sm:text-3xl" aria-hidden="true">{piece.emoji}</span>
                        ) : (
                          <Plus className="size-4 text-muted-foreground/50" aria-hidden="true" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              {remaining === 0 ? "¡Tu caja está lista! 🎉" : `Toca + para llenar ${remaining === 1 ? "el último espacio" : `los ${remaining} espacios`}`}
            </p>
            {count > 0 && (
              <button onClick={() => setPicks({})} className="mx-auto mt-2 flex items-center gap-1 text-xs font-semibold text-muted-foreground underline">
                <RotateCcw className="size-3" /> Vaciar caja
              </button>
            )}
          </div>

          <div className="mt-6">
            <p className="text-sm font-bold">2. Escoge tus postres</p>
            <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-muted p-1">
              {KINDS.map((option) => (
                <button
                  key={option}
                  onClick={() => setKind(option)}
                  aria-pressed={kind === option}
                  className={`rounded-xl py-2 text-xs font-bold transition ${kind === option ? "bg-card shadow-card" : "text-muted-foreground"}`}
                >
                  {option}
                </button>
              ))}
            </div>
            <ul className="mt-3 space-y-2">
              {visibleTreats.map((treat) => {
                const qty = picks[treat.id] ?? 0;
                return (
                  <li key={treat.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border p-3">
                    <span className="grid size-11 place-items-center rounded-xl bg-muted text-2xl" aria-hidden="true">{treat.emoji}</span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{treat.name}</p>
                      <p className="text-xs text-muted-foreground">{money(treat.price)} c/u</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        aria-label={`Quitar ${treat.name}`}
                        disabled={qty === 0}
                        onClick={() => setPicks((current) => removeTreat(current, treat.id))}
                        className="grid size-8 place-items-center rounded-full bg-muted disabled:opacity-35"
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="w-5 text-center text-sm font-bold" aria-label={`${qty} seleccionados`}>{qty}</span>
                      <button
                        aria-label={`Agregar ${treat.name}`}
                        disabled={remaining === 0}
                        onClick={() => setPicks((current) => addTreat(current, treat.id, size))}
                        className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-35"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <footer className="border-t bg-card p-5">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{remaining > 0 ? `Faltan ${remaining} piezas` : "Caja completa"}</span>
            <span className="text-lg font-bold">{money(total)}</span>
          </div>
          <button
            disabled={remaining !== 0}
            onClick={() => onAdd({ size, picks, total, summary: boxSummary(picks) })}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-bold text-primary-foreground disabled:opacity-45"
          >
            {remaining === 0 && <Check className="size-5" />}
            {remaining === 0 ? `Agregar caja · ${money(total)}` : `Completa tu caja · faltan ${remaining}`}
          </button>
        </footer>
      </section>
    </div>
  );
}
