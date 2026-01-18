import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const WMASTER_API_KEY = Deno.env.get('WMASTER_API_KEY') || '';
const BASE_URL = 'https://beydaruokdehcicvxpgs.supabase.co/functions/v1';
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
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    console.log('Starting CRM clients sync...');

    // Получаем клиентов из CRM
    const crmResponse = await fetch(
      `${BASE_URL}/crm-clients?companyId=${COMPANY_ID}`,
      {
        method: 'GET',
        headers: {
          'x-api-key': WMASTER_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!crmResponse.ok) {
      throw new Error(`CRM API error: ${crmResponse.status}`);
    }

    const crmData = await crmResponse.json();
    const crmClients = crmData.clients || crmData.data || [];

    console.log(`Found ${crmClients.length} clients in CRM`);

    let syncedCount = 0;
    let errorCount = 0;

    // Синхронизируем каждого клиента
    for (const crmClient of crmClients) {
      try {
        if (!crmClient.email) {
          console.log(`Skipping client without email: ${crmClient.id}`);
          continue;
        }

        // Ищем пользователей по email через listUsers
        const { data: users } = await supabaseClient.auth.admin.listUsers();
        const authUser = users?.users?.find(u => u.email === crmClient.email);

        if (!authUser) {
          console.log(`No user found for email: ${crmClient.email}`);
          continue;
        }

        // Обновляем профиль пользователя
        const { error: updateError } = await supabaseClient
          .from('profiles')
          .update({
            full_name: crmClient.company || crmClient.contact,
            phone: crmClient.phone,
          })
          .eq('id', authUser.id);

        if (updateError) {
          console.error(`Error updating profile for ${crmClient.email}:`, updateError);
          errorCount++;
        } else {
          console.log(`Synced profile for ${crmClient.email}`);
          syncedCount++;
        }
      } catch (clientError) {
        console.error('Error syncing client:', clientError);
        errorCount++;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Synced ${syncedCount} clients, ${errorCount} errors`,
        synced: syncedCount,
        errors: errorCount,
        total: crmClients.length,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in sync-crm-clients function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
