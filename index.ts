import { serve } from "bun";

const server = serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    let path = url.pathname;
    
    // Rota padrão para o index.html
    if (path === "/") path = "/index.html";

    const file = Bun.file(`./public${path}`);
    
    // Se o arquivo existir na pasta public, nós o servimos
    if (await file.exists()) {
      return new Response(file);
    }
    
    return new Response("Página não encontrada", { status: 404 });
  },
});

console.log(`🚀 Servidor de Clean Code rodando em http://localhost:${server.port}`);    