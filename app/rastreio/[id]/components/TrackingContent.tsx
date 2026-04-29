'use client';

import { useEffect, useState } from 'react';
import { supabaseClient } from '@/lib/supabase-client';
import { toast } from 'sonner';

import dynamic from 'next/dynamic';

const Map = dynamic(() => import('../../../components/Map'), { ssr: false });

interface Pedido {
  id: string;
  status: string;
  valor: number;
  distancia_km: number;
  nome: string;
  coleta_lat: number;
  coleta_lon: number;
  entrega_lat: number;
  entrega_lon: number;
}

export default function TrackingContent({ initialPedido }: { initialPedido: Pedido }) {
  const [pedido, setPedido] = useState(initialPedido);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const channel = supabaseClient
      .channel('pedido_status')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'app',
          table: 'pedidos',
          filter: `id=eq.${pedido.id}`,
        },
        (payload) => {
          setPedido(payload.new as Pedido);
          toast.info(`Status atualizado: ${payload.new.status}`);
        }
      )
      .subscribe();

    return () => {
      supabaseClient.removeChannel(channel);
    };
  }, [pedido.id]);

  const handleCancel = async () => {
    if (!confirm('Tem certeza que deseja cancelar o pedido?')) return;
    setLoading(true);
    try {
      const { error } = await supabaseClient
        .from('pedidos')
        .update({ status: 'Recusado' })
        .eq('id', pedido.id)
        .eq('status', 'Pendente');

      if (error) throw error;
      toast.success('Pedido cancelado com sucesso.');
    } catch (e) {
      toast.error('Erro ao cancelar pedido. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { label: 'Solicitado', status: 'Pendente', icon: '📝', desc: 'Pedido recebido pelo sistema' },
    { label: 'Aceito', status: 'Aceito', icon: '🛵', desc: 'Entregador a caminho da coleta' },
    { label: 'Em Trânsito', status: 'Em Trânsito', icon: '📦', desc: 'Pacote retirado, a caminho do destino' },
    { label: 'Finalizado', status: 'Finalizado', icon: '🎯', desc: 'Entrega concluída com sucesso' }
  ];

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="bg-[#111113] border border-white/5 p-6 md:p-8 rounded-3xl md:rounded-[2.5rem] relative overflow-hidden animate-in fade-in slide-in-from-bottom duration-1000">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div className="flex flex-col gap-2">
            <span className={`w-fit px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all duration-500 ${
              pedido.status === 'Pendente' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
              pedido.status === 'Aceito' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.1)]' :
              pedido.status === 'Em Trânsito' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.1)]' :
              pedido.status === 'Finalizado' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
              'bg-red-500/10 text-red-500 border-red-500/20'
            }`}>
              {pedido.status === 'Aceito' ? '🎯 Entregador em rota de coleta' : 
               pedido.status === 'Em Trânsito' ? '🚚 Realizando entrega' : 
               pedido.status === 'Finalizado' ? '✅ Entrega Finalizada' :
               pedido.status}
            </span>
            {pedido.status === 'Pendente' && (
              <button 
                onClick={handleCancel}
                disabled={loading}
                className="w-fit text-[9px] text-gray-500 hover:text-red-500 uppercase font-black tracking-widest transition-colors ml-1"
              >
                {loading ? 'Cancelando...' : 'Cancelar Pedido'}
              </button>
            )}
          </div>
        </div>

        <div className="space-y-10 relative">
          <div className="absolute left-[19px] top-2 bottom-2 w-[2px] bg-white/5" />

          {steps.map((step, i) => {
            const statusOrder = ['Pendente', 'Aceito', 'Em Trânsito', 'Finalizado'];
            const currentIndex = statusOrder.indexOf(pedido.status === 'Recusado' ? 'Pendente' : pedido.status);
            const stepIndex = i;
            
            const isDone = stepIndex < currentIndex || pedido.status === 'Finalizado';
            const isCurrent = stepIndex === currentIndex && pedido.status !== 'Finalizado';

            return (
              <div key={i} className={`flex gap-6 items-start transition-all duration-700 ${isDone || isCurrent ? 'opacity-100' : 'opacity-20'}`}>
                <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                  isDone ? 'bg-orange-500 border-orange-500 shadow-[0_0_25px_rgba(249,115,22,0.4)]' : 
                  isCurrent ? 'bg-white border-white animate-pulse shadow-[0_0_30px_rgba(255,255,255,0.2)]' : 
                  'bg-[#111113] border-white/10'
                }`}>
                  <span className={`text-sm ${isCurrent ? 'text-black' : 'text-white'}`}>{step.icon}</span>
                </div>
                <div className="space-y-1 font-display">
                  <p className={`text-sm font-black uppercase tracking-widest ${isCurrent ? 'text-orange-500' : isDone ? 'text-white' : 'text-gray-500'}`}>{step.label}</p>
                  <p className="text-xs text-gray-500 font-medium font-sans">
                    {pedido.status === 'Recusado' && i === 0 ? 'O pedido foi recusado ou cancelado.' : step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {pedido.coleta_lat && pedido.entrega_lat && (
          <div className="mt-10 border-t border-white/5 pt-10">
            <p className="text-[10px] text-gray-600 uppercase font-black tracking-widest mb-4">Mapa de Trânsito</p>
            <Map 
              coleta={{ lat: Number(pedido.coleta_lat), lon: Number(pedido.coleta_lon) }} 
              entrega={{ lat: Number(pedido.entrega_lat), lon: Number(pedido.entrega_lon) }} 
            />
          </div>
        )}

        <div className="mt-12 pt-8 border-t border-white/5 grid grid-cols-2 gap-8 font-display">
           <div className="space-y-4">
              <div>
                <p className="text-[10px] text-gray-600 uppercase font-black tracking-widest mb-1">Valor da Missão</p>
                <p className="text-2xl font-black tracking-tight text-white italic">R$ {Number(pedido.valor).toFixed(2)}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-600 uppercase font-black tracking-widest mb-1 font-sans opacity-50">#ID do Protocolo</p>
                <p className="text-[10px] font-mono text-gray-500">{pedido.id.slice(0,18)}...</p>
              </div>
           </div>
           <div className="text-right space-y-4">
              <div>
                <p className="text-[10px] text-gray-600 uppercase font-black tracking-widest mb-1">Distância</p>
                <p className="text-2xl font-black tracking-tight text-orange-500 italic">{pedido.distancia_km} KM</p>
              </div>
              {pedido.nome_recebedor && (
                <div>
                  <p className="text-[10px] text-blue-500 uppercase font-black tracking-widest mb-1">Destinatário</p>
                  <p className="text-xs font-black text-white italic truncate">{pedido.nome_recebedor}</p>
                </div>
              )}
           </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-white/[0.03] to-white/[0.01] p-6 md:p-10 rounded-3xl md:rounded-[3rem] border border-white/10 text-center space-y-6 shadow-2xl">
         <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mb-2">
               <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
            </div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.3em]">Suporte Direto</p>
            <p className="text-sm text-gray-500 font-medium max-w-[200px] mx-auto">Alguma dúvida ou instrução especial para o entregador?</p>
         </div>
         <a 
          href={`https://wa.me/5564993132717?text=Olá, sou ${pedido.nome}, gostaria de informações sobre o meu pedido #${pedido.id.slice(0,5)}`} 
          className="inline-flex w-full items-center justify-center gap-3 bg-green-500 text-black px-6 py-5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] hover:bg-green-400 transition-all shadow-[0_10px_30px_rgba(34,197,94,0.3)] active:scale-95"
         >
            Acionar Central JM Log
         </a>
      </div>
    </div>
  );
}
