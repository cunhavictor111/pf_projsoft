const methods = ['GET', 'POST', 'DELETE'];

function error(message, status, headers = {}) {
  return Response.json({ message }, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  });
}

export default {
  async fetch(request) {
    if (!methods.includes(request.method)) {
      return error('Método não permitido.', 405, { Allow: methods.join(', ') });
    }

    const authorization = request.headers.get('authorization');
    if (!authorization) {
      return error('Entre para acessar os eventos.', 401, { 'WWW-Authenticate': 'Bearer' });
    }

    const backend = URL.parse(process.env.BACKEND_URL ?? '');
    if (backend?.protocol !== 'https:' || backend.username || backend.password) {
      return error('Configure a URL HTTPS da API na Vercel.', 503);
    }

    const destination = new URL('/evento', backend.origin);
    destination.search = new URL(request.url).search;
    const headers = new Headers({ Authorization: authorization });
    const contentType = request.headers.get('content-type');
    if (contentType) headers.set('Content-Type', contentType);

    try {
      const upstream = await fetch(destination, {
        method: request.method,
        headers,
        body: request.method === 'POST' ? await request.text() : undefined,
        redirect: 'error',
        signal: AbortSignal.timeout(12_000),
      });

      const responseHeaders = new Headers({ 'Cache-Control': 'no-store' });
      for (const header of ['content-type', 'www-authenticate']) {
        if (upstream.headers.has(header)) responseHeaders.set(header, upstream.headers.get(header));
      }

      return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
    } catch {
      return error('A API de eventos está indisponível. Tente novamente.', 502);
    }
  },
};
