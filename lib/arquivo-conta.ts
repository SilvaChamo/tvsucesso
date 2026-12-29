/** /gestao só abre ao administrador (middleware), por isso quem vê estas páginas é sempre administrador */
export const useAuth = () => ({ user: { role: "admin" as const } });
