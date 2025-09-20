# ExecutiveAI Pro - Business Dashboard com Google Calendar

Uma aplicação completa de dashboard empresarial com integração ao Google Calendar, construída com React + Express e otimizada para Replit.

## 🎯 Recursos Principais

- ✅ **Dashboard Executivo** - Interface premium para gestão empresarial
- ✅ **Google Calendar Integration** - Sincronização completa com eventos reais
- ✅ **Autenticação JWT** - Sistema seguro de login
- ✅ **iCal Support** - Suporte adicional para feeds iCal
- ✅ **Responsive Design** - Interface adaptável para todos os dispositivos
- ✅ **Tema Dark Premium** - Design luxuoso com detalhes dourados

## 🚀 Configuração Rápida

### 1. Instalar Dependências
```bash
npm install
```

### 2. Configurar Google Calendar (OBRIGATÓRIO)

⚠️ **IMPORTANTE**: Este projeto usa o calendário `daviemericko04@gmail.com`

Configure estas variáveis no **Replit Secrets**:

```
GOOGLE_CLIENT_ID=seu_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-seu_client_secret
GOOGLE_REFRESH_TOKEN=seu_refresh_token
ICAL_URL=sua_url_ical (opcional)
JWT_SECRET=seu_jwt_secret_seguro
```

📖 **Guia Completo**: Veja `GOOGLE_CALENDAR_SETUP.md` para instruções detalhadas

### 3. Executar a Aplicação

**Desenvolvimento:**
```bash
npm run dev
```

**Produção:**
```bash
npm run build
npm start
```

## 📁 Estrutura do Projeto

```
├── src/                    # Frontend React
│   ├── components/         # Componentes UI
│   ├── pages/             # Páginas da aplicação
│   ├── contexts/          # Context API (Auth)
│   └── lib/               # Utilitários
├── server/                # Backend Express
│   ├── routes/           # Rotas da API
│   ├── middleware/       # Middlewares (auth)
│   └── index.ts          # Servidor principal
├── GOOGLE_CALENDAR_SETUP.md  # Guia de configuração
├── .env.example          # Exemplo de variáveis
└── .replit               # Configuração Replit
```

## 🔧 Tecnologias Utilizadas

### Frontend
- **React 18** com TypeScript
- **Tailwind CSS** + **Radix UI** para design premium
- **React Query** para gerenciamento de estado
- **React Hook Form** + **Zod** para formulários

### Backend
- **Express.js** com TypeScript
- **googleapis** para Google Calendar API
- **node-ical** para suporte iCal
- **jsonwebtoken** para autenticação

### Deploy
- **Replit** ready com configuração otimizada
- **Vite** para build rápido
- **Concurrently** para desenvolvimento

## 📊 Páginas Principais

1. **Dashboard** (`/`) - Visão geral executiva
2. **Calendar** (`/calendar`) - Calendário integrado com Google
3. **Clients** (`/clients`) - Gestão de clientes
4. **Analytics** (`/analytics`) - Análises e relatórios
5. **Settings** (`/settings`) - Configurações gerais

## 🔐 Autenticação

Sistema de login com credenciais padrão:
- **Email**: admin@empresa.com
- **Senha**: password123

⚠️ **Importante**: Google Calendar usa `daviemericko04@gmail.com`

## 🌟 Recursos do Google Calendar

### O que funciona:
- ✅ Busca eventos reais do Google Calendar
- ✅ Integração com iCal adicional
- ✅ Calendário visual embarcado
- ✅ Lista detalhada de eventos
- ✅ Sincronização automática a cada 5 minutos
- ✅ Detecção de eventos "AGORA" e "EM BREVE"
- ✅ Links diretos para Google Meet

### Configuração de Fallback:
Se as credenciais não estiverem configuradas, a aplicação mostra dados de demonstração com instruções claras.

## 🚀 Deploy no Replit

1. **Faça upload do projeto** para Replit
2. **Configure os Secrets** no painel do Replit:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET` 
   - `GOOGLE_REFRESH_TOKEN`
   - `JWT_SECRET`
   - `ICAL_URL` (opcional)
3. **Execute** o projeto - deve funcionar automaticamente!

## 🔍 Verificação de Funcionamento

### ✅ Sinais de que está funcionando:
- Login realizado com sucesso
- Página de calendário mostra "Conectado" 
- Eventos reais aparecem na lista
- Calendário visual mostra os mesmos eventos
- Status de integração mostra fonte "Google Calendar"

### ❌ Sinais de problemas:
- Aparece "Dados de Teste" no status
- Lista vazia de eventos
- Mensagens de erro sobre tokens
- Calendário visual não carrega

## 📞 Suporte

Para problemas com configuração:

1. **Verifique** `GOOGLE_CALENDAR_SETUP.md`
2. **Confirme** que as variáveis estão no Replit Secrets
3. **Teste** se o calendário `daviemericko04@gmail.com` tem eventos
4. **Veja** os logs do console para erros específicos

## 📝 Notas Importantes

- **Calendário específico**: Usa `daviemericko04@gmail.com` (hardcoded)
- **Fallback gracioso**: Funciona sem credenciais (dados demo)
- **Replit otimizado**: Configuração completa para deploy fácil
- **Código limpo**: TypeScript completo + documentação

---

## 🎉 Pronto para Download!

Este projeto está 100% configurado e pronto para:
- ✅ Download como ZIP
- ✅ Deploy imediato no Replit
- ✅ Configuração via Secrets
- ✅ Funcionamento com credenciais reais
- ✅ Documentação completa

**Próximos passos**: Configure seus secrets do Google Calendar e aproveite! 🚀