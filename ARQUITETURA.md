# Arquitetura — Pirâmide Carteira de Cadastro

```
        [ Admin topo ]
       cria login, vira administrativo
       configura Pix, instruções, contato
              |
     gera link de cadastro próprio
       #cadastro=<adminId>
              |
        [ Clientes dele ]
   cadastro: nome, WhatsApp, e-mail, senha*
   pagamento Pix + comprovante
              |
     link do cliente #v=... (sem login)
   painel: dívida, saldo, validade, countdown
```

- Cada admin só vê/aprova clientes com seu `adminId`.
- Cliente compartilha o link do painel dele; quem tem o link vê só os dados dele (sem telefone/observações).
- Admin confere dinheiro/comprovante e só então liga/renova; ativação conta da hora daquele momento.
- Hoje (sem servidor): adminId/Pix/instruções locais, links no fragmento, PIN AES-GCM, comprovante por mensagem.
- Com Firebase (aluno conecta): Auth por admin/cliente, código e-mail, Firestore `admins/{adminId}`, `clientes/{id}` com adminId, `comprovantes` pendentes; regras: cliente cria pendente do seu admin, admin lê/aprova só os seus, ninguém lê lista geral.
- Todo dia: evoluir, testar fictício, consultar Meu Amigo + Meu Louco, mandar link ao aluno.
