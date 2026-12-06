import { useEffect, type ComponentProps } from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";

export const THEME_STORAGE_KEY = "printit-theme";

// Browser UI colour (address bar on mobile, PWA title bar) per resolved theme.
const BROWSER_CHROME_COLOR = { light: "#3B1D55", dark: "#1a0f2e" } as const;

/** Keeps <meta name="theme-color"> in sync with the *chosen* theme, not only the OS one. */
function ThemeColorSync() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!resolvedTheme) return;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = resolvedTheme === "dark" ? BROWSER_CHROME_COLOR.dark : BROWSER_CHROME_COLOR.light;
  }, [resolvedTheme]);

  return null;
}

export function ThemeProvider({ children, ...props }: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey={THEME_STORAGE_KEY}
      {...props}
    >
      <ThemeColorSync />
      {children}
    </NextThemesProvider>
  );
}
