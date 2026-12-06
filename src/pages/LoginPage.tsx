import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { PrintItLogo } from "@/components/print-it-logo";
import { ModeToggle } from "@/components/mode-toggle";
import { useLanguage } from "@/i18n/LanguageProvider";
import { loginSchema, type LoginFormValues } from "@/lib/schemas";

const inputClass =
  "h-12 w-full rounded-xl border border-border bg-secondary px-4 text-start text-sm text-foreground outline-none transition-shadow " +
  "placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/40 " +
  "dark:bg-muted dark:text-foreground dark:placeholder:text-muted-foreground dark:focus-visible:ring-accent/60";

const labelClass =
  "text-xs font-bold text-foreground";

export function LoginPage() {
  const { language, toggleLanguage, direction, t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const login = useAuthStore((s) => s.login);
  const loading = useAuthStore((s) => s.loading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);
  const navigate = useNavigate();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onSubmit",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    clearError();
    const ok = await login(values.email.trim(), values.password);
    if (ok) navigate("/", { replace: true });
  });

  const emailError = form.formState.errors.email?.message;
  const passwordError = form.formState.errors.password?.message;

  return (
    <div
      dir={direction}
      className="relative flex min-h-svh items-center justify-center bg-transparent p-4"
    >
      <div className="absolute end-4 top-4 flex gap-2">
        <button
          type="button"
          onClick={toggleLanguage}
          className="h-9 rounded-lg border bg-card px-3 text-xs font-bold"
        >
          {language === "ar" ? "EN" : "عربي"}
        </button>
        <ModeToggle />
      </div>

      <div className="grid w-full max-w-4xl gap-4 md:grid-cols-[1fr_1.4fr] md:gap-5">
        <aside className="flex flex-col rounded-3xl bg-brand p-8 text-brand-foreground md:min-h-105 [--logo-accent:var(--brand-accent)] [--logo-main:var(--brand-foreground)]">
          <PrintItLogo className="h-auto w-32" />
          <div className="mt-12 md:mt-16">
            <h2 className="text-xl font-bold text-brand-accent">
              {t("أهلاً بعودتك إلى")}
            </h2>
            <p className="mt-3 text-xl font-bold text-brand-accent">
              {t("منصة الطباعة الهندسية")}
            </p>
            <p className="mt-4 text-sm leading-7 text-brand-foreground/70">
              {t(
                "سجّل دخولك لمتابعة حالة طباعة قطعك ومراجعة الأبعاد وإعادة طلب التصاميم السابقة."
              )}
            </p>
          </div>
          <div className="mt-auto pt-10">
            <div className="border-t border-brand-foreground/10 pt-5">
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-brand-foreground/55">
                <li>{t("دقة 0.1 ملم")}</li>
                <li>{t("خامات صناعية")}</li>
                <li>{t("شحن مباشر")}</li>
              </ul>
            </div>
          </div>
        </aside>

        <main className="flex flex-col justify-center rounded-3xl bg-card p-8 md:p-10">
          <h1 className="text-2xl font-bold text-foreground">
            {t("تسجيل الدخول")}
          </h1>
          <p className="mt-2 text-xs text-muted-foreground">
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
                className={
                  inputClass + (emailError ? " ring-2 ring-destructive/60" : "")
                }
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? "email-error" : undefined}
                {...form.register("email")}
              />
              {emailError && (
                <p
                  id="email-error"
                  role="alert"
                  className="text-xs text-destructive"
                >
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
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={
                    passwordError ? "password-error" : undefined
                  }
                  {...form.register("password")}
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={
                    showPassword ? t("إخفاء كلمة المرور") : t("إظهار كلمة المرور")
                  }
                >
                  {showPassword ? (
                    <EyeOffIcon className="size-4" />
                  ) : (
                    <EyeIcon className="size-4" />
                  )}
                </button>
              </div>
              {passwordError && (
                <p
                  id="password-error"
                  role="alert"
                  className="text-xs text-destructive"
                >
                  {t(passwordError)}
                </p>
              )}
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {t(error)}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex h-12 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground transition-opacity disabled:opacity-60"
            >
              {loading ? t("جاري تسجيل الدخول...") : t("تسجيل الدخول")}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
