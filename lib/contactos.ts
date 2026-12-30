import { promises as dns } from 'dns';
import net from 'net';

/**
 * Contactos de uma campanha enviada pelo servidor (entrega, leitura e respostas). Gravados por um script do servidor
 * num armazenamento privado; só o jornal que fez a campanha os tem.
 */
export type Contacto = {
  email: string;
  existe: 'sim' | 'nao' | 'incerto';
  enviado: string | null;
  entregue: boolean | null;
  lido: boolean;
  resposta: { quando: number; assunto: string; texto: string; id: string } | null;
  cancelou: boolean;
};

/** A TV Sucesso ainda não fez campanhas pelo servidor: não há contactos além dos subscritores */
export async function listContacts(): Promise<Contacto[]> {
  return [];
}

/** Pergunta ao servidor do destinatário se a caixa existe, sem enviar nada (o Yahoo aceita tudo aqui: fica «incerto»). */
export async function checkMailbox(email: string): Promise<Contacto['existe']> {
  const domain = email.split('@')[1] ?? '';
  if (!/^[^\s@<>]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) return 'nao';
  let host: string;
  try {
    host = (await dns.resolveMx(domain)).sort((a, b) => a.priority - b.priority)[0]?.exchange || domain;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === 'ENOTFOUND' ? 'nao' : 'incerto';
  }
  if (/^(yahoo|ymail|rocketmail)\./i.test(domain)) return 'incerto';
  return new Promise((resolve) => {
    const socket = net.connect(25, host);
    const commands = ['EHLO host.visualdesignmoz.com', `MAIL FROM:<info@tvsucesso.co.mz>`, `RCPT TO:<${email}>`];
    let buffer = '';
    let step = 0;
    const done = (result: Contacto['existe']) => {
      socket.end('QUIT\r\n');
      resolve(result);
    };
    socket.setTimeout(15_000, () => done('incerto'));
    socket.on('error', () => resolve('incerto'));
    socket.on('data', (chunk) => {
      buffer += chunk.toString();
      const last = buffer.trimEnd().split('\n').pop() ?? '';
      if (!/^\d{3} /.test(last) || !buffer.endsWith('\n')) return;
      const code = Number(last.slice(0, 3));
      const text = buffer.toLowerCase();
      buffer = '';
      if (step === commands.length) {
        if (code === 250 || code === 251) return done('sim');
        const missing = /5\.1\.1|5\.1\.10|user unknown|does not exist|no such user|not found|unknown user|mailbox unavailable|disabled/.test(text);
        return done(code >= 500 && missing && !/5\.7\.|block|spam|policy|denied|reputation/.test(text) ? 'nao' : 'incerto');
      }
      if (code >= 400) return done('incerto');
      socket.write(`${commands[step++]}\r\n`);
    });
  });
}
