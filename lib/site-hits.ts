/** Visitas que não contam: o painel, a entrada, as partilhas e pedidos feitos a um servidor local */
const OWN_PATHS = /^\/(gestao|api|entrar|nova-senha|primeiro-acesso|partilha\/|vhost:)/i;
const LOCAL_HOST = /^(localhost|127\.|0\.0\.0\.0|\[::1\]|.*\.local|.*\.localhost)$/i;

export const OWN_HOSTS = ['tvsucesso.co.mz', 'tvsucesso.visualdesignmoz.com'];

export const isForeignPath = (path: string) => OWN_PATHS.test(path);
/** `host` pode trazer porta (localhost:8765) */
export const isLocalHost = (host: string) => LOCAL_HOST.test((host || '').replace(/:\d+$/, '')) || /^127\./.test(host || '');
export const isOwnHost = (host: string) => OWN_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
