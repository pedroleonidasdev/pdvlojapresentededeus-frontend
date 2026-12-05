"use client";

import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function PageHeader({
  title,
  subtitle,
  action,
  compact = false,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  /** Cabeçalho baixo, sem subtítulo — para telas de trabalho (ex.: Venda) que precisam de espaço. */
  compact?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();

  // "/inicio" é a tela inicial do sistema (pra onde o login sempre leva),
  // então não faz sentido ter botão de voltar nela — nas demais, volta pra lá.
  const mostrarVoltar = pathname !== "/inicio";

  return (
    <div className={`pdv-page-header relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${compact ? "px-4 py-2.5 sm:px-6 sm:py-3" : "px-4 py-4 sm:px-8 sm:py-5"} border-b border-border/70 bg-surface/92 backdrop-blur-xl overflow-hidden shadow-[0_8px_28px_-24px_rgba(15,51,42,.55)]` }>
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary via-accent to-primary" />
      <div className="min-w-0 flex items-start gap-2.5">
        {mostrarVoltar && (
          <button
            type="button"
            onClick={() => {
              // se o usuário chegou aqui navegando dentro do próprio app, volta um
              // passo no histórico; senão (ex: link direto/recarregou a página),
              // cai na tela inicial em vez de sair do sistema.
              if (window.history.length > 1) {
                router.back();
              } else {
                router.push("/inicio");
              }
            }}
            aria-label="Voltar"
            title="Voltar"
            className="mt-0.5 shrink-0 p-2 -ml-2 rounded-xl text-muted hover:text-primary hover:bg-primary-soft active:bg-border transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div className="min-w-0">
          <div className="pdv-kicker mb-1">Presente de Deus</div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground truncate">{title}</h1>
          {subtitle && !compact && <p className="text-sm text-muted mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
