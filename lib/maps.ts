const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving';

interface Coordenada {
  lat: number;
  lon: number;
}

async function geocode(endereco: string): Promise<Coordenada> {
  // Limpa o endereço mas MANTÉM os traços para BRs e CEPs
  const limpar = (str: string) => str.replace(/ - /g, ', ').trim();
  
  const tentarBusca = async (q: string): Promise<any> => {
    // Adicionado parâmetros para melhorar a precisão no Brasil
    const url = `${NOMINATIM_URL}?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=br&addressdetails=1`;
    const res = await fetch(url, { headers: { 'User-Agent': 'jm-log-pro/1.3' } });
    if (!res.ok) return null;
    const data = await res.json();
    return (data && data.length > 0) ? data[0] : null;
  };

  const queryOriginal = limpar(endereco);
  
  // 1. Tenta a busca completa
  let result = await tentarBusca(queryOriginal);

  // 2. Se falhar e tiver detalhes (vírgulas), tenta remover o primeiro bloco (ex: nome de empresa/bairro)
  if (!result && queryOriginal.includes(',')) {
    const partes = queryOriginal.split(',');
    if (partes.length > 1) {
      // Tenta tirar o que vem antes da primeira vírgula (que geralmente é o detalhe específico)
      const simplificado = partes.slice(1).join(',').trim();
      result = await tentarBusca(simplificado);
    }
  }

  // 3. Fallback crítico: Se ainda falhar, busca apenas a Cidade e Estado informados
  if (!result) {
    const partes = queryOriginal.split(',');
    const cidadeEstado = partes.slice(-2).join(',').trim();
    result = await tentarBusca(cidadeEstado);
  }

  if (!result) {
    throw new Error(`Não conseguimos localizar "${endereco}". Tente informar apenas a Rua e Cidade.`);
  }

  return { lat: parseFloat(result.lat), lon: parseFloat(result.lon) };
}

export async function calcularDistancia(
  origem: string,
  destino: string
): Promise<{ distanciaKm: number, coords: { origem: Coordenada, destino: Coordenada } }> {
  const [coordOrigem, coordDestino] = await Promise.all([
    geocode(origem),
    geocode(destino),
  ]);

  const osrmRes = await fetch(
    `${OSRM_URL}/${coordOrigem.lon},${coordOrigem.lat};${coordDestino.lon},${coordDestino.lat}?overview=full&geometries=geojson`
  );

  if (!osrmRes.ok) {
    console.error(`OSRM Error: ${osrmRes.status} ${osrmRes.statusText}`);
    throw new Error('Falha ao calcular rota.');
  }

  const osrmData = await osrmRes.json();

  if (!osrmData.routes?.length) {
    throw new Error('Rota não encontrada entre os endereços informados.');
  }

  return { 
    distanciaKm: osrmData.routes[0].distance / 1000,
    coords: { origem: coordOrigem, destino: coordDestino }
  };
}

export function calcularValor(distanciaKm: number): number {
  // R$ 10,00 Taxa de Saída + R$ 2,50 por KM (Arredondado para cima)
  const kmArredondado = Math.ceil(distanciaKm);
  return 10 + (2.5 * kmArredondado);
}
