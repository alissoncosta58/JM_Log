'use server';

import { supabase } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';

const STATUS_VALIDOS = ['Aceito', 'Em Trânsito', 'Finalizado', 'Recusado'] as const;
type StatusValido = typeof STATUS_VALIDOS[number];

export async function atualizarStatus(id: string, status: StatusValido) {
  if (!STATUS_VALIDOS.includes(status)) {
    throw new Error('Status inválido.');
  }

  const { error } = await supabase
    .from('pedidos')
    .update({ status })
    .eq('id', id);

  if (error) throw new Error(error.message);

  revalidatePath('/admin');
  revalidatePath(`/rastreio/${id}`);
}
