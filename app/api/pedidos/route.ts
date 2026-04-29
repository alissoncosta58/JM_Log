import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';
import { calcularDistancia, calcularValor } from '@/lib/maps';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, nome, telefone, endereco_coleta, endereco_entrega, nome_recebedor } = body;

    // 🛡️ Validação robusta de campos
    if (!nome || nome.length < 2 || !telefone || telefone.length < 8 || !endereco_coleta || !endereco_entrega) {
      return NextResponse.json({ error: 'Dados insuficientes ou inválidos para processar a rota.' }, { status: 400 });
    }

    // 🛡️ SEGURANÇA: Recalcula tudo no servidor. 
    // Ignora quilometragem ou valores que venham do cliente para evitar fraudes.
    const { distanciaKm, coords } = await calcularDistancia(endereco_coleta, endereco_entrega);
    const valorFinal = calcularValor(distanciaKm);

    const { data, error } = await supabase
      .from('pedidos')
      .insert([
        {
          id: id || undefined, // Usa o UUID gerado no cliente (idempotência)
          nome,
          telefone,
          endereco_coleta,
          endereco_entrega,
          nome_recebedor,
          distancia_km: Math.ceil(distanciaKm),
          valor: valorFinal,
          status: 'Pendente',
          coleta_lat: coords.origem.lat,
          coleta_lon: coords.origem.lon,
          entrega_lat: coords.destino.lat,
          entrega_lon: coords.destino.lon,
          org_id: '00000000-0000-0000-0000-000000000000'
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Supabase Insert Error:', error);
      return NextResponse.json({ error: error.message, details: error.details }, { status: 500 });
    }

    return NextResponse.json({ success: true, pedido: data });
  } catch (error: any) {
    console.error('Fatal API Error:', error);
    return NextResponse.json({ 
      error: error.message || 'Erro interno.',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined 
    }, { status: 500 });
  }
}
