import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { z } from 'zod';
import { supabase, testSupabaseConnection, DashboardCompleteV5 } from '../lib/supabase.js';
import { google } from 'googleapis';
import jwt from 'jsonwebtoken';
import ical from 'node-ical';
import fetch from 'node-fetch';

const router = express.Router();

// Remove test endpoints for security - they were used for development only

// Client tenant mapping - maps auth client IDs to dashboard tenant IDs
const clientTenantMapping = {
  '1': 'tenant_a', // Admin Empresa A
  '2': 'tenant_b', // Gestor Empresa B  
  '3': 'tenant_c'  // Executivo Demo
};

// Mock dashboard data (in production, this would come from Supabase)
// Each record now has a tenant_id to scope access
const mockDashboardData = [
  {
    idx: 0,
    tenant_id: 'tenant_a',
    telefone: "553172380072@s.whatsapp.net",
    nome_completo: "Ellen Viana",
    email_principal: "daviemericko03@gmail.com",
    status_atendimento: "pause",
    setor_atual: null,
    ativo: true,
    tipo_reuniao_atual: "online",
    primeiro_contato: "2025-09-11 23:48:58.869+00",
    ultimo_contato: "2025-09-13 12:01:01.959+00",
    total_registros: 19,
    registros_dados_cliente: 2,
    total_mensagens_chat: 14,
    total_transcricoes: 3,
    fontes_dados: 3,
    tem_dados_cliente: true,
    tem_historico_chat: true,
    tem_transcricoes: true,
    ultima_atividade: "2025-09-13 12:01:01.959+00",
    id_reuniao_atual: "sgl265apj20o0e75u6u6ff8do0",
    ultima_transcricao: "2025-09-13 12:01:01.959+00",
    mensagens_cliente: "Marque uma reunião para Ellen Viana e meu email é daviemericko03@gmail.com marque um reunião para dia 12/09/2025 as 12 00 reunião online",
    mensagens_agente: "Reunião agendada com sucesso para 12/09/2025 às 12:00 via Google Meet."
  },
  {
    idx: 1,
    tenant_id: 'tenant_b',
    telefone: "5511987654321@s.whatsapp.net",
    nome_completo: "João Silva",
    email_principal: "joao.silva@empresa.com",
    status_atendimento: "active",
    setor_atual: "vendas",
    ativo: true,
    tipo_reuniao_atual: "presencial",
    primeiro_contato: "2025-09-10 10:30:00.000+00",
    ultimo_contato: "2025-09-14 15:20:00.000+00",
    total_registros: 25,
    registros_dados_cliente: 5,
    total_mensagens_chat: 18,
    total_transcricoes: 7,
    fontes_dados: 4,
    tem_dados_cliente: true,
    tem_historico_chat: true,
    tem_transcricoes: true,
    ultima_atividade: "2025-09-14 15:20:00.000+00",
    id_reuniao_atual: "abc123def456ghi789",
    ultima_transcricao: "2025-09-14 15:20:00.000+00",
    mensagens_cliente: "Preciso discutir o contrato e os termos de pagamento. Quando podemos nos reunir?",
    mensagens_agente: "Claro! Vou verificar a agenda e te envio algumas opções de horário."
  },
  {
    idx: 2,
    tenant_id: 'tenant_c',
    telefone: "5521999887766@s.whatsapp.net",
    nome_completo: "Maria Santos",
    email_principal: "maria.santos@gmail.com",
    status_atendimento: "completed",
    setor_atual: "suporte",
    ativo: false,
    tipo_reuniao_atual: null,
    primeiro_contato: "2025-09-08 14:15:00.000+00",
    ultimo_contato: "2025-09-12 09:45:00.000+00",
    total_registros: 12,
    registros_dados_cliente: 3,
    total_mensagens_chat: 8,
    total_transcricoes: 2,
    fontes_dados: 2,
    tem_dados_cliente: true,
    tem_historico_chat: true,
    tem_transcricoes: false,
    ultima_atividade: "2025-09-12 09:45:00.000+00",
    id_reuniao_atual: null,
    ultima_transcricao: "2025-09-12 09:45:00.000+00",
    mensagens_cliente: "Obrigada pelo atendimento! O problema foi resolvido.",
    mensagens_agente: "De nada! Fico feliz em ter ajudado. Qualquer coisa, pode entrar em contato."
  }
];

