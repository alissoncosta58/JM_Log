'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import { supabaseClient } from '@/lib/supabase-client';
import { atualizarStatus } from '../actions';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const NOTIFICATION_SOUND = "https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3";

type StatusTab = 'pendentes' | 'ativos' | 'finalizados' | 'recusados';

export default function OrdersList({ initialOrders }: { initialOrders: any[] }) {
  const [pedidos, setPedidos] = useState(initialOrders);
  const [activeTab, setActiveTab] = useState<StatusTab>('pendentes');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(NOTIFICATION_SOUND);
  }, []);

  useEffect(() => {
    const channel = supabaseClient
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'app', table: 'pedidos' },
        (payload) => {
          const novoPedido = payload.new;
          setPedidos((prev) => [novoPedido, ...prev]);
          audioRef.current?.play().catch(() => {});
          toast.success("Novo Pedido!", {
            description: `${novoPedido.nome} - R$ ${Number(novoPedido.valor).toFixed(2)}`,
            duration: 8000,
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'app', table: 'pedidos' },
        (payload) => {
          setPedidos((prev) => 
            prev.map(p => p.id === payload.new.id ? payload.new : p)
          );
        }
      )
      .subscribe();

    return () => {
      supabaseClient.removeChannel(channel);
    };
  }, []);

  const filteredOrders = useMemo(() => {
    return pedidos.filter(p => {
      if (activeTab === 'pendentes') return p.status === 'Pendente';
      if (activeTab === 'ativos') return ['Aceito', 'Em Trânsito'].includes(p.status);
      if (activeTab === 'finalizados') return p.status === 'Finalizado';
      if (activeTab === 'recusados') return p.status === 'Recusado';
      return false;
    });
  }, [pedidos, activeTab]);

  const stats = useMemo(() => {
    const finalizados = pedidos.filter(p => p.status === 'Finalizado');
    return {
      revenue: finalizados.reduce((acc, p) => acc + (Number(p.valor) || 0), 0),
      count: finalizados.length,
      km: finalizados.reduce((acc, p) => acc + (Number(p.distancia_km) || 0), 0)
    };
  }, [pedidos]);

  return (
    <div className="space-y-8">
      {/* Tabs System */}
      <div className="flex overflow-x-auto no-scrollbar pb-2 md:pb-0 gap-2 p-1 bg-white/5 rounded-2xl w-full md:w-fit">
        {[
          { id: 'pendentes', label: '🔥 Pendentes', count: pedidos.filter(p => p.status === 'Pendente').length },
          { id: 'ativos', label: '🚚 Em Rota', count: pedidos.filter(p => ['Aceito', 'Em Trânsito'].includes(p.status)).length },
          { id: 'finalizados', label: '✅ Concluídos', count: pedidos.filter(p => p.status === 'Finalizado').length },
          { id: 'recusados', label: '❌ Recusados', count: pedidos.filter(p => p.status === 'Recusado').length }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as StatusTab)}
            className={`whitespace-nowrap px-4 md:px-6 py-2 md:py-2.5 rounded-xl text-[10px] md:text-[11px] font-black uppercase tracking-widest transition-all relative ${
              activeTab === tab.id 
                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' 
                : 'text-gray-500 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className={`ml-2 px-1.5 py-0.5 rounded-md text-[9px] ${activeTab === tab.id ? 'bg-white/20' : 'bg-white/10'}`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="grid gap-6">
        <AnimatePresence mode="popLayout">
          {filteredOrders.map((pedido) => (
            <motion.div 
              key={pedido.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              layout
              className="group relative"
            >
              <div className="absolute -inset-[1px] bg-gradient-to-r from-orange-500/40 via-blue-500/20 to-purple-600/40 rounded-3xl md:rounded-[2.5rem] blur-sm opacity-0 group-hover:opacity-100 transition duration-700"></div>
              
              <div className="relative bg-[#0d0d0f] border border-white/5 p-6 md:p-8 rounded-3xl md:rounded-[2.5rem] hover:border-white/10 transition-all duration-500">
                <div className="flex flex-col lg:flex-row justify-between gap-8">
                  
                  <div className="flex-1 space-y-6">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-colors ${
                        pedido.status === 'Pendente' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                        pedido.status === 'Aceito' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                        pedido.status === 'Em Trânsito' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                        pedido.status === 'Finalizado' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                        'bg-red-500/10 text-red-400 border-red-500/20'
                      }`}>
                        {pedido.status}
                      </span>
                      <span className="text-gray-500 text-[11px] font-medium tracking-tight bg-white/5 px-3 py-1.5 rounded-lg">
                        {pedido.created_at ? format(new Date(pedido.created_at), "dd 'de' MMM, HH:mm", { locale: ptBR }) : '---'}
                      </span>
                      <div className="h-4 w-[1px] bg-white/10" />
                      <span className="text-gray-400 text-[11px] font-bold uppercase tracking-widest opacity-40">#{pedido.id?.slice(0,8)}</span>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl md:rounded-3xl flex items-center justify-center border border-white/5 group-hover:border-orange-500/30 transition-all shrink-0">
                          <svg className="w-6 h-6 md:w-8 md:h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-black text-xl md:text-3xl leading-tight tracking-tighter capitalize truncate">{pedido.nome || 'Cliente Anônimo'}</p>
                          <div className="flex flex-wrap gap-4 mt-2">
                            <a 
                               href={`https://wa.me/55${pedido.telefone?.replace(/\D/g, '')}`} 
                               target="_blank" 
                               className="text-gray-400 text-[11px] hover:text-green-500 transition-colors flex items-center gap-2 font-bold uppercase tracking-wider"
                            >
                               <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                               {pedido.telefone}
                            </a>
                            {pedido.nome_recebedor && (
                              <div className="text-[11px] text-blue-400/80 font-bold uppercase tracking-wider flex items-center gap-2">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                Recebedor: <span className="text-white">{pedido.nome_recebedor}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-8 pt-6 border-t border-white/5 relative">
                        <div className="absolute left-1/2 top-6 h-full w-[1px] bg-white/5 hidden md:block" />
                        <div className="space-y-3">
                          <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            Retirada
                          </p>
                          <p className="text-gray-300 text-sm font-medium leading-relaxed">{pedido.endereco_coleta}</p>
                        </div>
                        <div className="space-y-3 md:pl-4">
                          <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            Entrega
                          </p>
                          <p className="text-gray-300 text-sm font-medium leading-relaxed">{pedido.endereco_entrega}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center lg:items-end justify-between lg:border-l border-white/5 lg:pl-12 min-w-[260px] gap-6">
                    <div className="text-center lg:text-right group-hover:scale-105 transition-transform">
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Custo Total</p>
                      <div className="flex items-baseline gap-1 justify-center lg:justify-end">
                        <span className="text-sm md:text-lg font-black text-orange-500">R$</span>
                        <p className="text-4xl md:text-6xl font-black text-white tracking-tighter underline decoration-orange-500/20 underline-offset-8">
                          {Number(pedido.valor || 0).toFixed(2).split('.')[0]}
                          <span className="text-xl md:text-2xl opacity-50">.{Number(pedido.valor || 0).toFixed(2).split('.')[1]}</span>
                        </p>
                      </div>
                      <p className="text-[9px] md:text-[10px] text-orange-500/80 font-black mt-3 tracking-widest uppercase bg-orange-500/5 border border-orange-500/10 px-4 py-1.5 rounded-full inline-block">
                        {pedido.distancia_km || 0} KM Percorridos
                      </p>
                    </div>

                    <div className="w-full space-y-3">
                      {pedido.status === 'Aceito' && (
                        <a 
                          href={`https://www.google.com/maps/dir/?api=1&destination=${pedido.coleta_lat},${pedido.coleta_lon}&travelmode=driving`}
                          target="_blank"
                          className="flex items-center justify-center gap-2 w-full bg-blue-500 text-white py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg active:scale-95"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          GPS: Iniciar Rota de Coleta
                        </a>
                      )}

                      {pedido.status === 'Em Trânsito' && (
                        <a 
                          href={`https://www.google.com/maps/dir/?api=1&destination=${pedido.entrega_lat},${pedido.entrega_lon}&travelmode=driving`}
                          target="_blank"
                          className="flex items-center justify-center gap-2 w-full bg-orange-500 text-white py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-orange-600 transition-all shadow-lg active:scale-95"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          GPS: Iniciar Rota de Entrega
                        </a>
                      )}

                      {pedido.status === 'Pendente' && (
                        <div className="flex gap-2 w-full">
                          <button 
                            onClick={async () => {
                               try { await atualizarStatus(pedido.id, 'Aceito'); } 
                               catch (e: any) { toast.error(e.message); }
                            }}
                            className="flex-1 bg-white text-black font-black text-[11px] uppercase tracking-widest py-4 rounded-2xl hover:bg-orange-500 hover:text-white transition-all active:scale-95 shadow-xl"
                          >
                            Aceitar Entrega
                          </button>
                          <button 
                            onClick={async () => {
                               try { await atualizarStatus(pedido.id, 'Recusado'); } 
                               catch (e: any) { toast.error(e.message); }
                            }}
                            className="px-6 border border-white/10 rounded-2xl hover:bg-red-500/20 hover:border-red-500/40 text-gray-400 hover:text-red-500 transition-all active:scale-95"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        </div>
                      )}

                      {pedido.status === 'Aceito' && (
                        <button 
                          onClick={async () => {
                             try { await atualizarStatus(pedido.id, 'Em Trânsito'); } 
                             catch (e: any) { toast.error(e.message); }
                          }}
                          className="w-full bg-[#111113] border border-white/10 text-white font-black text-[11px] uppercase tracking-widest py-4 rounded-2xl hover:bg-white/5 transition-all active:scale-95 shadow-xl"
                        >
                          📦 Informar Coleta Realizada
                        </button>
                      )}

                      {pedido.status === 'Em Trânsito' && (
                        <button 
                          onClick={async () => {
                             try { await atualizarStatus(pedido.id, 'Finalizado'); } 
                             catch (e: any) { toast.error(e.message); }
                          }}
                          className="w-full bg-green-600 text-white font-black text-[11px] uppercase tracking-widest py-4 rounded-2xl hover:bg-green-500 transition-all active:scale-95 shadow-xl"
                        >
                          🏁 Finalizar Entrega
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredOrders.length === 0 && (
          <div className="text-center py-32 bg-white/[0.02] border border-dashed border-white/10 rounded-[3rem] animate-pulse">
            <p className="text-gray-600 text-[10px] font-black uppercase tracking-[0.4em]">Nada por aqui nesta aba</p>
          </div>
        )}
      </div>
    </div>
  );
}
