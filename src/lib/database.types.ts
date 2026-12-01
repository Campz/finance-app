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

type LinhaContaFixa = {
  id: string;
  user_id: string;
  mes_id: string;
  nome: string;
  valor_total_centavos: number;
  percentual_usuario: number;
  pessoa_id: string | null;
  paga: boolean;
  ordem: number;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      conta_fixa: {
        Row: LinhaContaFixa;
        Insert: Pick<LinhaContaFixa, 'mes_id' | 'nome' | 'valor_total_centavos'> &
          Partial<Omit<LinhaContaFixa, 'mes_id' | 'nome' | 'valor_total_centavos'>>;
        Update: Partial<LinhaContaFixa>;
        Relationships: [
          {
            foreignKeyName: 'conta_fixa_mes_id_user_id_fkey';
            columns: ['mes_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'mes';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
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