// Get dashboard data - now protected, tenant-scoped and using Supabase
router.get('/dashboard-data', authenticateToken, async (req, res) => {
  try {
    const clientId = req.user!.clientId;
    const tenantId = clientTenantMapping[clientId];
    
    if (!tenantId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied - invalid client'
      });
    }
    
    // Test Supabase connection first
    const connectionTest = await testSupabaseConnection();
    if (!connectionTest) {
      // Fallback to mock data when Supabase is not available
      const filteredMockData = mockDashboardData.filter(item => item.tenant_id === tenantId);
      return res.json({
        success: true,
        data: filteredMockData,
        source: 'mock_data',
        warning: 'Using mock data - Supabase not configured'
      });
    }
    
    // Fetch data from Supabase dashboard_completo_v5 table with tenant scoping
    // SECURITY: Always filter by tenant_id to prevent cross-tenant data exposure
    const { data, error } = await supabase!
      .from('dashboard_completo_v5')
      .select('*')
      .eq('tenant_id', tenantId)
      .limit(100); // Add reasonable limit
    
    if (error) {
      console.error('Supabase query error:', error);
      // Fallback to mock data on database error
      const filteredMockData = mockDashboardData.filter(item => item.tenant_id === tenantId);
      return res.json({
        success: true,
        data: filteredMockData,
        source: 'mock_data_fallback',
        warning: 'Using mock data due to database error'
      });
    }
    
    // For now, return all data but in production should be filtered by tenant
    // TODO: Add tenant_id column to table or implement proper tenant filtering
    res.json({
      success: true,
      data: data || [],
      source: 'supabase',
      warning: 'Multi-tenant filtering not yet implemented - showing all data'
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard data'
    });
  }
});

// Get specific client data - protected and using Supabase
router.get('/client/:clientId', authenticateToken, async (req, res) => {
  try {
    const { clientId: paramClientId } = req.params;
    const clientId = req.user!.clientId;
    const tenantId = clientTenantMapping[clientId];
    
    if (!tenantId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied - invalid client'
      });
    }
    
    // Check if Supabase is available
    if (!supabase) {
      // Fallback to mock data when Supabase is not available - with tenant filtering
      const mockClient = mockDashboardData.find(item => 
        item.telefone === paramClientId && item.tenant_id === tenantId
      );
      if (!mockClient) {
        return res.status(404).json({
          success: false,
          error: 'Client not found'
        });
      }
      return res.json({
        success: true,
        data: mockClient,
        source: 'mock_data'
      });
    }
    
    // Fetch specific client data from Supabase with tenant filtering for security
    const { data, error } = await supabase
      .from('dashboard_completo_v5')
      .select('*')
      .eq('telefone', paramClientId)
      .eq('tenant_id', tenantId)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          error: 'Client not found'
        });
      }
      console.error('Supabase query error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch client data from database',
        details: error.message
      });
    }
    
    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Error fetching client data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch client data'
    });
  }
});

// Input validation schema
const statusUpdateSchema = z.object({
  status: z.enum(['active', 'pause', 'completed'])
});

// Update client status - protected, validated, and using Supabase
router.put('/client/:clientId/status', authenticateToken, async (req, res) => {
  try {
    const clientId = req.user!.clientId;
    const tenantId = clientTenantMapping[clientId];
    
    if (!tenantId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied - invalid client'
      });
    }
    
    // Validate input
    const validation = statusUpdateSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status value',
        details: validation.error.issues
      });
    }
    
    const { clientId: paramClientId } = req.params;
    const { status } = validation.data;
    
    // Check if Supabase is available
    if (!supabase) {
      // Fallback for mock data mode - simulate success but don't actually update - with tenant filtering
      const mockClient = mockDashboardData.find(item => 
        item.telefone === paramClientId && item.tenant_id === tenantId
      );
      if (!mockClient) {
        return res.status(404).json({
          success: false,
          error: 'Client not found'
        });
      }
      
      // Simulate update in mock mode
      return res.json({
        success: true,
        data: { ...mockClient, status_atendimento: status, ultima_atividade: new Date().toISOString() },
        source: 'mock_data'
      });
    }
    
    // Update client status in Supabase with tenant filtering for security
    const { data, error } = await supabase
      .from('dashboard_completo_v5')
      .update({
        status_atendimento: status,
        ultima_atividade: new Date().toISOString()
      })
      .eq('telefone', paramClientId)
      .eq('tenant_id', tenantId)
      .select()
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          error: 'Client not found'
        });
      }
      console.error('Supabase update error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to update client status in database',
        details: error.message
      });
    }

    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    console.error('Error updating client status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update client status'
    });
  }
});

