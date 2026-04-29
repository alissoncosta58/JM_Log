'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';

const Map = dynamic(() => import('../components/Map'), { ssr: false });

interface Resultado {
  distancia: number;
  valor: number;
  coords: {
    origem: { lat: number; lon: number };
    destino: { lat: number; lon: number };
  };
}

export default function SolicitarPage() {
  const [form, setForm] = useState({ nome: '', telefone: '', coleta: '', entrega: '', nome_recebedor: '' });
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmado, setConfirmado] = useState<string | null>(null);

  const handle = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const calcular = async () => {
    if (!form.coleta || !form.entrega) return;
    setLoading(true);
    setResultado(null);
    try {
      const res = await fetch('/api/calcular', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coleta: form.coleta, entrega: form.entrega }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao calcular rota.');
      setResultado(data);
      toast.info("Rota calculada com sucesso!");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  const confirmar = async () => {
    if (!resultado) return;
    setLoading(true);
    try {
      const requestId = crypto.randomUUID(); // Idempotency token
      
      const res = await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: requestId,
          nome: form.nome,
          telefone: form.telefone,
          endereco_coleta: form.coleta,
          endereco_entrega: form.entrega,
          distancia_km: resultado.distancia,
          valor: resultado.valor,
          nome_recebedor: form.nome_recebedor,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar pedido.');
      setConfirmado(data.pedido.id);
      toast.success("Pedido enviado! O admin já foi notificado.");
    } catch (e: any) {
      toast.error("Erro ao processar seu pedido.");
    } finally {
      setLoading(false);
    }
  };

  if (confirmado) {
    const trackLink = `${window.location.origin}/rastreio/${confirmado}`;

    return (
      <main className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6 font-sans">
        <div className="absolute inset-0 bg-orange-500/5 blur-[120px] rounded-full pointer-events-none" />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 w-full max-w-lg bg-[#111113] border border-white/10 p-8 md:p-12 rounded-3xl md:rounded-[3.5rem] text-center space-y-8 shadow-2xl"
        >
          <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto border border-green-500/20 shadow-[0_0_40px_rgba(34,197,94,0.1)]">
            <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tighter text-white font-display">Pedido enviado!</h1>
            <p className="text-gray-500 font-medium text-sm">Sua solicitação já chegou no radar da JM Log.</p>
          </div>
          
          <div className="space-y-4">
            <Link 
              href={`/rastreio/${confirmado}`}
              className="block w-full bg-orange-600 text-white font-black uppercase tracking-widest text-[11px] py-5 rounded-2xl hover:bg-orange-500 transition-all duration-500 shadow-xl shadow-orange-600/20 active:scale-95"
            >
              Acompanhar Entrega Agora
            </Link>
            <button 
              onClick={() => {
                navigator.clipboard.writeText(trackLink);
                toast.success("Link copiado para o WhatsApp!");
              }}
              className="block w-full bg-white/5 text-gray-400 font-black uppercase tracking-widest text-[11px] py-5 rounded-2xl hover:bg-white/10 hover:text-white transition-all duration-500 border border-white/5"
            >
              Copiar Link de Rastreio
            </button>
            <Link 
              href="/" 
              className="block w-full text-gray-600 font-bold uppercase tracking-widest text-[9px] hover:text-white transition-all"
            >
              Voltar ao Início
            </Link>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white p-6 md:p-12 selection:bg-orange-500/30 font-sans">
      <div className="max-w-xl mx-auto space-y-12">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Link href="/" className="group inline-flex items-center gap-2 text-gray-500 hover:text-white transition-colors">
            <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
            <span className="text-[10px] uppercase font-black tracking-widest">Sair</span>
          </Link>
        </motion.div>

         <header className="space-y-2">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3"
            >
               <span className="w-8 md:w-10 h-[2px] bg-orange-500" />
               <span className="text-orange-500 uppercase tracking-[0.4em] text-[8px] md:text-[10px] font-black italic">Operações JM Log</span>
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter italic bg-gradient-to-b from-white to-gray-500 bg-clip-text text-transparent font-display"
            >
             Solicitar Rota
            </motion.h1>
         </header>

        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[#111113] border border-white/5 p-6 md:p-8 lg:p-10 rounded-3xl md:rounded-[3rem] shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                <svg className="w-24 md:w-40 h-24 md:h-40" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71L12 2z" /></svg>
            </div>

            <div className="space-y-8 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                   <label className="text-[10px] uppercase font-black tracking-widest text-gray-500 ml-4">Quem solicita?</label>
                   <input
                    name="nome" placeholder="John Wick" value={form.nome} onChange={handle}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-5 outline-none focus:border-orange-500/50 focus:bg-white/5 transition-all font-medium placeholder:text-gray-800"
                   />
                </div>
                <div className="space-y-3">
                   <label className="text-[10px] uppercase font-black tracking-widest text-gray-500 ml-4">WhatsApp de Contato</label>
                   <input
                    name="telefone" placeholder="64 9 9999 9999" value={form.telefone} onChange={handle}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-5 outline-none focus:border-orange-500/50 focus:bg-white/5 transition-all font-medium placeholder:text-gray-800"
                   />
                </div>
              </div>

              <div className="space-y-3">
                 <label className="text-[10px] uppercase font-black tracking-widest text-gray-500 ml-4">Endereço de Coleta</label>
                 <input
                   name="coleta" placeholder="Rua Central, 123... (Itumbiara/GO)" value={form.coleta} onChange={handle}
                   className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-5 outline-none focus:border-orange-500/50 focus:bg-white/5 transition-all font-medium placeholder:text-gray-800"
                 />
              </div>

              <div className="space-y-3">
                 <label className="text-[10px] uppercase font-black tracking-widest text-gray-500 ml-4">Endereço de Entrega</label>
                 <input
                   name="entrega" placeholder="Avenida Principal, 456... (Itumbiara/GO)" value={form.entrega} onChange={handle}
                   className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-5 outline-none focus:border-orange-500/50 focus:bg-white/5 transition-all font-medium placeholder:text-gray-800"
                 />
              </div>

              <div className="space-y-3">
                 <label className="text-[10px] uppercase font-black tracking-widest text-gray-500 ml-4">Quem recebe no destino?</label>
                 <input
                   name="nome_recebedor" placeholder="Ex: Portaria ou Nome da Pessoa" value={form.nome_recebedor} onChange={handle}
                   className="w-full bg-white/[0.03] border border-orange-500/10 rounded-2xl px-6 py-5 outline-none focus:border-orange-500/50 focus:bg-white/5 transition-all font-medium placeholder:text-gray-800"
                 />
              </div>

              <button
                onClick={calcular}
                disabled={loading || !form.nome || !form.telefone || !form.coleta || !form.entrega}
                className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-20 text-white font-black uppercase tracking-[0.2em] text-[11px] py-6 rounded-2xl transition-all shadow-xl active:scale-95 group"
              >
                {loading ? 'Processando Sistema...' : (
                  <span className="flex items-center justify-center gap-2">
                    Calcular Orçamento Premium
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </span>
                )}
              </button>
            </div>
          </motion.div>

          <AnimatePresence>
            {resultado && (
              <motion.div 
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-orange-500 p-[1.5px] rounded-[3rem] shadow-[0_20px_60px_-15px_rgba(249,115,22,0.3)] overflow-hidden"
              >
                 <div className="bg-[#111113] p-6 md:p-10 rounded-3xl md:rounded-[3rem] space-y-6 md:space-y-8">
                  <div className="flex flex-col sm:flex-row justify-between items-center sm:items-end border-b border-white/5 pb-6 md:pb-8 font-display gap-4 sm:gap-0">
                    <div className="text-center sm:text-left">
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1 md:mb-2">Distância Estimada</p>
                      <p className="text-3xl md:text-4xl font-black italic">{resultado.distancia} <span className="text-[10px] text-orange-500 font-black uppercase tracking-tighter">KM</span></p>
                    </div>
                    <div className="text-center sm:text-right">
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1 md:mb-2">Investimento Total</p>
                      <p className="text-4xl md:text-6xl font-black italic tracking-tighter">R$ {resultado.valor.toFixed(2).split('.')[0]}<span className="text-xl md:text-2xl opacity-40">,{resultado.valor.toFixed(2).split('.')[1]}</span></p>
                    </div>
                  </div>

                  <div className="relative group">
                    <div className="absolute -inset-1 bg-orange-500/20 rounded-[2rem] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                    <Map coleta={resultado.coords.origem} entrega={resultado.coords.destino} />
                  </div>
                  
                  <button 
                    onClick={confirmar} 
                    disabled={loading} 
                    className="w-full bg-white text-black font-black uppercase tracking-[0.3em] text-[12px] py-7 rounded-2xl hover:bg-orange-500 hover:text-white transition-all shadow-2xl active:scale-95"
                  >
                    {loading ? 'Efetuando Gravação...' : 'Confirmar e Chamar Agora'}
                  </button>

                  <p className="text-[9px] text-center text-gray-600 uppercase font-bold tracking-[0.2em]">Pagamento na coleta ou entrega via PIX</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}

