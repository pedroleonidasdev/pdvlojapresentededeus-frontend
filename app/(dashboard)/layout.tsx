"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { encontrarNavItemPorPath } from "@/lib/nav-items";
import Sidebar from "@/components/Sidebar";
import AtualizacaoSistema from "@/components/AtualizacaoSistema";
import AtualizacaoServidor from "@/components/AtualizacaoServidor";
import GuardaAtualizacao from "@/components/GuardaAtualizacao";
import Novidades from "@/components/Novidades";
import MonitorCaixa from "@/components/MonitorCaixa";
import ChatSuporte from "@/components/ChatSuporte";
import { ChamadaProvider } from "@/components/ChamadaProvider";
import api from "@/lib/api";
import { Menu, MessageCircle } from "lucide-react";
import { ESTADO_CHAT_SERVIDOR, alternarChat, assinarEstadoChat, lerEstadoChat } from "@/lib/chat-eventos";
import { TelaCarregamento } from "@/components/CarregamentoCatolico";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { usuario, carregando } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuAberto, setMenuAberto] = useState(false);
  const chat = useSyncExternalStore(assinarEstadoChat, lerEstadoChat, () => ESTADO_CHAT_SERVIDOR);

  // rota atual não permitida para o perfil do usuário logado (ex: CAIXA acessando /usuarios)
  const item = pathname ? encontrarNavItemPorPath(pathname) : undefined;
  const acessoNegado = !!usuario && !!item && !item.perfis.includes(usuario.perfil);

  useEffect(() => {
    if (!carregando && !usuario) {
      router.replace("/login");
    } else if (!carregando && acessoNegado) {
      router.replace("/inicio");
    }
  }, [carregando, usuario, acessoNegado, router]);

  // batimento: mantém o usuário "online" mesmo parado numa tela sem requisições
  const logado = !!usuario;
  useEffect(() => {
    if (!logado) return;
    const ping = () => api.post("/presenca/ping").catch(() => {});
    ping();
    const intervalo = setInterval(ping, 60_000);
    return () => clearInterval(intervalo);
  }, [logado]);

  if (carregando || !usuario || acessoNegado) {
    return <TelaCarregamento mensagem={carregando ? "Abrindo o sistema…" : "Verificando acesso…"} />;
  }

  return (
    <GuardaAtualizacao>
    <ChamadaProvider>
    <div className="flex min-h-screen bg-background">
      <AtualizacaoSistema />
      <AtualizacaoServidor />
      <Novidades />
      {/* aviso de caixa aberto/fechado: só para quem tem perfil ADMIN */}
      {usuario.perfil === "ADMIN" && <MonitorCaixa />}
      <ChatSuporte />
      <Sidebar aberta={menuAberto} onFechar={() => setMenuAberto(false)} />

      <div className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
        {/* Barra superior só aparece no celular/tablet — no desktop o menu lateral fica sempre visível */}
        <div
          className="md:hidden flex items-center gap-3 px-4 py-3 bg-primary text-white shrink-0"
          style={{ paddingTop: "calc(0.75rem + env(safe-area-inset-top, 0px))" }}
        >
          <button
            onClick={() => setMenuAberto(true)}
            className="p-1.5 -ml-1.5 rounded-lg hover:bg-white/10 transition"
            aria-label="Abrir menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="w-7 h-7 rounded-md overflow-hidden ring-1 ring-white/20 shrink-0">
            <img src="/icon-192.png" alt="" className="w-full h-full object-cover" />
          </div>
          <p className="font-semibold text-sm truncate flex-1 min-w-0">Sistema de Gestão</p>
          <button
            onClick={alternarChat}
            className="relative p-1.5 -mr-1.5 rounded-lg hover:bg-white/10 transition shrink-0"
            aria-label={chat.naoLidas > 0 ? `Abrir conversas (${chat.naoLidas} não lidas)` : "Abrir conversas"}
          >
            <MessageCircle className={`w-6 h-6 ${chat.naoLidas > 0 ? "animate-pulse" : ""}`} />
            {chat.naoLidas > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
                {chat.naoLidas > 9 ? "9+" : chat.naoLidas}
              </span>
            )}
          </button>
        </div>

        <main
          className="pdv-page flex-1 min-h-0 min-w-0 overflow-y-auto"
          style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        >
          <div className="pdv-screen-shell">{children}</div>
        </main>
      </div>
    </div>
    </ChamadaProvider>
    </GuardaAtualizacao>
  );
}
