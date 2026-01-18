import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

const Debug = () => {
  const [results, setResults] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const checkTable = async (tableName: string) => {
    setLoading(true);
    try {
      const supabaseAny: any = supabase;
      
      // Пробуем загрузить данные
      const { data, error, count } = await supabaseAny
        .from(tableName)
        .select('*', { count: 'exact' })
        .limit(3);
      
      setResults((prev: any) => ({
        ...prev,
        [tableName]: {
          success: !error,
          error: error?.message,
          count,
          data,
          fields: data?.[0] ? Object.keys(data[0]) : []
        }
      }));
    } catch (err: any) {
      setResults((prev: any) => ({
        ...prev,
        [tableName]: {
          success: false,
          error: err.message
        }
      }));
    }
    setLoading(false);
  };

  const tables = [
    'products',
    'product_groups',
    'leads',
    'sales',
    'profiles',
    'companies',
    'categories',
    'chat_messages'
  ];

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">🔍 Database Debug</h1>
        
        <div className="mb-6 flex flex-wrap gap-2">
          {tables.map(table => (
            <Button
              key={table}
              onClick={() => checkTable(table)}
              disabled={loading}
              variant="outline"
            >
              Check {table}
            </Button>
          ))}
          <Button
            onClick={() => tables.forEach(t => checkTable(t))}
            disabled={loading}
            variant="default"
          >
            Check All
          </Button>
        </div>

        <div className="space-y-4">
          {Object.entries(results).map(([tableName, result]: [string, any]) => (
            <Card key={tableName}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {result.success ? '✅' : '❌'} {tableName}
                  {result.count !== undefined && (
                    <span className="text-sm text-muted-foreground">
                      ({result.count} rows)
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {result.error && (
                  <div className="text-red-500 mb-4">
                    <strong>Error:</strong> {result.error}
                  </div>
                )}
                
                {result.fields && result.fields.length > 0 && (
                  <div className="mb-4">
                    <strong>Fields:</strong>
                    <div className="text-sm text-muted-foreground">
                      {result.fields.join(', ')}
                    </div>
                  </div>
                )}
                
                {result.data && result.data.length > 0 && (
                  <div>
                    <strong>Sample Data:</strong>
                    <pre className="text-xs bg-muted p-2 rounded mt-2 overflow-auto max-h-96">
                      {JSON.stringify(result.data, null, 2)}
                    </pre>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Debug;
