import { useState, type FormEvent, type ReactNode } from "react";
import { Eye, EyeOff, Lock, Mail, Phone, User, X } from "lucide-react";

type Mode = "login" | "register";

export function AuthSheet({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<Mode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState(false);
  const login = mode === "login";

  const changeMode = (next: Mode) => {
    setMode(next);
    setNotice(false);
    setShowPassword(false);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(true);
  };

  return (
    <div className="absolute inset-0 z-40 flex items-end bg-foreground/40" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="animate-in slide-in-from-bottom no-scrollbar max-h-[94%] w-full overflow-y-auto rounded-t-[2rem] bg-card duration-300"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="relative overflow-hidden bg-primary px-6 pt-6 pb-9 text-primary-foreground">
          <span className="absolute -top-10 -right-8 size-36 rounded-full border-[22px] border-primary-foreground/10" aria-hidden="true" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="font-logo text-3xl font-semibold">Chikichobs</p>
              <p className="mt-5 text-xs font-bold tracking-[0.18em] uppercase opacity-75">{login ? "Qué rico verte" : "Únete al antojo"}</p>
              <h2 id="auth-title" className="mt-1 text-2xl font-bold">{login ? "Bienvenido de nuevo" : "Crea tu cuenta"}</h2>
              <p className="mt-2 max-w-xs text-sm opacity-80">
                {login ? "Tus postres favoritos te están esperando." : "Ten tu perfil y tu tarjeta Chikichobs Club a la mano."}
              </p>
            </div>
            <button
              aria-label="Cerrar acceso"
              onClick={onClose}
              className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-foreground/15"
            >
              <X className="size-5" />
            </button>
          </div>
        </header>

        <div className="p-6">
          <div role="tablist" aria-label="Acceso a la cuenta" className="grid grid-cols-2 rounded-2xl bg-muted p-1">
            <button
              role="tab"
              aria-selected={login}
              onClick={() => changeMode("login")}
              className={`rounded-xl py-3 text-sm font-bold transition ${login ? "bg-card shadow-card" : "text-muted-foreground"}`}
            >
              Iniciar sesión
            </button>
            <button
              role="tab"
              aria-selected={!login}
              onClick={() => changeMode("register")}
              className={`rounded-xl py-3 text-sm font-bold transition ${!login ? "bg-card shadow-card" : "text-muted-foreground"}`}
            >
              Crear cuenta
            </button>
          </div>

          <form key={mode} onSubmit={submit} className="mt-6 space-y-4">
            {!login && (
              <Field id="nombre" label="Nombre" type="text" placeholder="Tu nombre" autoComplete="name" icon={<User className="size-5" />} />
            )}
            <Field id="correo" label="Correo electrónico" type="email" placeholder="hola@correo.com" autoComplete="email" icon={<Mail className="size-5" />} />
            {!login && (
              <Field id="telefono" label="Teléfono" type="tel" placeholder="55 1234 5678" autoComplete="tel" icon={<Phone className="size-5" />} />
            )}
            <Field
              id="contrasena"
              label="Contraseña"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete={login ? "current-password" : "new-password"}
              icon={<Lock className="size-5" />}
              action={
                <button
                  type="button"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="grid size-9 place-items-center rounded-full text-muted-foreground"
                >
                  {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              }
            />

            {login && (
              <div className="text-right">
                <button type="button" onClick={() => setNotice(true)} className="text-sm font-bold text-primary">
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            )}

            {!login && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                Al crear tu cuenta aceptas los <span className="font-bold text-foreground">Términos y condiciones</span> y el <span className="font-bold text-foreground">Aviso de privacidad</span>.
              </p>
            )}

            <button type="submit" className="w-full rounded-2xl bg-primary py-4 font-bold text-primary-foreground active:scale-[0.99]">
              {login ? "Entrar" : "Crear mi cuenta"}
            </button>
            {notice && (
              <p role="status" className="rounded-2xl bg-muted px-4 py-3 text-center text-xs font-semibold text-muted-foreground">
                Esta pantalla es solo de diseño; no se guardó ni envió ningún dato.
              </p>
            )}
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            {login ? "¿Aún no tienes cuenta?" : "¿Ya tienes una cuenta?"}{" "}
            <button onClick={() => changeMode(login ? "register" : "login")} className="font-bold text-primary">
              {login ? "Regístrate" : "Inicia sesión"}
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}

function Field({ id, label, type, placeholder, autoComplete, icon, action }: {
  id: string;
  label: string;
  type: string;
  placeholder: string;
  autoComplete: string;
  icon: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold">{label}</label>
      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-4 text-muted-foreground">{icon}</span>
        <input
          id={id}
          name={id}
          type={type}
          required
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full rounded-2xl bg-muted py-3.5 pr-12 pl-12 outline-hidden placeholder:text-muted-foreground/70 focus:ring-2 focus:ring-primary"
        />
        {action && <span className="absolute right-2">{action}</span>}
      </div>
    </div>
  );
}
