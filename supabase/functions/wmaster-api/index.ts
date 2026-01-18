import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const WMASTER_API_KEY = Deno.env.get('WMASTER_API_KEY');
const WMASTER_API_URL = Deno.env.get('WMASTER_API_URL');
const COMPANY_ID = 'df842c26-e144-4f99-be0f-a4263c62f6e8';

console.log('WMaster API configuration:', {
  hasApiKey: !!WMASTER_API_KEY,
  apiUrl: WMASTER_API_URL,
  companyId: COMPANY_ID
});

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Simple in-memory cache with TTL
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCacheKey(endpoint: string, method: string): string {
  return `${method}:${endpoint}`;
}

function getFromCache(key: string): any | null {
  const cached = cache.get(key);
  if (!cached) return null;
  
  const now = Date.now();
  if (now - cached.timestamp > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  
  return cached.data;
}

function setCache(key: string, data: any): void {
  cache.set(key, { data, timestamp: Date.now() });
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!WMASTER_API_KEY || !WMASTER_API_URL) {
      console.error('Missing WMaster configuration');
      return new Response(
        JSON.stringify({ 
          error: 'WMaster API не настроен. Проверьте WMASTER_API_KEY и WMASTER_API_URL в настройках.' 
        }), 
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { endpoint, method = 'GET', body } = await req.json();
    
    // Check cache for GET requests
    if (method === 'GET') {
      const cacheKey = getCacheKey(endpoint, method);
      const cachedData = getFromCache(cacheKey);
      if (cachedData) {
        console.log('Returning cached data for:', endpoint);
        return new Response(JSON.stringify(cachedData), {
          headers: { 
            ...corsHeaders, 
            'Content-Type': 'application/json',
            'X-Cache': 'HIT'
          },
          status: 200,
        });
      }
    }
    
    console.log('Calling WMaster API:', { endpoint, method });

    const url = endpoint.includes('?') 
      ? `${WMASTER_API_URL}${endpoint}&companyId=${COMPANY_ID}`
      : `${WMASTER_API_URL}${endpoint}?companyId=${COMPANY_ID}`;

    console.log('Request URL:', url);

    const response = await fetch(url, {
      method,
      headers: {
        'x-api-key': WMASTER_API_KEY,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      console.error('WMaster API error:', response.status, response.statusText);
      const errorText = await response.text();
      console.error('Error response:', errorText);
      return new Response(
        JSON.stringify({ 
          error: `WMaster API error: ${response.status} ${response.statusText}`,
          details: errorText
        }), 
        {
          status: response.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const data = await response.json();
    console.log('Response from WMaster API received successfully');
    
    // Cache GET requests
    if (method === 'GET') {
      const cacheKey = getCacheKey(endpoint, method);
      setCache(cacheKey, data);
    }

    return new Response(JSON.stringify(data), {
      headers: { 
        ...corsHeaders, 
        'Content-Type': 'application/json',
        'X-Cache': 'MISS'
      },
      status: 200,
    });
  } catch (error) {
    console.error('Error in wmaster-api function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ 
      error: 'Ошибка вызова WMaster API',
      details: errorMessage 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
