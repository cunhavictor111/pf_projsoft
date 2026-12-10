import { createAuth0Client } from '@auth0/auth0-spa-js';
import './style.css';

const config = {
  domain: import.meta.env.VITE_AUTH0_DOMAIN,
  clientId: import.meta.env.VITE_AUTH0_CLIENT_ID,
  authorizationParams: {
    audience: import.meta.env.VITE_AUTH0_AUDIENCE,
    redirect_uri: window.location.origin,
  },
};

const byId = (id) => document.getElementById(id);
const form = byId('event-form');
const list = byId('events');
const dialog = byId('delete-dialog');
const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' });
let auth;
let events = [];
let selectedEvent;

function showMessage(id, message = '') {
  const element = byId(id);
  element.textContent = message;
  element.hidden = !message;
}

async function requestEvents({ method = 'GET', id, data } = {}) {
  let token;
  try {
    token = await auth.getTokenSilently();
  } catch {
    throw new Error('Não foi possível renovar a sessão. Saia e entre novamente.');
  }

  const url = new URL('/api/evento', window.location.origin);
  if (id !== undefined) url.searchParams.set('id', id);
  const headers = { Authorization: `Bearer ${token}` };
  if (data) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined,
    });
  } catch {
    throw new Error('Não foi possível conectar à API. Tente novamente.');
  }

  if (response.status === 204) return;
  if (response.status === 401) throw new Error('A API recusou a autenticação. Saia e entre novamente.');

  const result = await response.json().catch(() => null);
  if (!response.ok || result === null) {
    throw new Error(result?.message || `Não foi possível concluir a operação (HTTP ${response.status}).`);
  }
  return result;
}

function renderEvents() {
  const sorted = [...events].sort((first, second) => first.dataEvento.localeCompare(second.dataEvento));

  const items = sorted.map((event) => {
    const item = document.createElement('li');
    const details = document.createElement('div');
    const date = document.createElement('time');
    const title = document.createElement('h3');
    const description = document.createElement('p');
    const contact = document.createElement('p');
    const remove = document.createElement('button');

    date.dateTime = event.dataEvento;
    date.textContent = dateFormat.format(new Date(`${event.dataEvento}Z`));
    title.textContent = event.titulo;
    description.textContent = event.descricao;
    contact.className = 'contact';
    contact.textContent = `${event.local} · ${event.emailOrganizador || 'E-mail não informado'}`;

    remove.type = 'button';
    remove.className = 'button remove';
    remove.textContent = 'Excluir';
    remove.setAttribute('aria-label', `Excluir ${event.titulo}`);
    remove.addEventListener('click', () => {
      selectedEvent = event;
      byId('delete-message').textContent = `Confirme a exclusão de “${event.titulo}”.`;
      dialog.returnValue = 'cancel';
      dialog.showModal();
    });

    details.append(date, title, description, contact);
    item.append(details, remove);
    return item;
  });

  list.replaceChildren(...items);
  byId('empty').hidden = items.length > 0;
}

async function perform(operation, progress, success) {
  showMessage('error');
  showMessage('status', progress);
  byId('event-fields').disabled = true;
  byId('save').disabled = true;
  byId('refresh').disabled = true;
  list.inert = true;

  try {
    await operation();
    showMessage('status', success);
  } catch (error) {
    showMessage('status');
    showMessage('error', error.message);
  } finally {
    byId('event-fields').disabled = false;
    byId('save').disabled = false;
    byId('refresh').disabled = false;
    list.inert = false;
  }
}

function loadEvents() {
  return perform(async () => {
    events = await requestEvents();
    renderEvents();
  }, 'Carregando eventos…');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  for (const field in data) data[field] = data[field].trim();

  void perform(async () => {
    const created = await requestEvents({ method: 'POST', data });
    events = [...events, created];
    renderEvents();
    form.reset();
  }, 'Criando evento…', 'Evento criado.');
});

dialog.addEventListener('close', () => {
  if (dialog.returnValue !== 'delete') return;
  const { id } = selectedEvent;

  void perform(async () => {
    await requestEvents({ method: 'DELETE', id });
    events = events.filter((event) => event.id !== id);
    renderEvents();
  }, 'Excluindo evento…', 'Evento excluído.');
});

byId('refresh').addEventListener('click', loadEvents);

byId('login').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  button.disabled = true;
  showMessage('error');
  try {
    await auth.loginWithRedirect();
  } catch {
    showMessage('error', 'Não foi possível abrir o login do Auth0.');
    button.disabled = false;
  }
});

byId('logout').addEventListener('click', async () => {
  try {
    await auth.logout({ logoutParams: { returnTo: window.location.origin } });
  } catch {
    window.location.replace(window.location.origin);
  }
});

async function start() {
  if (!config.domain || !config.clientId || !config.authorizationParams.audience) {
    showMessage('error', 'Configure as variáveis VITE_AUTH0_DOMAIN, VITE_AUTH0_CLIENT_ID e VITE_AUTH0_AUDIENCE para habilitar o acesso.');
    return;
  }

  showMessage('status', 'Verificando sessão…');
  const params = new URLSearchParams(window.location.search);

  try {
    auth = await createAuth0Client(config);
    if (params.has('state') && (params.has('code') || params.has('error'))) {
      try {
        await auth.handleRedirectCallback();
      } finally {
        history.replaceState({}, document.title, window.location.pathname);
      }
    }

    if (await auth.isAuthenticated()) {
      const user = await auth.getUser();
      byId('account-name').textContent = user?.name || user?.email || '';
      byId('account').hidden = false;
      byId('dashboard').hidden = false;
      await loadEvents();
      return;
    }
  } catch {
    showMessage('error', 'Não foi possível iniciar a sessão no Auth0.');
  }

  showMessage('status');
  byId('welcome').hidden = !auth;
}

void start();
