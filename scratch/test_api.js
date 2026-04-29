
async function test() {
  const payload = {
    nome: "Teste Bot",
    telefone: "11999999999",
    endereco_coleta: "Rua Vergueiro, 1000, São Paulo, SP",
    endereco_entrega: "Rua Oscar Freire, 500, São Paulo, SP"
  };

  try {
    const res = await fetch("http://localhost:3000/api/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    
    console.log("Status:", res.status);
    const data = await res.json();
    console.log("Data:", JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Fetch error:", err);
  }
}

test();
