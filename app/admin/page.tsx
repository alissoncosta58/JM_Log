import { supabase } from '@/lib/supabase';
import OrdersList from './components/OrdersList';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminPage() {
  const { data: initialOrders } = await supabase
    .from('pedidos')
    .select('*')
    .order('created_at', { ascending: false });

  const finalizados = initialOrders?.filter(p => p.status === 'Finalizado') || [];
  const pendentes = initialOrders?.filter(p => p.status === 'Pendente') || [];
  
  const faturamentoTotal = finalizados.reduce((acc, p) => acc + (Number(p.valor) || 0), 0);
  const kmTotal = finalizados.reduce((acc, p) => acc + (Number(p.distancia_km) || 0), 0);

  return (
    <main className="min-h-screen bg-[#050506] text-white p-4 md:p-8 lg:p-12 font-sans selection:bg-orange-500/30">
      <div className="max-w-7xl mx-auto space-y-12 md:space-y-16">
        
        {/* Deep Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 animate-in fade-in slide-in-from-top duration-1000">
          <div className="space-y-4 w-full md:w-auto">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-orange-500 rounded-xl md:rounded-2xl rotate-3 flex items-center justify-center shadow-lg shadow-orange-500/20">
                <svg className="w-5 h-5 md:w-6 md:h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <div>
                <p className="text-orange-500 uppercase tracking-[0.5em] text-[8px] md:text-[10px] font-black leading-none mb-1">Painel Master</p>
                <h1 className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tighter bg-gradient-to-b from-white via-white to-gray-500 bg-clip-text text-transparent italic leading-tight md:leading-[0.8]">
                  COMANDO <span className="not-italic text-[10px] md:text-sm align-top opacity-50 font-medium tracking-normal text-white">v2.0</span>
                </h1>
              </div>
            </div>
          </div>
          
          <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-end gap-4 w-full md:w-auto">
            <p className="text-[9px] md:text-[10px] text-gray-600 font-bold uppercase tracking-widest order-2 md:order-1">{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}</p>
            <Link href="/solicitar" className="group relative px-6 md:px-8 py-3 md:py-4 bg-white text-black font-black text-[9px] md:text-[11px] uppercase tracking-[0.2em] rounded-xl md:rounded-2xl overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-2xl order-1 md:order-2">
              <span className="relative z-10">Criar Nova Missão</span>
              <div className="absolute inset-0 bg-orange-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            </Link>
          </div>
        </header>
          
        {/* High Performance Stats Center */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-6">
           {/* Card Principal: Receita Realizada */}
           <div className="md:col-span-5 bg-gradient-to-br from-[#111113] to-[#080809] border border-white/5 p-8 md:p-10 rounded-[3.5rem] relative overflow-hidden group shadow-2xl">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-green-500/5 rounded-full blur-[80px]" />
              <div className="relative z-10 space-y-6">
                <div className="flex justify-between items-center">
                  <p className="text-[10px] text-gray-500 uppercase font-black tracking-[0.3em]">Receita Realizada (PIX)</p>
                  <span className="px-3 py-1 bg-green-500/10 text-green-500 text-[8px] font-black rounded-full border border-green-500/20">CONFIRMADO</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-green-500">R$</span>
                  <h3 className="text-6xl md:text-8xl font-black italic tracking-tighter text-white">
                    {faturamentoTotal.toFixed(2).split('.')[0]}
                    <span className="text-2xl md:text-3xl opacity-20">,{faturamentoTotal.toFixed(2).split('.')[1]}</span>
                  </h3>
                </div>
                <div className="flex items-center gap-6 pt-4 border-t border-white/5">
                  <div className="space-y-1">
                    <p className="text-[8px] text-gray-600 font-black uppercase">Entregas</p>
                    <p className="text-xl font-black italic">{finalizados.length}</p>
                  </div>
                  <div className="w-[1px] h-8 bg-white/5" />
                  <div className="space-y-1">
                    <p className="text-[8px] text-gray-600 font-black uppercase">Taxa Médora</p>
                    <p className="text-xl font-black italic">R$ {(faturamentoTotal / (finalizados.length || 1)).toFixed(0)}</p>
                  </div>
                </div>
              </div>
           </div>

           {/* Card Secundário: Em Trânsito */}
           <div className="md:col-span-4 bg-[#0d0d0f] border border-white/5 p-8 md:p-10 rounded-[3.5rem] flex flex-col justify-between group hover:border-orange-500/30 transition-all relative">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <svg className="w-20 h-20 text-orange-500" fill="currentColor" viewBox="0 0 24 24"><path d="M21 16.5c0 .38-.21.71-.53.88l-7.9 4.44c-.16.08-.33.12-.51.12s-.35-.04-.51-.12l-7.9-4.44c-.32-.17-.53-.5-.53-.88V7.5c0-.38.21-.71.53-.88l7.9-4.44c.16-.08.33-.12.51-.12s.35.04.51.12l7.9 4.44c.32.17.53.5.53.88v9z" /></svg>
              </div>
              <div className="space-y-6">
                <p className="text-[10px] text-gray-600 uppercase font-black tracking-widest">Aguardando Recebimento</p>
                <div className="flex items-baseline gap-2">
                   <span className="text-lg font-black text-orange-500">R$</span>
                   <h3 className="text-4xl md:text-5xl font-black italic">
                      {pendentes.reduce((acc, p) => acc + (Number(p.valor) || 0), 0).toFixed(0)}
                      <span className="text-xl opacity-20">.00</span>
                   </h3>
                </div>
                <p className="text-[9px] text-orange-500/50 font-black uppercase tracking-tighter">Valores em rota ou pendentes</p>
              </div>
           </div>

           {/* Stats Compactos */}
           <div className="md:col-span-3 space-y-6">
              <div className="bg-[#0d0d0f] border border-white/5 p-6 rounded-[2.5rem] flex items-center justify-between">
                <div>
                  <p className="text-[8px] text-gray-600 font-black uppercase tracking-widest mb-1">Total Rodado</p>
                  <p className="text-2xl font-black italic">{kmTotal.toFixed(0)} <span className="text-[10px] text-blue-500 uppercase not-italic">km</span></p>
                </div>
                <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
                </div>
              </div>
              
              <div className="bg-orange-500 p-6 rounded-[2.5rem] shadow-xl shadow-orange-500/20 group cursor-pointer hover:scale-105 transition-all">
                <p className="text-[8px] text-black/60 font-black uppercase tracking-widest mb-1">Missões Totais</p>
                <div className="flex items-center justify-between">
                  <p className="text-3xl font-black italic text-black">{initialOrders?.length ?? 0}</p>
                  <div className="w-10 h-10 bg-black/10 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                </div>
              </div>
           </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4 mb-4">
             <h2 className="text-xl font-black uppercase tracking-widest italic text-white/80">Fluxo de Pedidos</h2>
             <div className="flex-1 h-[1px] bg-white/5" />
          </div>
          <OrdersList initialOrders={initialOrders || []} />
        </section>
      </div>
    </main>
  );
}
