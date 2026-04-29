import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#050505] text-white selection:bg-orange-500/30 overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-12">
        {/* Navigation / Logo */}
        <nav className="flex justify-between items-center mb-12 md:mb-24 animate-in fade-in slide-in-from-top duration-1000">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg md:rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(249,115,22,0.4)]">
              <span className="text-white text-base md:text-xl font-bold italic">JM</span>
            </div>
            <span className="text-xl md:text-2xl font-black tracking-tighter text-white">Log</span>
          </div>
          <Link 
            href="/admin" 
            className="text-[9px] md:text-[10px] uppercase font-black tracking-[0.2em] text-gray-500 hover:text-white transition-colors"
          >
            Painel Operacional
          </Link>
        </nav>

        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-left duration-1000 delay-200 text-center lg:text-left">
            <div>
              <span className="inline-block px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[10px] font-black uppercase tracking-widest mb-6">
                Logística de Ultra Velocidade
              </span>
              <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] mb-6">
                Sua entrega no <br />
                <span className="bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 bg-clip-text text-transparent italic">
                  Próximo Segundo
                </span>
              </h1>
              <p className="text-gray-400 text-base md:text-xl max-w-lg mx-auto lg:mx-0 leading-relaxed font-medium">
                Cálculo de rota em tempo real, transparência total no preço e agilidade que o seu negócio exige.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-center justify-center lg:justify-start">
              <Link
                href="/solicitar"
                className="w-full sm:w-auto group relative bg-white text-black font-black uppercase tracking-widest text-[11px] px-8 py-5 rounded-2xl hover:bg-orange-500 hover:text-white transition-all duration-500 text-center shadow-[0_20px_40px_-10px_rgba(255,255,255,0.2)] hover:shadow-orange-500/30 active:scale-95"
              >
                Solicitar agora
                <span className="ml-2 group-hover:translate-x-1 transition-transform inline-block">→</span>
              </Link>
              <div className="w-full sm:w-auto bg-white/5 border border-white/10 px-6 py-4 rounded-2xl backdrop-blur-xl flex flex-col justify-center text-center sm:text-left">
                <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest leading-none mb-1">Preço Inicial</p>
                <p className="text-xl font-black tracking-tighter">R$ 5,00</p>
              </div>
            </div>

            <div className="flex items-center justify-center lg:justify-start gap-8 pt-6">
              <div className="flex -space-x-4">
                {[1,2,3].map(i => (
                   <div key={i} className={`w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-[#050505] bg-gray-600`} />
                ))}
              </div>
              <p className="text-[10px] md:text-xs text-gray-500 font-bold uppercase tracking-widest text-left">
                +1.200 Entregas<br/><span className="text-gray-400">concluídas hoje</span>
              </p>
            </div>
          </div>

          <div className="relative animate-in fade-in zoom-in duration-1000 delay-500">
             <div className="absolute -inset-10 bg-orange-500/20 blur-[100px] rounded-full animate-pulse" />
             <div className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden border border-white/10 shadow-3xl bg-gray-900 group">
                <img 
                  src="/jm_log_hero_delivery_1776520661783.png" 
                  alt="Delivery Hero" 
                  className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-1000"
                />
                <div className="absolute inset-x-6 bottom-6 p-6 bg-black/60 backdrop-blur-2xl border border-white/10 rounded-3xl">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] text-orange-500 uppercase font-bold tracking-widest mb-1">Tempo Médio</p>
                      <p className="text-2xl font-black tracking-tighter leading-none">12 MIN</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-1">Carga Max</p>
                      <p className="text-lg font-black tracking-tighter leading-none">20 KG</p>
                    </div>
                  </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </main>
  );
}
