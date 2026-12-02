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

type LinhaAssinatura = {
  id: string;
  user_id: string;
  mes_id: string;
  nome: string;
  valor_centavos: number;
  ordem: number;
  created_at: string;
};

type LinhaCompraParcelada = {
  id: string;
  user_id: string;
  mes_id: string;
  nome: string;
  valor_parcela_centavos: number;
  parcela_atual: number;
  total_parcelas: number;
  ordem: number;
  created_at: string;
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

type LinhaPessoa = {
  id: string;
  user_id: string;
  nome: string;
  created_at: string;
};

type LinhaAcerto = {
  id: string;
  user_id: string;
  mes_id: string;
  pessoa_id: string;
  recebido: boolean;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      acerto: {
        Row: LinhaAcerto;
        Insert: Pick<LinhaAcerto, 'mes_id' | 'pessoa_id'> &
          Partial<Omit<LinhaAcerto, 'mes_id' | 'pessoa_id'>>;
        Update: Partial<LinhaAcerto>;
        Relationships: [
          {
            foreignKeyName: 'acerto_mes_id_user_id_fkey';
            columns: ['mes_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'mes';
            referencedColumns: ['id', 'user_id'];
          },
          {
            foreignKeyName: 'acerto_pessoa_id_user_id_fkey';
            columns: ['pessoa_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'pessoa';
            referencedColumns: ['id', 'user_id'];
          },
        ];
      };
      assinatura: {
        Row: LinhaAssinatura;
        Insert: Pick<LinhaAssinatura, 'mes_id' | 'nome' | 'valor_centavos'> &
          Partial<Pick<LinhaAssinatura, 'id' | 'user_id' | 'created_at' | 'ordem'>>;
        Update: Partial<LinhaAssinatura>;
        Relationships: [
          {
            foreignKeyName: 'assinatura_user_id_mes_id_fkey';
            columns: ['user_id', 'mes_id'];
            isOneToOne: false;
            referencedRelation: 'mes';
            referencedColumns: ['user_id', 'id'];
          },
        ];
      };
      compra_parcelada: {
        Row: LinhaCompraParcelada;
        Insert: Pick<LinhaCompraParcelada, 'mes_id' | 'nome' | 'valor_parcela_centavos' | 'parcela_atual' | 'total_parcelas'> &
          Partial<Pick<LinhaCompraParcelada, 'id' | 'user_id' | 'created_at' | 'ordem'>>;
        Update: Partial<LinhaCompraParcelada>;
        Relationships: [
          {
            foreignKeyName: 'compra_parcelada_user_id_mes_id_fkey';
            columns: ['user_id', 'mes_id'];
            isOneToOne: false;
            referencedRelation: 'mes';
            referencedColumns: ['user_id', 'id'];
          },
        ];
      };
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
          {
            foreignKeyName: 'conta_fixa_pessoa_id_user_id_fkey';
            columns: ['pessoa_id', 'user_id'];
            isOneToOne: false;
            referencedRelation: 'pessoa';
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
      pessoa: {
        Row: LinhaPessoa;
        Insert: Pick<LinhaPessoa, 'nome'> & Partial<Omit<LinhaPessoa, 'nome'>>;
        Update: Partial<LinhaPessoa>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      abrir_mes: {
        Args: { mes_atual_id: string };
        Returns: LinhaMes[];
      };
      reordenar_itens: {
        Args: { tabela: string; mes_id: string; ids: string[] };
        Returns: undefined;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
