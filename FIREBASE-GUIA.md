# 🔥 Guia Firebase — para o aluno criar/conectar (quando quiser)

Objetivo futuro: **Entrar com Google** de verdade + clientes salvos na nuvem. Hoje o site já funciona sem isso (link-chave + PIN). Ninguém deve criar conta pelo aluno: **ele cria, ele aceita os termos, ele guarda a senha.**

Site oficial: https://firebase.google.com

## Passo a passo (aluno, ~15 min)
1. Entrar em https://console.firebase.google.com com a conta Google dele.
2. **Criar projeto** → nome `carteira-clientes-vip` → pode desativar o Google Analytics → Criar.
3. No projeto, clicar no ícone **Web `</>`** → registrar app `carteira-web` → copiar o objeto `firebaseConfig` que aparece (apiKey, authDomain, projectId, appId). Isso é configuração pública do app, **não é senha** — mas mesmo assim só compartilhar com quem for programar.
4. Menu **Authentication** → Começar → aba **Sign-in method** → ativar **Google** → salvar. Em **Settings → Authorized domains**, adicionar `sicronizdoscontas-debug.github.io`.
5. Menu **Firestore Database** → Criar banco → modo **produção** → região `southamerica-east1` (São Paulo) se aparecer.
6. Em **Regras** do Firestore, usar regra fechada por dono (só o usuário logado lê/escreve os próprios dados):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /usuarios/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

7. Passar o `firebaseConfig` para quem for integrar (João/IA) e pedir a integração numa **branch + Pull Request**, testando com cliente fictício.
8. Manter o link-chave/PIN como reserva mesmo depois do login.

## Custos e limites (resumo honesto)
- Plano gratuito (Spark): Authentication e Firestore com cotas diárias; para uso pessoal/pequeno costuma bastar.
- Se passar da cota, o serviço pausa/limita no gratuito — não cobra sozinho sem ativar plano pago (Blaze).
- Nunca ativar plano pago sem entender alertas de orçamento.

## Segurança
- Senha do Google nunca é compartilhada. Ativar verificação em duas etapas.
- Regra do Firestore aberta (`allow read, write: if true`) = qualquer um lê tudo. Nunca usar.
- Dado real de cliente só entra depois de login + regras testadas.

## Alternativas comparadas
Ver `TREINO-GITHUB.md`: GitHub Pages (hoje), Cloudflare Pages, Netlify, Vercel, Supabase. Para login Google + banco no mesmo lugar, Firebase é o caminho mais direto.

## Comprovantes e admin (estrutura futura)
- Coleção `comprovantes/{id}`: nome, valorCentavos (inteiro), pagoEm, validade, arquivoUrl, status `pendente|aprovado|recusado`, criadoEm.
- Cliente logado cria só como `pendente`; nunca aprova o próprio. Admin (claim `admin:true` ou documento `admins/{uid}`) lê pendentes, aprova/recusa e renova a assinatura.
- Storage `comprovantes/{uid}/{arquivo}`: só o dono envia/lê; admin lê para conferir. Limitar tamanho/tipo (imagem/PDF) nas regras.
- Notificação ao aluno: tela admin de pendências + aviso com nome, valor, data/hora e validade; push/e-mail só com Cloud Functions (plano pago) — não prometer tempo real sem isso.
- Hoje, sem Firebase: cliente gera mensagem e manda no WhatsApp; nada chega sozinho ao admin.
