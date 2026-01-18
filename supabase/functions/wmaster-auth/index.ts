import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const WMASTER_API_KEY = Deno.env.get('WMASTER_API_KEY') || 'crm_04e623d60a1b2843a078b86e9cff42856b8f9584acd715805620571e6a1ffc36';
const WMASTER_API_URL = 'https://wmaster.pro/api';

console.log('WMaster Auth API configuration:', {
  hasApiKey: !!WMASTER_API_KEY,
  apiUrl: WMASTER_API_URL
});

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, email, password, first_name, last_name, phone, company_id } = await req.json();
    
    console.log('Auth request:', { action, email, company_id });

    let endpoint = '';
    let body: any = { email, password, company_id };

    if (action === 'register') {
      endpoint = '/users/register';
      body = { email, password, first_name, last_name, phone, company_id };
    } else if (action === 'login') {
      endpoint = '/users/login';
      body = { email, password, company_id };
    } else {
      return new Response(
        JSON.stringify({ error: 'Invalid action. Use "register" or "login"' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('Calling WMaster API:', WMASTER_API_URL + endpoint);

    const response = await fetch(WMASTER_API_URL + endpoint, {
      method: 'POST',
      headers: {
        'x-api-key': WMASTER_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    console.log('WMaster API response status:', response.status);

    const data = await response.json().catch(() => ({}));
    
    if (!response.ok) {
      console.error('WMaster API error:', response.status, data);
      return new Response(
        JSON.stringify({ 
          error: data.message || `WMaster API error: ${response.status}`,
          details: data
        }), 
        {
          status: response.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('Auth successful');
    return new Response(JSON.stringify(data), {
      headers: { 
        ...corsHeaders, 
        'Content-Type': 'application/json'
      },
      status: 200,
    });
  } catch (error) {
    console.error('Error in wmaster-auth function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ 
      error: 'Ошибка авторизации',
      details: errorMessage 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
