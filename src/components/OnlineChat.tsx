import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, X, Send, User, Bot } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { getCompanyId } from "@/config/store-config";

interface ChatMessage {
  id: string;
  content: string;
  conversation_id: string;
  platform: string;
  sent_at: string;
  is_outgoing: boolean;
  sender_name: string | null;
  sender_phone: string | null;
}

const COMPANY_ID = getCompanyId();

export const OnlineChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Функция для воспроизведения звукового сигнала
  const playNotificationSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setConversationId(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setConversationId(session.user.id);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Загружаем историю при открытии чата
  useEffect(() => {
    if (!user || !isOpen || !conversationId) return;
    
    let isMounted = true;
    
    const loadHistory = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('web-chat', {
          body: {
            action: 'history',
            companyId: COMPANY_ID,
            conversationId,
            limit: 50,
          },
        });

        if (error) {
          console.error('Error loading chat history via web-chat:', error);
          if (isMounted) {
            setMessages([]);
          }
          return;
        }

        if (isMounted && data?.success && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } catch (error) {
        console.error('Error loading chat history:', error);
        if (isMounted) {
          setMessages([]);
        }
      }
    };

    loadHistory();

    return () => {
      isMounted = false;
    };
  }, [user?.id, isOpen, conversationId]);

  // Polling для новых сообщений от бота
  useEffect(() => {
    if (!user || !isOpen || !conversationId) {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
      return;
    }

    const pollMessages = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('web-chat', {
          body: {
            action: 'poll',
            companyId: COMPANY_ID,
            conversationId,
          },
        });
        
        if (error) {
          console.error('Error polling messages via web-chat:', error);
          return;
        }
        
        if (data?.success && Array.isArray(data.messages) && data.messages.length > 0) {
          // Добавляем новые сообщения, которых еще нет
          setMessages((current) => {
            const newMessages = data.messages.filter(
              (newMsg: ChatMessage) => !current.some(msg => msg.id === newMsg.id)
            );
            
            if (newMessages.length > 0) {
              playNotificationSound();
              
              if (!isOpen) {
                setUnreadCount(prev => prev + newMessages.length);
                toast.info('Новое сообщение в чате', {
                  description: newMessages[0].content?.substring(0, 50) + (newMessages[0].content && newMessages[0].content.length > 50 ? '...' : ''),
                  action: {
                    label: 'Открыть',
                    onClick: () => setIsOpen(true)
                  }
                });
              }
              
              return [...current, ...newMessages];
            }
            
            return current;
          });
        }
      } catch (error) {
        console.error('Error polling messages:', error);
      }
    };

    pollIntervalRef.current = setInterval(pollMessages, 3000);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [user, isOpen, conversationId]);

  // Realtime подписка на новые сообщения
  useEffect(() => {
    if (!user || !conversationId) return;

    const channel = supabase
      .channel('direct_messages_webchat_realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages',
          filter: `conversation_id=eq.${conversationId},platform=eq.webchat`,
        },
        (payload) => {
          const newMsg = payload.new as ChatMessage;
          
          setMessages((current) => {
            const exists = current.some(msg => msg.id === newMsg.id);
            if (exists) return current;
            return [...current, newMsg];
          });

          if (!newMsg.is_outgoing) {
            playNotificationSound();
            
            if (!isOpen) {
              setUnreadCount(prev => prev + 1);
              toast.info('Новое сообщение в чате', {
                description: newMsg.content?.substring(0, 50) + (newMsg.content && newMsg.content.length > 50 ? '...' : ''),
                action: {
                  label: 'Открыть',
                  onClick: () => setIsOpen(true)
                }
              });
            } else {
              toast.success('Получен ответ от оператора');
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, isOpen, conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    if (!user) {
      toast.error('Войдите или зарегистрируйтесь для отправки сообщений');
      return;
    }

    setLoading(true);
    const messageText = newMessage.trim();
    setNewMessage("");

    try {
      // Получаем данные профиля
      const { data: profileData } = await supabase
        .from('profiles')
        .select('full_name, phone')
        .eq('id', user.id)
        .maybeSingle();

      // Если это первое сообщение (нет conversationId), используем action: start
      if (!conversationId) {
        const convId = user.id;

        const { data, error } = await supabase.functions.invoke('web-chat', {
          body: {
            action: 'start',
            companyId: COMPANY_ID,
            conversationId: convId,
            name: profileData?.full_name || user.email || 'Пользователь',
            phone: profileData?.phone || user.email,
            message: messageText,
          },
        });

        if (error) {
          throw error;
        }

        if (data?.success) {
          setConversationId(convId);
          
          // Добавляем сообщение локально
          const newMsg: ChatMessage = {
            id: data.messageId,
            conversation_id: convId,
            content: messageText,
            platform: 'webchat',
            is_outgoing: true,
            sent_at: new Date().toISOString(),
            sender_name: profileData?.full_name || user.email || 'Пользователь',
            sender_phone: profileData?.phone || null,
          };
          
          setMessages([newMsg]);
        } else {
          throw new Error(data?.error || 'Ошибка начала чата');
        }
      } else {
        const { data, error } = await supabase.functions.invoke('web-chat', {
          body: {
            action: 'send',
            companyId: COMPANY_ID,
            conversationId,
            message: messageText,
          },
        });

        if (error) {
          throw error;
        }

        if (data?.success) {
          // Добавляем сообщение локально
          const newMsg: ChatMessage = {
            id: data.messageId,
            conversation_id: conversationId,
            content: messageText,
            platform: 'webchat',
            is_outgoing: true,
            sent_at: new Date().toISOString(),
            sender_name: profileData?.full_name || user.email || 'Пользователь',
            sender_phone: profileData?.phone || null,
          };
          
          setMessages((current) => {
            const exists = current.some(msg => msg.id === newMsg.id);
            return exists ? current : [...current, newMsg];
          });
        } else {
          throw new Error(data?.error || 'Ошибка отправки сообщения');
        }
      }

      toast.success('Сообщение отправлено');
      
    } catch (error: any) {
      console.error('Error sending message:', error);
      toast.error('Ошибка отправки сообщения');
      setNewMessage(messageText);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Chat Button */}
      {!isOpen && (
        <Button
          onClick={() => {
            setIsOpen(true);
            setUnreadCount(0);
          }}
          className="!fixed !bottom-6 !right-6 rounded-full h-14 w-14 shadow-lg !z-[9999]"
          size="icon"
        >
          <MessageSquare className="h-6 w-6" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full h-5 w-5 flex items-center justify-center text-xs font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className="!fixed !bottom-6 !right-6 w-96 h-[500px] shadow-2xl !z-[9999] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-primary text-primary-foreground rounded-t-lg">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              <h3 className="font-semibold">Онлайн чат</h3>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/20"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Messages */}
          <ScrollArea ref={scrollRef} className="flex-1 p-4">
            <div className="space-y-4">
              {!user && (
                <div className="text-center py-8 space-y-4">
                  <p className="text-muted-foreground">Войдите или зарегистрируйтесь, чтобы начать диалог</p>
                  <div className="flex gap-2 justify-center">
                    <Button
                      onClick={() => {
                        setIsOpen(false);
                        window.location.href = '/auth';
                      }}
                      size="sm"
                    >
                      Войти
                    </Button>
                    <Button
                      onClick={() => {
                        setIsOpen(false);
                        window.location.href = '/auth';
                      }}
                      variant="outline"
                      size="sm"
                    >
                      Регистрация
                    </Button>
                  </div>
                </div>
              )}
              
              {user && messages.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  <p>Начните диалог с нашей поддержкой</p>
                </div>
              )}
              
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${
                    msg.is_outgoing ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      msg.is_outgoing
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-secondary-foreground'
                    }`}
                  >
                    {msg.is_outgoing ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>

                  <div
                    className={`flex-1 ${
                      msg.is_outgoing ? 'text-right' : 'text-left'
                    }`}
                  >
                    <div
                      className={`inline-block p-3 rounded-lg max-w-[85%] ${
                        msg.is_outgoing
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {msg.sent_at && !isNaN(new Date(msg.sent_at).getTime())
                        ? formatDistanceToNow(new Date(msg.sent_at), {
                            addSuffix: true,
                            locale: ru,
                          })
                        : 'только что'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="p-4 border-t">
            <div className="flex gap-2">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Напишите сообщение..."
                disabled={loading || !user}
                className="flex-1"
              />
              <Button type="submit" disabled={loading || !newMessage.trim() || !user} size="icon">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </Card>
      )}
    </>
  );
};
