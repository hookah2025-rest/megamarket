import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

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

    const url = new URL(req.url);
    const productId = url.searchParams.get('id');

    // Если запрашивается конкретный товар
    if (productId) {
      const { data: product, error } = await supabaseClient
        .from('products')
        .select(`
          *,
          product_groups (
            id,
            name,
            description
          )
        `)
        .eq('id', productId)
        .eq('status', 'active')
        .single();

      if (error) {
        console.error('Error fetching product:', error);
        throw error;
      }

      return new Response(
        JSON.stringify({ product }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    // Загрузка всех товаров
    const { data: products, error: productsError } = await supabaseClient
      .from('products')
      .select(`
        *,
        product_groups (
          id,
          name,
          description
        )
      `)
      .eq('status', 'active')
      .order('name');

    if (productsError) {
      console.error('Error fetching products:', productsError);
      throw productsError;
    }

    // Загрузка категорий
    const { data: groups, error: groupsError } = await supabaseClient
      .from('product_groups')
      .select('*')
      .order('name');

    if (groupsError) {
      console.error('Error fetching groups:', groupsError);
    }

    console.log(`Loaded ${products?.length || 0} products`);

    return new Response(
      JSON.stringify({
        products: products || [],
        categories: groups || []
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in public-products function:', error);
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
