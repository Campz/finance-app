type LinhaMes = {
  id: string;
  user_id: string;
  ano: number;
  mes: number;
  salario_centavos: number;
  percentual_dizimo: number;
  percentual_investimento: number;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      mes: {
        Row: LinhaMes;
        Insert: Pick<LinhaMes, 'ano' | 'mes' | 'salario_centavos'> &
          Partial<Omit<LinhaMes, 'ano' | 'mes' | 'salario_centavos'>>;
        Update: Partial<LinhaMes>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
