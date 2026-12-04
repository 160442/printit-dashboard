import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { PrintItLogo } from "@/components/print-it-logo";
import { ModeToggle } from "@/components/mode-toggle";
import { useLanguage } from "@/i18n/LanguageProvider";

const inputClass =
  "h-12 w-full rounded-xl border-0 bg-[#e9effd] px-4 text-start text-[13px] text-[#1a1225] outline-none transition-shadow " +
  "placeholder:text-[#9b97a8] focus-visible:ring-2 focus-visible:ring-[#3B1D55]/40 " +
  "dark:bg-muted dark:text-foreground dark:placeholder:text-muted-foreground dark:focus-visible:ring-accent/60";

const labelClass = "text-xs font-bold text-[#3B1D55] dark:text-foreground";

export function LoginPage() {
  const { language, toggleLanguage, direction, t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const login = useAuthStore((s) => s.login);
  const loading = useAuthStore((s) => s.loading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);
  const navigate = useNavigate();

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      next.email = "البريد الإلكتروني مطلوب.";
    } else if (!emailPattern.test(trimmedEmail)) {
      next.email = "أدخل بريداً إلكترونياً صحيحاً.";
    }

    if (!password) {
      next.password = "كلمة المرور مطلوبة.";
    } else if (password.length < 8) {
      next.password = "كلمة المرور يجب أن تكون 8 أحرف على الأقل.";
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    if (!validate()) return;
    const ok = await login(email.trim(), password);
    if (ok) navigate("/", { replace: true });
  };

  const emailError = fieldErrors.email;
  const passwordError = fieldErrors.password;

  return (
    <div
      dir={direction}
      className="relative flex min-h-svh items-center justify-center bg-transparent p-4 "
    >
      <div className="absolute top-4 flex gap-2" style={{ [direction === "rtl" ? "left" : "right"]: "1rem" }}><button type="button" onClick={toggleLanguage} className="h-9 rounded-lg border bg-card px-3 text-xs font-bold">{language === "ar" ? "EN" : "عربي"}</button><ModeToggle /></div>

      <div className="grid w-full max-w-4xl gap-4 md:grid-cols-[1fr_1.4fr] md:gap-5">
        {/* Brand card (right side in RTL) */}
        <aside
          className="flex flex-col rounded-3xl bg-[#3B1D55] p-8 text-white md:min-h-[420px]"
          // The logo is always white + yellow on this purple card, in both themes
          style={{ ["--logo-main" as string]: "#ffffff", ["--logo-accent" as string]: "#FFCC05" }}
        >
          <PrintItLogo className="h-auto w-32" />

          <div className="mt-12 md:mt-16">
            <h2 className="text-xl font-bold">{t("أهلاً بعودتك إلى")}</h2>
            <p className="mt-3 text-xl font-bold text-[#FFCC05]">{t("منصة الطباعة الهندسية")}</p>
            <p className="mt-4 text-sm leading-7 text-white/70">
              {t("سجّل دخولك لمتابعة حالة طباعة قطعك ومراجعة الأبعاد وإعادة طلب التصاميم السابقة.")}
            </p>
          </div>

          <div className="mt-auto pt-10">
            <div className="border-t border-white/10 pt-5">
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-white/60">
                <li>{t("دقة 0.1 ملم")}</li>
                <li>{t("خامات صناعية")}</li>
                <li>{t("شحن مباشر")}</li>
              </ul>
            </div>
          </div>
        </aside>

        {/* Form card (left side in RTL) */}
        <main className="flex flex-col justify-center rounded-3xl bg-card p-8 md:p-10">
          <h1 className="text-2xl font-bold text-[#3B1D55] dark:text-foreground">{t("تسجيل الدخول")}</h1>
          <p className="mt-2 text-xs text-[#9b97a8] dark:text-muted-foreground">
            {t("أدخل بريدك الإلكتروني وكلمة المرور للوصول إلى حسابك")}
          </p>

          <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-5">
            <div className="grid gap-2">
              <label htmlFor="email" className={labelClass}>
                {t("البريد الإلكتروني")}
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                dir="ltr"
                placeholder="admin@printit.com"
                className={inputClass + (emailError ? " ring-2 ring-destructive/60" : "")}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? "email-error" : undefined}
                required
              />
              {emailError && (
                <p id="email-error" role="alert" className="text-xs text-destructive">
                  {t(emailError)}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label htmlFor="password" className={labelClass}>
                {t("كلمة المرور")}
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  dir="ltr"
                  className={
                    inputClass +
                    " pr-11" +
                    (passwordError ? " ring-2 ring-destructive/60" : "")
                  }
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? "password-error" : undefined}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t("إخفاء كلمة المرور") : t("إظهار كلمة المرور")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9b97a8] transition-colors hover:text-[#3B1D55] dark:text-muted-foreground dark:hover:text-foreground"
                >
                  {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                </button>
              </div>
              {passwordError && (
                <p id="password-error" role="alert" className="text-xs text-destructive">
                  {t(passwordError)}
                </p>
              )}
            </div>

            {error && <p className="text-center text-sm text-destructive">{t(error ?? "")}</p>}

            <button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-xl bg-[#FFCC05] text-[13px] font-bold text-[#3B1D55] transition-[filter,transform] hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? t("جاري الدخول...") : t("تسجيل الدخول")}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
