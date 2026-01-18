import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const WMASTER_API_KEY = Deno.env.get('WMASTER_API_KEY') || 'crm_04e623d60a1b2843a078b86e9cff42856b8f9584acd715805620571e6a1ffc36';
const BASE_URL_CRM = 'https://beydaruokdehcicvxpgs.supabase.co/functions/v1/external-api';
const COMPANY_ID = 'df842c26-e144-4f99-be0f-a4263c62f6e8';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { message, sender, userId, phone, email, wmasterMessageId } = await req.json();

    console.log('Syncing message:', { sender, userId, wmasterMessageId });

    // Нормализация sender для соответствия CHECK constraint
    const normalizeSender = (raw?: string | null): string => {
      if (raw === "bot") return "bot";
      if (raw === "operator") return "operator";
      return "user";
    };

    // Проверяем, не синхронизировано ли уже это сообщение
    if (wmasterMessageId) {
      const { data: existing } = await supabase
        .from('chat_messages')
        .select('id')
        .eq('wmaster_message_id', wmasterMessageId)
        .single();

      if (existing) {
        console.log('Message already synced:', wmasterMessageId);
        return new Response(
          JSON.stringify({ success: true, message: 'Already synced' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // Сохраняем сообщение в БД
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        user_id: userId,
        wmaster_message_id: wmasterMessageId,
        message,
        sender: normalizeSender(sender),
      })
      .select()
      .single();

    if (error) {
      console.error('Error saving message:', error);
      throw error;
    }

    console.log('Message synced successfully:', data.id);

    // Отправляем сообщение в внешнюю CRM систему
    try {
      const wmasterUrl = `${BASE_URL_CRM}/web-chat?companyId=${COMPANY_ID}`;
      console.log('Sending to wmaster CRM:', wmasterUrl);
      
      const wmasterResponse = await fetch(wmasterUrl, {
        method: 'POST',
        headers: {
          'x-api-key': WMASTER_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          sender,
          userId,
          phone,
          email,
          messageId: data.id,
        }),
      });

      if (wmasterResponse.ok) {
        const wmasterData = await wmasterResponse.json();
        console.log('Successfully synced to wmaster CRM:', wmasterData);
        
        // Обновляем запись с wmaster_message_id если CRM вернула ID
        if (wmasterData.id) {
          await supabase
            .from('chat_messages')
            .update({ 
              wmaster_message_id: wmasterData.id,
              synced_at: new Date().toISOString()
            })
            .eq('id', data.id);
        }
      } else {
        console.error('Failed to sync to wmaster CRM:', await wmasterResponse.text());
      }
    } catch (wmasterError) {
      console.error('Error syncing to wmaster CRM:', wmasterError);
      // Не прерываем выполнение, так как сообщение уже сохранено в БД
    }

    return new Response(
      JSON.stringify({ success: true, data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in sync-chat-messages:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
