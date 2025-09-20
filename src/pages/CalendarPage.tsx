import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, Clock, Video, Phone, Users, MapPin, Bell, Loader2, Play, Plus, RefreshCw, ExternalLink, CalendarCheck, CalendarDays } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { format, parseISO, isToday, isTomorrow, isYesterday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAuth } from '@/contexts/AuthContext';

const CalendarPage = () => {
  const { user } = useAuth();

  // SEO metadata
  useEffect(() => {
    document.title = "Calendário de Reuniões | NEXUS Intelligence";
    
    // Meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', 'Gerencie suas reuniões e compromissos conectados ao Google Calendar com a plataforma NEXUS Intelligence.');
    
    // Open Graph tags
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      document.head.appendChild(ogTitle);
    }
    ogTitle.setAttribute('content', 'Calendário de Reuniões | NEXUS Intelligence');
    
    let ogDescription = document.querySelector('meta[property="og:description"]');
    if (!ogDescription) {
      ogDescription = document.createElement('meta');
      ogDescription.setAttribute('property', 'og:description');
      document.head.appendChild(ogDescription);
    }
    ogDescription.setAttribute('content', 'Gerencie suas reuniões e compromissos conectados ao Google Calendar com a plataforma NEXUS Intelligence.');
    
    let ogType = document.querySelector('meta[property="og:type"]');
    if (!ogType) {
      ogType = document.createElement('meta');
      ogType.setAttribute('property', 'og:type');
      document.head.appendChild(ogType);
    }
    ogType.setAttribute('content', 'website');
    
    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', window.location.href);
  }, []);
  
  // Buscar eventos do Google Calendar
  const { data: calendarData, isLoading, error, refetch } = useQuery({
    queryKey: ['/api/calendar-events'],
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });

  // Função para formatar data de forma amigável
  const formatEventDate = (dateStr: string): string => {
    try {
      const date = parseISO(dateStr);
      if (isToday(date)) {
        return 'Hoje';
      } else if (isTomorrow(date)) {
        return 'Amanhã';
      } else if (isYesterday(date)) {
        return 'Ontem';
      } else {
        return format(date, "d 'de' MMMM", { locale: ptBR });
      }
    } catch {
      return dateStr;
    }
  };

  // Função para abrir link do Google Meet
  const openMeetLink = (meetLink: string) => {
    if (meetLink) {
      window.open(meetLink, '_blank', 'noopener,noreferrer');
    }
  };

  // Função para gerar link do Google Calendar
  const openGoogleCalendar = () => {
    window.open('https://calendar.google.com/', '_blank', 'noopener,noreferrer');
  };

  // Função para determinar se um evento está acontecendo agora
  const isEventNow = (event: any): boolean => {
    if (!event.date || !event.time) return false;
    try {
      const now = new Date();
      const eventDate = parseISO(event.date);
      
      // Parse do horário do evento (formato esperado: "HH:mm")
      const [hours, minutes] = event.time.split(':').map(Number);
      const eventStart = new Date(eventDate);
      eventStart.setHours(hours, minutes, 0, 0);
      
      // Duração padrão de 60 minutos se não especificada
      const duration = event.duration || 60;
      const eventEnd = new Date(eventStart.getTime() + duration * 60 * 1000);
      
      // Verifica se agora está dentro do intervalo do evento
      return now >= eventStart && now < eventEnd;
    } catch {
      return false;
    }
  };

  // Função para determinar se um evento está próximo (nas próximas 30 min)
  const isEventSoon = (event: any): boolean => {
    if (!event.date || !event.time) return false;
    try {
      const now = new Date();
      const eventDate = parseISO(event.date);
      
      // Parse do horário do evento
      const [hours, minutes] = event.time.split(':').map(Number);
      const eventStart = new Date(eventDate);
      eventStart.setHours(hours, minutes, 0, 0);
      
      // Verifica se o evento começa nos próximos 30 minutos
      const thirtyMinutesFromNow = new Date(now.getTime() + 30 * 60 * 1000);
      return eventStart > now && eventStart <= thirtyMinutesFromNow;
    } catch {
      return false;
    }
  };

  if (isLoading) {
    return (
      <div className="bg-luxury relative overflow-hidden">
        
        {/* Luxury Background Elements */}
        <div className="fixed inset-0 bg-gradient-to-br from-background via-background/98 to-muted/3" />
        
        {/* Premium Ambient Lights */}
        <div className="fixed top-0 left-1/3 w-96 h-96 bg-primary/4 rounded-full blur-3xl animate-float" />
        <div className="fixed bottom-0 right-1/3 w-80 h-80 bg-secondary/3 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
        
        <main className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-6 lg:space-y-8 animate-fade-in">
          <div className="flex items-center justify-center h-96">
            <Card className="glass-card border-border/20 p-8">
              <div className="flex items-center space-x-3">
                <Loader2 className="w-6 h-6 animate-spin text-primary" data-testid="loader-calendar" />
                <span className="text-lg font-semibold text-foreground">Carregando calendário...</span>
              </div>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  const events = calendarData?.data || [];
  const hasEvents = events.length > 0;

  return (
    <div className="bg-luxury relative overflow-hidden">
      
      {/* Luxury Background Elements */}
      <div className="fixed inset-0 bg-gradient-to-br from-background via-background/98 to-muted/3" />
      
      {/* Premium Ambient Lights */}
      <div className="fixed top-0 left-1/3 w-96 h-96 bg-primary/4 rounded-full blur-3xl animate-float" />
      <div className="fixed bottom-0 right-1/3 w-80 h-80 bg-secondary/3 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
      
      <main className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-6 lg:space-y-8 animate-fade-in">
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-black text-foreground tracking-tight gradient-text" data-testid="text-page-title-calendar">
                  Calendário de Reuniões
                </h1>
                <p className="text-xl text-muted-foreground/80 mt-2" data-testid="text-page-subtitle">
                  Gerencie suas reuniões e compromissos conectados ao Google Calendar
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => refetch()}
                  variant="outline"
                  size="sm"
                  className="h-10"
                  data-testid="button-refresh-calendar"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Atualizar
                </Button>
                <Button
                  onClick={openGoogleCalendar}
                  className="h-10"
                  data-testid="button-open-google-calendar"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Abrir Google Calendar
                </Button>
              </div>
            </div>

            {error && (
              <Card className="glass-card border-border/20 hover:shadow-luxury transition-elegant border-destructive/30 bg-destructive/5" data-testid="card-error-calendar">
                <CardHeader>
                  <CardTitle className="text-destructive flex items-center gap-2" data-testid="text-error-title">
                    <Bell className="w-5 h-5" />
                    Erro ao carregar calendário
                  </CardTitle>
                  <CardDescription data-testid="text-error-description">
                    {calendarData?.warning || 'Não foi possível conectar ao Google Calendar. Verifique as configurações.'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={() => refetch()} variant="outline" size="sm" data-testid="button-retry-calendar">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Tentar novamente
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Status da conexão */}
            {calendarData && (
              <Card className="glass-card border-border/20 hover:shadow-luxury transition-elegant" data-testid="card-status-integration">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2" data-testid="text-status-title">
                      <Calendar className="w-5 h-5 text-primary" />
                      Status da Integração
                    </CardTitle>
                    <Badge 
                      variant={calendarData.source === 'google_calendar' || calendarData.source === 'google_calendar_and_ical' ? 'default' : 'secondary'}
                      data-testid="badge-connection-status"
                    >
                      {calendarData.source === 'google_calendar' || calendarData.source === 'google_calendar_and_ical' ? 'Conectado' : 'Dados de Teste'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground" data-testid="text-status-source">
                      Fonte: {calendarData.source === 'google_calendar' || calendarData.source === 'google_calendar_and_ical' ? 'Google Calendar' : 'Dados mockados'}
                    </p>
                    <p className="text-muted-foreground" data-testid="text-status-total">
                      Total de eventos: {calendarData.total || 0}
                    </p>
                    {calendarData.warning && (
                      <p className="text-amber-600 dark:text-amber-400" data-testid="text-status-warning">⚠️ {calendarData.warning}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Lista de eventos melhorada */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black gradient-text" data-testid="text-section-title-meetings">Suas Reuniões</h2>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs" data-testid="badge-event-count">
                    <CalendarDays className="w-3 h-3 mr-1" />
                    {events.length} evento{events.length !== 1 ? 's' : ''}
                  </Badge>
                </div>
              </div>
              
              {hasEvents ? (
                <div className="space-y-4">
                  {events.map((event: any, index: number) => {
                    const eventNow = isEventNow(event);
                    const eventSoon = isEventSoon(event);
                    
                    return (
                      <Card 
                        key={event.id || index} 
                        className={`glass-card transition-elegant hover:shadow-luxury ${
                          eventNow ? 'border-green-500/50 bg-green-500/5' : 
                          eventSoon ? 'border-primary/50 bg-primary/5' : 'border-border/20'
                        }`}
                        data-testid={`card-event-${event.id || index}`}
                      >
                        <CardContent className="p-6">
                          <div className="space-y-4">
                            {/* Header do evento */}
                            <div className="flex items-start justify-between">
                              <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-3 flex-wrap">
                                  <h3 className="font-black text-xl text-foreground" data-testid={`text-event-title-${event.id || index}`}>
                                    {event.title || event.summary || 'Evento sem título'}
                                  </h3>
                                  
                                  {eventNow && (
                                    <Badge className="bg-green-500 text-white animate-pulse">
                                      <div className="w-2 h-2 bg-white rounded-full mr-2" />
                                      AGORA
                                    </Badge>
                                  )}
                                  
                                  {eventSoon && !eventNow && (
                                    <Badge className="bg-primary text-primary-foreground">
                                      <Clock className="w-3 h-3 mr-1" />
                                      EM BREVE
                                    </Badge>
                                  )}
                                  
                                  <Badge variant={event.status === 'confirmado' ? 'default' : 
                                                 event.status === 'cancelado' ? 'destructive' : 'secondary'}>
                                    {event.status === 'confirmado' ? 'Confirmado' : 
                                     event.status === 'provisorio' ? 'Provisório' : 
                                     event.status === 'cancelado' ? 'Cancelado' : 'Pendente'}
                                  </Badge>
                                </div>
                                
                                {event.description && (
                                  <p className="text-muted-foreground text-sm leading-relaxed" data-testid={`text-event-description-${event.id || index}`}>
                                    {event.description}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Informações do evento */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                              <div className="flex items-center gap-2 text-sm">
                                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                                  <Calendar className="w-4 h-4 text-primary" />
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground">Data</p>
                                  <p className="font-semibold">{formatEventDate(event.date)}</p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2 text-sm">
                                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                                  <Clock className="w-4 h-4 text-primary" />
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground">Horário</p>
                                  <p className="font-semibold">
                                    {event.time}
                                    {event.duration && <span className="text-muted-foreground ml-1">({event.duration}min)</span>}
                                  </p>
                                </div>
                              </div>
                              
                              {event.client && (
                                <div className="flex items-center gap-2 text-sm">
                                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                                    <Users className="w-4 h-4 text-primary" />
                                  </div>
                                  <div>
                                    <p className="text-xs text-muted-foreground">Cliente</p>
                                    <p className="font-semibold" data-testid={`text-event-client-${event.id || index}`}>{event.client}</p>
                                  </div>
                                </div>
                              )}
                              
                              {event.location && (
                                <div className="flex items-center gap-2 text-sm">
                                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                                    <MapPin className="w-4 h-4 text-primary" />
                                  </div>
                                  <div>
                                    <p className="text-xs text-muted-foreground">Local</p>
                                    <p className="font-semibold">{event.location}</p>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Ações da reunião */}
                            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border/20">
                              {event.meetLink ? (
                                <Button
                                  onClick={() => openMeetLink(event.meetLink)}
                                  className="flex-1 h-12 bg-green-600 hover:bg-green-700 text-white font-semibold"
                                  data-testid={`button-meet-${event.id || index}`}
                                >
                                  <Play className="w-5 h-5 mr-3" />
                                  Entrar na Reunião
                                  <ExternalLink className="w-4 h-4 ml-3" />
                                </Button>
                              ) : (
                                <Button
                                  onClick={openGoogleCalendar}
                                  variant="outline"
                                  className="flex-1 h-12 font-semibold"
                                  data-testid={`button-create-link-${event.id || index}`}
                                >
                                  <Video className="w-5 h-5 mr-3" />
                                  Criar Link de Reunião
                                  <Plus className="w-4 h-4 ml-3" />
                                </Button>
                              )}
                              
                              <Button
                                onClick={openGoogleCalendar}
                                variant="outline"
                                className="h-12 px-6 font-semibold"
                                data-testid={`button-view-calendar-${event.id || index}`}
                              >
                                <CalendarCheck className="w-5 h-5 mr-2" />
                                Ver no Calendar
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <Card className="glass-card border-border/20 hover:shadow-luxury transition-elegant" data-testid="card-empty-events">
                  <CardContent className="p-12 text-center">
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CalendarCheck className="w-10 h-10 text-primary" />
                    </div>
                    <h3 className="text-2xl font-black gradient-text mb-4" data-testid="text-empty-title">Nenhuma reunião agendada</h3>
                    <p className="text-muted-foreground mb-6 max-w-md mx-auto" data-testid="text-empty-description">
                      Você não tem reuniões programadas no momento. Que tal agendar uma nova reunião?
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-3 max-w-sm mx-auto">
                      <Button onClick={() => refetch()} variant="outline" className="h-12" data-testid="button-refresh-empty">
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Atualizar
                      </Button>
                      <Button onClick={openGoogleCalendar} className="h-12" data-testid="button-schedule-empty">
                        <Calendar className="w-4 h-4 mr-2" />
                        Agendar Reunião
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Integração aprimorada com Google Calendar */}
            <Card className="glass-card border-border/20 hover:shadow-luxury transition-elegant" data-testid="card-calendar-integration">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-black gradient-text" data-testid="text-calendar-title">
                        Calendário Completo
                      </CardTitle>
                      <CardDescription data-testid="text-calendar-description">
                        Visualize todos os seus compromissos em tempo real
                      </CardDescription>
                    </div>
                  </div>
                  <Button
                    onClick={openGoogleCalendar}
                    className="h-10"
                    data-testid="button-open-calendar-full"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Abrir Calendar
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Controles de visualização */}
                  <div className="flex flex-col sm:flex-row gap-3 p-4 bg-muted/20 rounded-lg border border-border/30">
                    <div className="flex items-center gap-2 text-sm">
                      <CalendarDays className="w-4 h-4 text-primary" />
                      <span className="font-medium">Visualização:</span>
                      <span className="text-muted-foreground">Semanal</span>
                    </div>
                    <Separator orientation="vertical" className="hidden sm:block h-4" />
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-primary" />
                      <span className="font-medium">Fuso:</span>
                      <span className="text-muted-foreground">São Paulo (GMT-3)</span>
                    </div>
                  </div>

                  {/* Calendário integrado mostrando todos os horários */}
                  {calendarData && (calendarData.source === 'google_calendar' || calendarData.source === 'google_calendar_and_ical') ? (
                    <div className="relative">
                      <iframe
                        src={`https://calendar.google.com/calendar/embed?height=600&wkst=1&bgcolor=%230a0a0a&ctz=America%2FSao_Paulo&src=${encodeURIComponent(user?.email || 'calendar@empresa.com')}&color=%23FFE34D&showCalendars=1&showTabs=1&showPrint=0&showNav=1&showDate=1&showTitle=0&mode=WEEK&showTz=0&hl=pt_BR&theme=1`}
                        className="w-full h-[600px] rounded-lg border border-border/30 bg-background"
                        frameBorder="0"
                        scrolling="yes"
                        data-testid="iframe-google-calendar"
                        title="Calendário integrado - Visualização completa"
                      />
                      
                      {/* Overlay sutil para integração visual */}
                      <div className="absolute inset-0 bg-gradient-to-t from-background/20 via-transparent to-background/20 pointer-events-none rounded-lg" />
                      
                      {/* Indicador de carregamento */}
                      <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm px-3 py-1 rounded-full text-xs text-muted-foreground border border-border/30">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                          Sincronizado
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-[600px] rounded-lg border border-border/30 bg-muted/10">
                      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                        <Calendar className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">Calendário não disponível</h3>
                      <p className="text-muted-foreground text-center max-w-md mb-4">
                        Para visualizar seu calendário integrado, você precisa estar logado com uma conta do Google.
                      </p>
                      <Button
                        onClick={openGoogleCalendar}
                        className="h-10"
                        data-testid="button-open-calendar-unavailable"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Abrir Google Calendar
                      </Button>
                    </div>
                  )}

                  {/* Informações adicionais */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground" data-testid="text-sync-status">
                      <div className="w-2 h-2 bg-green-500 rounded-full" />
                      <span>Sincronizado com Google Calendar</span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Button
                        onClick={() => refetch()}
                        variant="outline"
                        size="sm"
                        className="h-9"
                        data-testid="button-sync-calendar"
                      >
                        <RefreshCw className="w-3 h-3 mr-2" />
                        Sincronizar
                      </Button>
                      <Button
                        onClick={openGoogleCalendar}
                        variant="outline"
                        size="sm"
                        className="h-9"
                        data-testid="button-open-new-tab"
                      >
                        <ExternalLink className="w-3 h-3 mr-2" />
                        Nova aba
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
};

export default CalendarPage;