// Google Calendar events endpoint - usando os secrets configurados
router.get('/calendar-events', authenticateToken, async (req, res) => {
  try {
    // Buscar credenciais do Google Calendar dos secrets do Replit
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
    const calendarId = 'daviemericko04@gmail.com'; // Usar calendário específico
    
    if (!clientId || !clientSecret || !refreshToken) {
      // Se não há credenciais, retornar dados de demonstração
      return res.json({
        success: true,
        data: [
          {
            id: 'demo_1',
            title: 'Reunião de Demonstração',
            description: 'Configure os secrets do Google Calendar para ver eventos reais',
            date: new Date().toISOString().split('T')[0],
            time: '14:00',
            duration: 60,
            type: 'video',
            client: 'Sistema Demo',
            status: 'pending',
            location: '',
            meetLink: ''
          }
        ],
        source: 'demo_data',
        warning: 'Configure GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET e GOOGLE_REFRESH_TOKEN nos secrets do Replit para conectar ao Google Calendar',
        total: 1
      });
    }

    // Configurar autenticação OAuth2 com os secrets
    const oauth2Client = new google.auth.OAuth2(
      clientId,
      clientSecret,
      'http://localhost:3000/oauth2callback' // redirect URL (não usado para refresh)
    );

    // Configurar tokens
    oauth2Client.setCredentials({
      refresh_token: refreshToken,
    });

    // Verificar se o token é válido fazendo um teste básico
    try {
      const { token } = await oauth2Client.getAccessToken();
      if (!token) {
        return res.status(400).json({
          success: false,
          error: 'Token de acesso vazio',
          message: 'O GOOGLE_REFRESH_TOKEN não conseguiu gerar um token válido. Verifique se não expirou.',
          data: []
        });
      }
    } catch (tokenError) {
      console.error('Erro ao obter token de acesso:', tokenError);
      return res.status(400).json({
        success: false,
        error: 'Token de acesso inválido',
        message: 'Verifique se o GOOGLE_REFRESH_TOKEN está correto. Talvez seja necessário gerar um novo.',
        data: []
      });
    }

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
    
    // Buscar eventos dos últimos 7 dias + próximos 30 dias (para incluir eventos recentes)
    const now = new Date();
    const timeMin = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000)).toISOString();
    const timeMax = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000)).toISOString();
    
    console.log(`Buscando eventos do Google Calendar entre ${timeMin} e ${timeMax}`);
    
    const response = await calendar.events.list({
      calendarId: calendarId,
      timeMin: timeMin,
      timeMax: timeMax,
      maxResults: 50,
      singleEvents: true,
      orderBy: 'startTime',
    });

    const events = response.data.items || [];
    
    // SEMPRE processar iCal como complemento (não apenas fallback)
    let icalEvents = [];
    try {
        const icalUrl = process.env.ICAL_URL;
        
        if (!icalUrl) {
          console.warn('ICAL_URL não configurado - pulando integração iCal');
        } else {
          const response = await fetch(icalUrl);
          const icalData = await response.text();
        const parsedData = ical.sync.parseICS(icalData);
        
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
        const thirtyDaysFromNow = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000));
        
        for (const key in parsedData) {
          const event = parsedData[key];
          if (event.type === 'VEVENT') {
            const startDate = new Date(event.start);
            const endDate = new Date(event.end);
            
            // Filtrar eventos dentro do mesmo range do Google Calendar (últimos 7 dias + próximos 30 dias)
            if (startDate >= sevenDaysAgo && startDate <= thirtyDaysFromNow) {
              // Verificar se é evento de dia inteiro de forma mais robusta
              const isAllDay = !(event.start instanceof Date && event.start.getHours !== undefined) || 
                             (typeof event.start === 'string' && !event.start.includes('T'));
              const durationMinutes = isAllDay ? undefined : Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60));
              
              icalEvents.push({
                id: event.uid || `ical_${Math.random().toString(36).substr(2, 9)}`,
                title: event.summary || 'Evento sem título',
                description: event.description || '',
                date: startDate.toISOString().split('T')[0],
                time: isAllDay ? 'Dia todo' : startDate.toLocaleTimeString('pt-BR', { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  timeZone: 'America/Sao_Paulo'
                }),
                duration: durationMinutes,
                isAllDay: isAllDay,
                type: (event.description && event.description.includes('meet.google.com')) || (event.location && event.location.includes('meet.google.com')) ? 'video' : 'presential',
                client: event.organizer?.name || event.organizer?.email || 'Não informado',
                status: 'confirmado',
                location: event.location || '',
                meetLink: (() => {
                  // Procurar o link do Google Meet na descrição ou location
                  const desc = event.description || '';
                  const loc = event.location || '';
                  const meetMatch = (desc + ' ' + loc).match(/https:\/\/meet\.google\.com\/[a-z0-9-]+/i);
                  return meetMatch ? meetMatch[0] : '';
                })()
              });
            }
          }
        }
        
        console.log(`iCal encontrou ${icalEvents.length} eventos`);
        if (icalEvents.length > 0) {
          console.log('Primeiro evento do iCal:', JSON.stringify(icalEvents[0], null, 2));
        }
        }
    } catch (icalError) {
      console.error('Erro ao buscar dados do iCal:', icalError);
    }
    
    console.log(`Google Calendar encontrou ${events.length} eventos`);
    if (events.length > 0) {
      console.log('Primeiro evento do Google Calendar:', JSON.stringify(events[0], null, 2));
    }
    
    // Transformar eventos para o formato da nossa aplicação
    const formattedEvents = events.map((event, index) => {
      const start = event.start?.dateTime || event.start?.date || '';
      const end = event.end?.dateTime || event.end?.date || '';
      const isAllDay = !event.start?.dateTime; // Se só tem date (sem dateTime), é evento de dia inteiro
      
      const startDate = new Date(start);
      const endDate = new Date(end);
      
      // Tratar duração para eventos de dia inteiro
      let duration;
      let time;
      
      if (isAllDay) {
        time = 'Dia todo';
        duration = undefined; // Não mostrar duração para eventos de dia inteiro
      } else {
        const durationMinutes = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60));
        duration = durationMinutes > 0 ? durationMinutes : 60;
        // Usar timezone do Brasil diretamente
        time = startDate.toLocaleTimeString('pt-BR', { 
          hour: '2-digit', 
          minute: '2-digit',
          timeZone: 'America/Sao_Paulo'
        });
      }
      
      // Mapear status do Google Calendar para português
      let status: string;
      switch (event.status) {
        case 'confirmed':
          status = 'confirmado';
          break;
        case 'tentative':
          status = 'provisorio';
          break;
        case 'cancelled':
          status = 'cancelado';
          break;
        default:
          status = 'pendente';
      }
      
      return {
        id: event.id || `event_${index}`,
        title: event.summary || 'Evento sem título',
        description: event.description || '',
        date: startDate.toISOString().split('T')[0],
        time: time,
        duration: duration,
        isAllDay: isAllDay,
        type: event.conferenceData ? 'video' : 'presential',
        client: event.attendees?.[0]?.displayName || event.attendees?.[0]?.email || event.organizer?.displayName || 'Não informado',
        status: status,
        location: event.location || '',
        meetLink: event.conferenceData?.entryPoints?.[0]?.uri || event.hangoutLink || ''
      };
    });

    // Combinar eventos do Google Calendar com eventos do iCal
    const allEvents = [...formattedEvents, ...icalEvents];
    
    // Remover duplicatas baseado no título e data
    const uniqueEvents = allEvents.filter((event, index, arr) => 
      index === arr.findIndex(e => e.title === event.title && e.date === event.date && e.time === event.time)
    );
    
    // Ordenar todos os eventos por data e hora
    uniqueEvents.sort((a, b) => {
      const dateA = new Date(a.date + ' ' + (a.time !== 'Dia todo' ? a.time : '00:00'));
      const dateB = new Date(b.date + ' ' + (b.time !== 'Dia todo' ? b.time : '00:00'));
      return dateA.getTime() - dateB.getTime();
    });
    
    console.log(`Total de eventos únicos: ${uniqueEvents.length}`);
    if (uniqueEvents.length > 0) {
      console.log('Eventos finais processados:', uniqueEvents.map(e => ({ title: e.title, date: e.date, time: e.time })));
    }
    
    res.json({
      success: true,
      data: uniqueEvents,
      source: formattedEvents.length > 0 ? 'google_calendar_and_ical' : 'ical_only',
      sources: {
        google_calendar: formattedEvents.length,
        ical: icalEvents.length,
        total_unique: uniqueEvents.length
      },
      total: uniqueEvents.length
    });

  } catch (error) {
    console.error('Erro ao buscar eventos do Google Calendar:', error);
    
    // Retornar dados de fallback em caso de erro
    res.json({
      success: true,
      data: [
        {
          id: 'fallback_1',
          title: 'Erro na Conexão',
          description: 'Não foi possível conectar ao Google Calendar. Verifique as configurações.',
          date: new Date().toISOString().split('T')[0],
          time: '10:00',
          duration: 60,
          type: 'video',
          client: 'Sistema',
          status: 'pending',
          location: '',
          meetLink: ''
        }
      ],
      source: 'fallback_data',
      error: error.message,
      warning: 'Erro ao conectar ao Google Calendar. Verifique os secrets configurados.',
      total: 1
    });
  }
});

