import { NextRequest, NextResponse } from 'next/server';
import { calcularDistancia, calcularValor } from '@/lib/maps';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const coleta = String(body?.coleta ?? '').trim();
    const entrega = String(body?.entrega ?? '').trim();

    if (!coleta || !entrega) {
      return NextResponse.json(
        { error: 'Endereços de coleta e entrega são obrigatórios.' },
        { status: 400 }
      );
    }

    const { distanciaKm, coords } = await calcularDistancia(coleta, entrega);
    const valor = calcularValor(distanciaKm);

    return NextResponse.json({
      distancia: parseFloat(distanciaKm.toFixed(2)),
      valor: parseFloat(valor.toFixed(2)),
      coords
    });
  } catch (err: unknown) {
    console.error('ERRO API CALCULAR:', err);
    const message = err instanceof Error ? err.message : 'Erro ao calcular distância.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
