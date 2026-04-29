import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import TrackingContent from './components/TrackingContent';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function RastreioPage({ params }: { params: { id: string } }) {
  const { data: pedido, error } = await supabase
    .from('pedidos')
    .select('*')
    .eq('id', params.id)
    .single();

  if (error || !pedido) {
    return (
      <main className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-black italic font-display">Ops!</h1>
          <p className="text-gray-500">Pedido não encontrado ou ID inválido.</p>
          <Link href="/" className="text-orange-500 hover:underline text-sm font-bold uppercase tracking-widest">Voltar ao início</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white p-6 md:p-12 selection:bg-orange-500/30">
      <div className="max-w-xl mx-auto space-y-12">
        <header className="space-y-2 animate-in fade-in slide-in-from-top duration-700">
           <div className="flex items-center gap-2">
              <span className="w-8 h-[2px] bg-orange-500" />
              <span className="text-orange-500 uppercase tracking-[0.3em] text-[10px] font-bold">Rastreio em Tempo Real</span>
           </div>
           <h1 className="text-5xl font-black tracking-tighter bg-gradient-to-b from-white to-gray-500 bg-clip-text text-transparent italic font-display">Status da Entrega</h1>
        </header>

        <TrackingContent initialPedido={pedido} />
      </div>
    </main>
  );
}