// Test all integrations endpoint - DEVELOPMENT ONLY for security
router.get('/test-integrations', async (req, res) => {
  // SECURITY: Only allow in development mode
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).json({
      success: false,
      error: 'Endpoint not available in production'
    });
  }
  const results = {
    timestamp: new Date().toISOString(),
    supabase: { status: 'unknown', message: '' },
    jwt: { status: 'unknown', message: '' },
    database: { status: 'unknown', message: '' },
    environment_variables: {
      supabase_configured: !!process.env.REACT_APP_SUPABASE_URL && !!process.env.REACT_APP_SUPABASE_ANON_KEY,
      jwt_configured: !!process.env.JWT_SECRET,
      database_configured: !!process.env.DATABASE_URL
    }
  };

  // Test Supabase connection
  try {
    const supabaseTest = await testSupabaseConnection();
    if (supabaseTest) {
      results.supabase = { status: 'connected', message: 'Successfully connected to Supabase' };
    } else {
      results.supabase = { status: 'error', message: 'Supabase connection failed' };
    }
  } catch (error) {
    results.supabase = { status: 'error', message: `Supabase error: ${error.message}` };
  }

  // Test JWT functionality
  try {
    const jwtSecret = process.env.JWT_SECRET;
    if (jwtSecret) {
      const testToken = jwt.sign({ test: 'payload' }, jwtSecret, { expiresIn: '1h' });
      const decoded = jwt.verify(testToken, jwtSecret);
      results.jwt = { status: 'working', message: 'JWT signing and verification working' };
    } else {
      results.jwt = { status: 'error', message: 'JWT_SECRET not configured' };
    }
  } catch (error) {
    results.jwt = { status: 'error', message: `JWT error: ${error.message}` };
  }


  // Test Database URL
  try {
    if (process.env.DATABASE_URL) {
      results.database = { status: 'configured', message: 'Database URL configured' };
    } else {
      results.database = { status: 'warning', message: 'DATABASE_URL not configured' };
    }
  } catch (error) {
    results.database = { status: 'error', message: `Database error: ${error.message}` };
  }

  res.json({
    success: true,
    message: 'Integration test results',
    results
  });
});

export { router as dashboardRoutes };