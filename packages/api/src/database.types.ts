export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      appointments: {
        Row: {
          created_at: string;
          doctor_id: string | null;
          ends_at: string;
          id: string;
          notes: string | null;
          patient_id: string;
          reason: string | null;
          starts_at: string;
          status: Database["public"]["Enums"]["appointment_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          doctor_id?: string | null;
          ends_at: string;
          id?: string;
          notes?: string | null;
          patient_id: string;
          reason?: string | null;
          starts_at: string;
          status?: Database["public"]["Enums"]["appointment_status"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          doctor_id?: string | null;
          ends_at?: string;
          id?: string;
          notes?: string | null;
          patient_id?: string;
          reason?: string | null;
          starts_at?: string;
          status?: Database["public"]["Enums"]["appointment_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "appointments_doctor_id_fkey";
            columns: ["doctor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appointments_patient_id_fkey";
            columns: ["patient_id"];
            isOneToOne: false;
            referencedRelation: "patients";
            referencedColumns: ["id"];
          },
        ];
      };
      patients: {
        Row: {
          birth_date: string | null;
          created_at: string;
          email: string | null;
          full_name: string;
          id: string;
          notes: string | null;
          phone: string | null;
          profile_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          birth_date?: string | null;
          created_at?: string;
          email?: string | null;
          full_name: string;
          id?: string;
          notes?: string | null;
          phone?: string | null;
          profile_id?: string | null;
          updated_at?: string;
        };
        Update: {
          birth_date?: string | null;
          created_at?: string;
          email?: string | null;
          full_name?: string;
          id?: string;
          notes?: string | null;
          phone?: string | null;
          profile_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "patients_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string | null;
          id: string;
          role: Database["public"]["Enums"]["user_role"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          full_name?: string | null;
          id: string;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          full_name?: string | null;
          id?: string;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Relationships: [];
      };
      quote_items: {
        Row: {
          amount: number | null;
          description: string;
          id: string;
          position: number;
          quantity: number;
          quote_id: string;
          tooth: number | null;
          treatment_id: string | null;
          unit_price: number;
        };
        ComputedFields: never;
        Insert: {
          amount?: never;
          description: string;
          id?: string;
          position?: number;
          quantity?: number;
          quote_id: string;
          tooth?: number | null;
          treatment_id?: string | null;
          unit_price: number;
        };
        Update: {
          amount?: never;
          description?: string;
          id?: string;
          position?: number;
          quantity?: number;
          quote_id?: string;
          tooth?: number | null;
          treatment_id?: string | null;
          unit_price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "quote_items_quote_id_fkey";
            columns: ["quote_id"];
            isOneToOne: false;
            referencedRelation: "quotes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quote_items_treatment_id_fkey";
            columns: ["treatment_id"];
            isOneToOne: false;
            referencedRelation: "treatments";
            referencedColumns: ["id"];
          },
        ];
      };
      quotes: {
        Row: {
          created_at: string;
          created_by: string | null;
          currency: string;
          discount: number;
          id: string;
          notes: string | null;
          patient_id: string;
          status: Database["public"]["Enums"]["quote_status"];
          subtotal: number;
          total: number | null;
          updated_at: string;
          valid_until: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          currency?: string;
          discount?: number;
          id?: string;
          notes?: string | null;
          patient_id: string;
          status?: Database["public"]["Enums"]["quote_status"];
          subtotal?: number;
          total?: never;
          updated_at?: string;
          valid_until?: string | null;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          currency?: string;
          discount?: number;
          id?: string;
          notes?: string | null;
          patient_id?: string;
          status?: Database["public"]["Enums"]["quote_status"];
          subtotal?: number;
          total?: never;
          updated_at?: string;
          valid_until?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "quotes_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quotes_patient_id_fkey";
            columns: ["patient_id"];
            isOneToOne: false;
            referencedRelation: "patients";
            referencedColumns: ["id"];
          },
        ];
      };
      teeth_conditions: {
        Row: {
          condition: Database["public"]["Enums"]["tooth_condition"];
          id: string;
          notes: string | null;
          patient_id: string;
          recorded_at: string;
          recorded_by: string | null;
          surface: Database["public"]["Enums"]["tooth_surface"] | null;
          tooth: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          condition: Database["public"]["Enums"]["tooth_condition"];
          id?: string;
          notes?: string | null;
          patient_id: string;
          recorded_at?: string;
          recorded_by?: string | null;
          surface?: Database["public"]["Enums"]["tooth_surface"] | null;
          tooth: number;
          updated_at?: string;
        };
        Update: {
          condition?: Database["public"]["Enums"]["tooth_condition"];
          id?: string;
          notes?: string | null;
          patient_id?: string;
          recorded_at?: string;
          recorded_by?: string | null;
          surface?: Database["public"]["Enums"]["tooth_surface"] | null;
          tooth?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "teeth_conditions_patient_id_fkey";
            columns: ["patient_id"];
            isOneToOne: false;
            referencedRelation: "patients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "teeth_conditions_recorded_by_fkey";
            columns: ["recorded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      treatments: {
        Row: {
          completed_at: string | null;
          created_at: string;
          doctor_id: string | null;
          id: string;
          notes: string | null;
          patient_id: string;
          planned_date: string | null;
          procedure: string;
          started_at: string | null;
          status: Database["public"]["Enums"]["treatment_status"];
          surfaces: Database["public"]["Enums"]["tooth_surface"][];
          tooth: number | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          created_at?: string;
          doctor_id?: string | null;
          id?: string;
          notes?: string | null;
          patient_id: string;
          planned_date?: string | null;
          procedure: string;
          started_at?: string | null;
          status?: Database["public"]["Enums"]["treatment_status"];
          surfaces?: Database["public"]["Enums"]["tooth_surface"][];
          tooth?: number | null;
          updated_at?: string;
        };
        Update: {
          completed_at?: string | null;
          created_at?: string;
          doctor_id?: string | null;
          id?: string;
          notes?: string | null;
          patient_id?: string;
          planned_date?: string | null;
          procedure?: string;
          started_at?: string | null;
          status?: Database["public"]["Enums"]["treatment_status"];
          surfaces?: Database["public"]["Enums"]["tooth_surface"][];
          tooth?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "treatments_doctor_id_fkey";
            columns: ["doctor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "treatments_patient_id_fkey";
            columns: ["patient_id"];
            isOneToOne: false;
            referencedRelation: "patients";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      accept_quote: {
        Args: { p_quote_id: string; p_seen_updated_at: string };
        Returns: Database["public"]["Enums"]["quote_status"];
      };
      is_valid_fdi: { Args: { n: number }; Returns: boolean };
      unlinked_patient_user_id: { Args: { p_email: string }; Returns: string };
    };
    Enums: {
      appointment_status:
        "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show";
      quote_status: "pending" | "accepted" | "paid" | "rejected";
      tooth_condition:
        | "healthy"
        | "caries"
        | "filling"
        | "crown"
        | "root_canal"
        | "fracture"
        | "sealant"
        | "implant"
        | "missing"
        | "extraction_indicated"
        | "other";
      tooth_surface: "M" | "D" | "O" | "V" | "L";
      treatment_status: "planned" | "in_progress" | "done";
      user_role: "patient" | "doctor";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      appointment_status: [
        "scheduled",
        "confirmed",
        "completed",
        "cancelled",
        "no_show",
      ],
      quote_status: ["pending", "accepted", "paid", "rejected"],
      tooth_condition: [
        "healthy",
        "caries",
        "filling",
        "crown",
        "root_canal",
        "fracture",
        "sealant",
        "implant",
        "missing",
        "extraction_indicated",
        "other",
      ],
      tooth_surface: ["M", "D", "O", "V", "L"],
      treatment_status: ["planned", "in_progress", "done"],
      user_role: ["patient", "doctor"],
    },
  },
} as const;
