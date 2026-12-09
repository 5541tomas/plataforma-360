# Serviços próprios

## openwa/ — servidor de WhatsApp

Cópia do [OpenWA](https://github.com/rmyndharis/OpenWA) (licença MIT, ver `openwa/LICENSE`), no commit
indicado em `openwa/UPSTREAM_COMMIT`. É um servidor à parte: **não corre no Netlify** (precisa de estar
sempre ligado, com a sessão do WhatsApp aberta). A plataforma fala com ele pela API REST.

### Instalar no Railway (recomendado)

O ficheiro `openwa/railway.json` já tem a configuração (Dockerfile, verificação de saúde, 1 réplica).

1. Railway → New Project → Deploy from GitHub repo → este repositório.
2. No serviço: Settings → Root Directory = `services/openwa`.
3. Variables:
   - `ENGINE_TYPE` = `baileys` (sem Chrome: gasta muito menos memória)
   - `API_MASTER_KEY` = uma chave longa e aleatória (é a chave de administrador)
   - `API_KEY_PEPPER` = outro valor aleatório (definir antes do 1.º arranque e não mudar)
   - `PORT` = `2785`
4. Volume montado em `/app/data` (guarda a sessão do WhatsApp: sem ele, cada novo deploy pede o QR outra vez).
5. Settings → Networking → Generate Domain (porta 2785).
6. Netlify (Site configuration → Environment variables), e novo deploy:
   - `OPENWA_URL` = o domínio do Railway (https://…up.railway.app)
   - `OPENWA_API_KEY` = o mesmo valor de `API_MASTER_KEY` (marcar como secret)
7. Na plataforma: Definições → WhatsApp → **Ligar o WhatsApp** e ler o QR com o telemóvel
   (WhatsApp → Dispositivos ligados → Ligar um dispositivo). A plataforma cria a sessão e regista sozinha
   o webhook que traz as mensagens recebidas para **CRM → Conversas**.

### Instalar noutro servidor com Docker

```bash
cd services/openwa
cp .env.example .env        # ENGINE_TYPE=baileys, API_MASTER_KEY, API_KEY_PEPPER
docker compose up -d
```

Depois, os passos 6 e 7 acima (servidor atrás de HTTPS, porta 2785).

### Conversas (receber e responder)

- O OpenWA envia cada mensagem recebida e enviada para `/api/webhooks/whatsapp`, assinada com HMAC
  (segredo derivado de `APP_INTERNAL_SECRET`; não há outra chave para configurar).
- As mensagens ficam na tabela `wa_messages` (migração 0052) e aparecem em CRM → Conversas, ligadas ao
  contacto com o mesmo número. As que respondes no telemóvel também aparecem.
- Só conversas individuais: grupos, estados e listas de difusão ficam de fora.

### O que a plataforma envia sozinha

| Quando | Mensagem |
| --- | --- |
| Alguém pede um guia | O guia por WhatsApp, logo a seguir |
| Alguém marca reunião na agenda | Confirmação com dia, hora e link |
| Véspera da reunião (2 a 26 horas antes) | Lembrete |
| Mensagens das sequências | Ao carregar em "Aprovar", ou sozinhas se ligares o envio automático nas Definições |

Os lembretes e as sequências saem pela função agendada `netlify/functions/whatsapp-messages.mts`
(a cada 15 minutos, só entre as 9h e as 21h de Lisboa).

### Cuidados

- O OpenWA usa o WhatsApp Web (cliente não oficial). O WhatsApp pode restringir números que enviem muito
  ou a quem não os conhece. Usa um número dedicado, envia só a quem deixou o contacto e com consentimento,
  e mantém volumes baixos.
- Para atualizar: copiar de novo o repositório oficial para `openwa/` e atualizar `UPSTREAM_COMMIT`.

### Acrescentar outro canal

O código do lado da plataforma está em `src/lib/messaging` (camadas: domínio → fornecedores → registo →
serviço → casos de uso). Um canal ou fornecedor novo implementa `ChannelProvider` e entra em `registry.ts`.
