import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageProvider";

type Props = {
  message: string;
  onRetry: () => void;
  retrying?: boolean;
};

/** Error state with a retry action, shared by list and detail screens. */
export function QueryError({ message, onRetry, retrying = false }: Props) {
  const { t } = useLanguage();
  return (
    <div
      role="alert"
      className="m-4 flex flex-col items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-8 text-center lg:m-6"
    >
      <p className="text-sm text-destructive">{message}</p>
      <Button variant="outline" size="sm" onClick={onRetry} disabled={retrying}>
        <RefreshCw
          className={`size-3.5 ${retrying ? "animate-spin" : ""}`}
          aria-hidden="true"
        />
        {t("إعادة المحاولة")}
      </Button>
    </div>
  );
}
