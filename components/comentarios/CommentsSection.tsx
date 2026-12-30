import { createClient } from '@/lib/base-dados';
import CommentForm from './CommentForm';

type Comment = { id: string; name: string; website: string | null; content: string; created_at: string };

/** Só os aprovados, e nunca o correio. Sem tabela ou sem rede: lista vazia */
async function approvedComments(slug: string): Promise<Comment[]> {
  try {
    const { data } = await createClient()
      .from('comments')
      .select('id,name,website,content,created_at')
      .eq('news_slug', slug)
      .eq('status', 'approved')
      .order('created_at')
      .limit(200);
    return (data ?? []) as Comment[];
  } catch {
    return [];
  }
}

function when(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Maputo' });
  const time = d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Maputo' });
  return `${date} às ${time}`;
}

/** Lista dos comentários aprovados e o formulário «Deixe um comentário» */
export default async function CommentsSection({ slug }: { slug: string }) {
  const comments = await approvedComments(slug);

  return (
    <section id="comentarios" className="mt-10 border-t border-navy-100 pt-6">
      {comments.length > 0 && (
        <>
          <h2 className="titulo-seccao font-serif font-bold text-navy-900">
            {comments.length} {comments.length === 1 ? 'comentário' : 'comentários'}
          </h2>
          <ol className="mb-8 mt-2 divide-y divide-navy-100">
            {comments.map((c) => (
              <li key={c.id} className="flex gap-3 py-4">
                <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-900 text-base font-bold uppercase leading-none text-white">
                  {c.name.trim().charAt(0) || '?'}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-navy-900">
                    {c.website ? (
                      <a href={c.website} rel="nofollow ugc noopener noreferrer" target="_blank" className="hover:text-crimson">
                        {c.name}
                      </a>
                    ) : (
                      c.name
                    )}
                  </p>
                  <p className="text-[10px] text-navy-900/45">{when(c.created_at)}</p>
                  <p className="mt-2 whitespace-pre-line break-words text-sm text-navy-900/80">{c.content}</p>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
      <h2 className="titulo-seccao font-serif font-bold text-navy-900">Deixe um comentário</h2>
      <CommentForm slug={slug} />
    </section>
  );
}
