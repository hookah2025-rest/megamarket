import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getCompanyId } from "@/config/store-config";

const COMPANY_ID = getCompanyId();

export const useCompany = () => {
  return useQuery({
    queryKey: ['company', COMPANY_ID],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('companies')
        .select('*')
        .eq('id', COMPANY_ID)
        .maybeSingle();

      if (error) {
        console.error('Error fetching company:', error);
        return null;
      }
      return data as any;
    },
    staleTime: 5 * 60 * 1000, // 5 минут
  });
};
