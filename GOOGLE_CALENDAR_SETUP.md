# Configuração do Google Calendar - Guia Completo

## ⚠️ IMPORTANTE: Email do Calendário

Este projeto está configurado para usar o Google Calendar do email **`daviemericko04@gmail.com`**, NÃO o `admin@empresa.com`.

### Por que essa configuração específica?

1. **Backend**: O arquivo `server/routes/dashboard.ts` está hardcoded para buscar eventos do calendário `daviemericko04@gmail.com` (linha 335)
2. **Frontend**: O iframe do calendário visual também está configurado para mostrar o calendário de `daviemericko04@gmail.com` (arquivo `src/pages/CalendarPage.tsx`, linha 442)
3. **Credenciais**: As credenciais OAuth2 configuradas nos secrets foram geradas especificamente para este email

## Environment Variables Obrigatórias

Para o Google Calendar funcionar, você DEVE configurar estas variáveis de ambiente no Replit Secrets:

```
GOOGLE_CLIENT_ID=seu_client_id_aqui
GOOGLE_CLIENT_SECRET=seu_client_secret_aqui
GOOGLE_REFRESH_TOKEN=seu_refresh_token_aqui
ICAL_URL=sua_url_ical_aqui (opcional)
JWT_SECRET=seu_jwt_secret_aqui
```

### Como obter as credenciais do Google Calendar

1. **Acesse o Google Cloud Console**: https://console.cloud.google.com/
2. **Crie um projeto** (se não tiver)
3. **Ative a Google Calendar API**:
   - Vá em "APIs & Services" > "Library"
   - Busque por "Google Calendar API"
   - Clique em "Enable"

4. **Configure a tela de OAuth**:
   - Vá em "APIs & Services" > "OAuth consent screen"
   - Configure com as informações do seu projeto

5. **Crie credenciais OAuth2**:
   - Vá em "APIs & Services" > "Credentials"
   - Clique em "Create Credentials" > "OAuth 2.0 Client IDs"
   - Escolha "Web application"
   - Adicione estas URLs autorizadas:
     ```
     http://localhost:3000/oauth2callback
     https://seu-replit-app.replit.app/oauth2callback
     ```

6. **Gere o Refresh Token**:
   - Use um playground OAuth ou script para gerar o refresh token
   - Certifique-se de dar acesso ao calendário `daviemericko04@gmail.com`

## Estrutura dos Arquivos

### Backend (`server/routes/dashboard.ts`)
- **Linhas 332-334**: Busca as credenciais dos environment variables
- **Linha 335**: Hardcoded para `daviemericko04@gmail.com`
- **Linhas 362-372**: Configuração OAuth2 client
- **Linhas 404-411**: Busca eventos do Google Calendar
- **Linhas 418-425**: Integração iCal (opcional)

### Frontend (`src/pages/CalendarPage.tsx`)
- **Linha 18**: Query para buscar eventos da API
- **Linha 442**: iframe hardcoded para `daviemericko04@gmail.com`
- **Linhas 225-363**: Renderização da lista de eventos
- **Linhas 439-476**: Calendário visual integrado

## Dependências Necessárias

Estas dependências já estão instaladas no `package.json`:

```json
{
  "googleapis": "^160.0.0",
  "node-ical": "^0.21.0", 
  "node-fetch": "^3.3.2",
  "jsonwebtoken": "^9.0.2"
}
```

## Configurações Específicas do Replit

### Arquivo `.replit`
- Configurado para Node.js 20
- Ports: 3001 (backend), 5000 (frontend)
- Deploy configurado para `npm run start`

### Arquivo `vite.config.js`
- Frontend na porta 5000
- Proxy configurado para backend na porta 3001
- HMR configurado para ambiente Replit

### Arquivo `server/index.ts`
- CORS configurado para domínios Replit
- Binding em `0.0.0.0` para funcionar no Replit
- Detecção automática de ambiente (development/production)

## Testando a Configuração

1. **Verifique se as variáveis estão configuradas**:
   - Vá na página de calendário
   - Se não tiver credenciais, aparecerá "Dados de Teste"
   - Se tiver credenciais corretas, aparecerá "Conectado"

2. **Teste a API**:
   ```bash
   curl http://localhost:3001/api/calendar-events \
     -H "Authorization: Bearer seu_jwt_token"
   ```

3. **Verifique os logs**:
   - Os logs mostrarão se encontrou eventos
   - Mensagens de erro específicas para problemas com tokens

## Solução de Problemas

### "Token de acesso inválido"
- Verifique se o `GOOGLE_REFRESH_TOKEN` está correto
- Regenere o refresh token se necessário

### "Calendar not found"
- Certifique-se que as credenciais têm acesso ao calendário `daviemericko04@gmail.com`
- Verifique se o calendário existe e tem eventos

### "CORS Error"
- Verifique se o domínio está configurado corretamente no CORS do backend
- Para produção, configure `FRONTEND_URL` environment variable

## Migração para Outro Email

Se precisar trocar para outro email (ex: `admin@empresa.com`):

1. **Backend**: Altere linha 335 em `server/routes/dashboard.ts`
2. **Frontend**: Altere linha 442 em `src/pages/CalendarPage.tsx`
3. **Credenciais**: Gere novas credenciais para o novo email
4. **Teste**: Verifique se o novo email tem eventos para mostrar

---

## ✅ Checklist Final

- [ ] Variáveis de ambiente configuradas no Replit Secrets
- [ ] Google Calendar API habilitada no Google Cloud Console
- [ ] OAuth2 credentials criadas e configuradas
- [ ] Refresh token gerado para `daviemericko04@gmail.com`
- [ ] Aplicação testada e funcionando
- [ ] Calendário visual mostrando eventos
- [ ] Lista de eventos sendo carregada

Se todos os itens estão marcados, a integração do Google Calendar está completa! 🎉