# Serviços próprios

## openwa/ — servidor de WhatsApp

Cópia do [OpenWA](https://github.com/rmyndharis/OpenWA) (licença MIT, ver `openwa/LICENSE`), no commit
indicado em `openwa/UPSTREAM_COMMIT`. É um servidor à parte: **não corre no Netlify** (precisa de estar
sempre ligado, com a sessão do WhatsApp aberta). A plataforma fala com ele pela API REST.

### Instalar (servidor com Docker: VPS, Railway, Hetzner…)

```bash
cd services/openwa
cp .env.example .env        # rever as opções; por omissão usa SQLite e guarda tudo em ./data
docker compose up -d
docker compose logs openwa-api | grep -i "api key"   # a chave de administrador aparece no 1.º arranque
```

1. Põe o servidor atrás de HTTPS (ex.: `wa.thomasfaria.pt`), porta 2785.
2. Abre o painel (`https://wa.thomasfaria.pt`), entra com a chave e cria uma sessão.
3. Lê o QR com o WhatsApp do número que vai enviar as mensagens.
4. No painel, cria uma chave de API só para essa sessão (papel *operator*).
5. No Netlify (Site configuration → Environment variables) e novo deploy:
   - `OPENWA_URL` = `https://wa.thomasfaria.pt`
   - `OPENWA_API_KEY` = a chave do passo 4 (marcar como secret)
   - `OPENWA_SESSION_ID` = o id da sessão
6. Na plataforma, Definições → WhatsApp automático → "Enviar WhatsApp de teste".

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
