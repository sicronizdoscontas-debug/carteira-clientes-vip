# Backup criptografado — estudo (Meu Vizinho GPT + conferência)

Próximo recurso seguro, ainda não publicado no site para não quebrar o que funciona.

- PIN forte: mínimo 10 caracteres, letras+números+caractere especial; recusar fraco.
- PBKDF2-SHA256 600.000 iterações, salt 16 bytes aleatório (crypto.getRandomValues).
- AES-GCM 256, IV 12 bytes aleatório a cada backup. Nunca reutilizar IV com mesma chave.
- Arquivo JSON: {v, kdf, iter, salt b64, iv b64, ct b64}. Sem PIN dentro do arquivo.
- Importar: derivar chave, decrypt; erro genérico 'PIN errado ou arquivo inválido'.
- Validar estrutura antes de substituir clientes; pedir confirmação em dois toques.
- Esqueceu o PIN = perdeu o backup. Sem recuperação, sem servidor.
- Nunca innerHTML/eval com dado de usuário; textContent sempre.

RLS Supabase (resumo): enable RLS em tudo, REVOKE anon, policies por auth.uid(), admin só os dele, cliente só o seu, service_role nunca no front, anon key só com RLS testado (admin A não vê B, anon não vê nada).
