export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_menu_items: {
        Row: {
          created_at: string | null
          feature_name: string | null
          icon: string
          id: string
          is_enabled: boolean | null
          label: string
          name: string
          order_index: number
          parent_id: string | null
          route: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          feature_name?: string | null
          icon: string
          id?: string
          is_enabled?: boolean | null
          label: string
          name: string
          order_index?: number
          parent_id?: string | null
          route: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          feature_name?: string | null
          icon?: string
          id?: string
          is_enabled?: boolean | null
          label?: string
          name?: string
          order_index?: number
          parent_id?: string | null
          route?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_menu_items_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "admin_menu_items"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_assistant_settings: {
        Row: {
          created_at: string | null
          groq_api_key: string | null
          id: number
          is_enabled: boolean | null
          model: string | null
          openai_api_key: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          groq_api_key?: string | null
          id?: number
          is_enabled?: boolean | null
          model?: string | null
          openai_api_key?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          groq_api_key?: string | null
          id?: number
          is_enabled?: boolean | null
          model?: string | null
          openai_api_key?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      ai_chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          session_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          session_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "ai_chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_chat_sessions: {
        Row: {
          company_id: string | null
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      api_keys: {
        Row: {
          api_key: string
          company_id: string
          created_at: string
          created_by: string
          expires_at: string | null
          id: string
          is_active: boolean
          last_used_at: string | null
          name: string
          permissions: Json
          rate_limit: number | null
          updated_at: string
          usage_count: number | null
        }
        Insert: {
          api_key: string
          company_id: string
          created_at?: string
          created_by: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          last_used_at?: string | null
          name: string
          permissions?: Json
          rate_limit?: number | null
          updated_at?: string
          usage_count?: number | null
        }
        Update: {
          api_key?: string
          company_id?: string
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          last_used_at?: string | null
          name?: string
          permissions?: Json
          rate_limit?: number | null
          updated_at?: string
          usage_count?: number | null
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          attendees: string[] | null
          color: string | null
          company_id: string | null
          created_at: string
          description: string | null
          end_time: string
          event_date: string
          event_type: string
          id: string
          is_all_day: boolean | null
          location: string | null
          reminder_minutes: number | null
          reminder_shown_at: string | null
          start_time: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          attendees?: string[] | null
          color?: string | null
          company_id?: string | null
          created_at?: string
          description?: string | null
          end_time: string
          event_date: string
          event_type?: string
          id?: string
          is_all_day?: boolean | null
          location?: string | null
          reminder_minutes?: number | null
          reminder_shown_at?: string | null
          start_time: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attendees?: string[] | null
          color?: string | null
          company_id?: string | null
          created_at?: string
          description?: string | null
          end_time?: string
          event_date?: string
          event_type?: string
          id?: string
          is_all_day?: boolean | null
          location?: string | null
          reminder_minutes?: number | null
          reminder_shown_at?: string | null
          start_time?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      calls: {
        Row: {
          company_id: string | null
          contact: string
          created_at: string
          direction: string
          duration: number | null
          id: string
          lead_id: string | null
          notes: string | null
          pbx_type: string | null
          phone: string
          recording_url: string | null
          status: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          contact: string
          created_at?: string
          direction?: string
          duration?: number | null
          id?: string
          lead_id?: string | null
          notes?: string | null
          pbx_type?: string | null
          phone: string
          recording_url?: string | null
          status?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          contact?: string
          created_at?: string
          direction?: string
          duration?: number | null
          id?: string
          lead_id?: string | null
          notes?: string | null
          pbx_type?: string | null
          phone?: string
          recording_url?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calls_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calls_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          sender: string
          synced_at: string | null
          user_id: string
          wmaster_message_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          sender: string
          synced_at?: string | null
          user_id: string
          wmaster_message_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          sender?: string
          synced_at?: string | null
          user_id?: string
          wmaster_message_id?: string | null
        }
        Relationships: []
      }
      client_subscriptions: {
        Row: {
          auto_renew: boolean | null
          client_id: string
          created_at: string | null
          end_date: string | null
          id: string
          plan_id: string
          start_date: string
          status: string
          updated_at: string | null
        }
        Insert: {
          auto_renew?: boolean | null
          client_id: string
          created_at?: string | null
          end_date?: string | null
          id?: string
          plan_id: string
          start_date?: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          auto_renew?: boolean | null
          client_id?: string
          created_at?: string | null
          end_date?: string | null
          id?: string
          plan_id?: string
          start_date?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          actual_address: string | null
          bank_details: string | null
          created_at: string
          currency: string | null
          email: string | null
          id: string
          inn: string | null
          is_active: boolean
          legal_address: string | null
          logo_url: string | null
          name: string
          owner_id: string | null
          phone: string | null
          region: string | null
          sales_type: string | null
          settings: Json | null
          subscription_plan_id: string | null
          updated_at: string
        }
        Insert: {
          actual_address?: string | null
          bank_details?: string | null
          created_at?: string
          currency?: string | null
          email?: string | null
          id?: string
          inn?: string | null
          is_active?: boolean
          legal_address?: string | null
          logo_url?: string | null
          name: string
          owner_id?: string | null
          phone?: string | null
          region?: string | null
          sales_type?: string | null
          settings?: Json | null
          subscription_plan_id?: string | null
          updated_at?: string
        }
        Update: {
          actual_address?: string | null
          bank_details?: string | null
          created_at?: string
          currency?: string | null
          email?: string | null
          id?: string
          inn?: string | null
          is_active?: boolean
          legal_address?: string | null
          logo_url?: string | null
          name?: string
          owner_id?: string | null
          phone?: string | null
          region?: string | null
          sales_type?: string | null
          settings?: Json | null
          subscription_plan_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "companies_subscription_plan_id_fkey"
            columns: ["subscription_plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      company_invitations: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          company_id: string
          created_at: string
          created_by: string | null
          email: string
          id: string
          status: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          email: string
          id?: string
          status?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_invitations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      company_subscriptions: {
        Row: {
          auto_renew: boolean | null
          company_id: string
          created_at: string
          id: string
          plan_id: string
          status: string
          subscription_ends_at: string | null
          subscription_starts_at: string
          trial_ends_at: string | null
          updated_at: string
        }
        Insert: {
          auto_renew?: boolean | null
          company_id: string
          created_at?: string
          id?: string
          plan_id: string
          status?: string
          subscription_ends_at?: string | null
          subscription_starts_at?: string
          trial_ends_at?: string | null
          updated_at?: string
        }
        Update: {
          auto_renew?: boolean | null
          company_id?: string
          created_at?: string
          id?: string
          plan_id?: string
          status?: string
          subscription_ends_at?: string | null
          subscription_starts_at?: string
          trial_ends_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_subscriptions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      deliveries: {
        Row: {
          actual_delivery_date: string | null
          actual_delivery_time: string | null
          address: string
          carrier_id: string | null
          company_id: string | null
          cost: number
          created_at: string
          delivery_date: string | null
          delivery_time: string | null
          delivery_type: string
          driver_id: string | null
          ecommerce_order_id: string | null
          id: string
          notes: string | null
          pickup_confirmed: boolean | null
          pickup_confirmed_at: string | null
          recipient_name: string
          recipient_phone: string
          sale_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          actual_delivery_date?: string | null
          actual_delivery_time?: string | null
          address: string
          carrier_id?: string | null
          company_id?: string | null
          cost?: number
          created_at?: string
          delivery_date?: string | null
          delivery_time?: string | null
          delivery_type?: string
          driver_id?: string | null
          ecommerce_order_id?: string | null
          id?: string
          notes?: string | null
          pickup_confirmed?: boolean | null
          pickup_confirmed_at?: string | null
          recipient_name: string
          recipient_phone: string
          sale_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          actual_delivery_date?: string | null
          actual_delivery_time?: string | null
          address?: string
          carrier_id?: string | null
          company_id?: string | null
          cost?: number
          created_at?: string
          delivery_date?: string | null
          delivery_time?: string | null
          delivery_type?: string
          driver_id?: string | null
          ecommerce_order_id?: string | null
          id?: string
          notes?: string | null
          pickup_confirmed?: boolean | null
          pickup_confirmed_at?: string | null
          recipient_name?: string
          recipient_phone?: string
          sale_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_carrier_id_fkey"
            columns: ["carrier_id"]
            isOneToOne: false
            referencedRelation: "delivery_carriers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_ecommerce_order_id_fkey"
            columns: ["ecommerce_order_id"]
            isOneToOne: false
            referencedRelation: "ecommerce_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_carriers: {
        Row: {
          company_id: string | null
          created_at: string
          id: string
          is_active: boolean
          label: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_carriers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_item_pickups: {
        Row: {
          created_at: string
          delivery_id: string
          id: string
          is_picked_up: boolean
          picked_up_at: string | null
          product_name: string
          quantity: number
          sale_item_id: string
          updated_at: string
          warehouse_id: string | null
        }
        Insert: {
          created_at?: string
          delivery_id: string
          id?: string
          is_picked_up?: boolean
          picked_up_at?: string | null
          product_name: string
          quantity?: number
          sale_item_id: string
          updated_at?: string
          warehouse_id?: string | null
        }
        Update: {
          created_at?: string
          delivery_id?: string
          id?: string
          is_picked_up?: boolean
          picked_up_at?: string | null
          product_name?: string
          quantity?: number
          sale_item_id?: string
          updated_at?: string
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_item_pickups_delivery_id_fkey"
            columns: ["delivery_id"]
            isOneToOne: false
            referencedRelation: "deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_item_pickups_sale_item_id_fkey"
            columns: ["sale_item_id"]
            isOneToOne: false
            referencedRelation: "sale_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_item_pickups_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_methods: {
        Row: {
          company_id: string | null
          cost: number
          created_at: string
          id: string
          is_active: boolean
          label: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          cost?: number
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          cost?: number
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_methods_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_stages: {
        Row: {
          color: string | null
          company_id: string | null
          created_at: string
          id: string
          is_system: boolean | null
          label: string
          name: string
          order_index: number
          updated_at: string
          user_id: string | null
        }
        Insert: {
          color?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          is_system?: boolean | null
          label: string
          name: string
          order_index?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          color?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          is_system?: boolean | null
          label?: string
          name?: string
          order_index?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_stages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          company_id: string
          created_at: string | null
          description: string | null
          head_user_id: string | null
          id: string
          is_active: boolean | null
          name: string
          parent_department_id: string | null
          updated_at: string | null
        }
        Insert: {
          company_id: string
          created_at?: string | null
          description?: string | null
          head_user_id?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          parent_department_id?: string | null
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          description?: string | null
          head_user_id?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          parent_department_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "departments_parent_department_id_fkey"
            columns: ["parent_department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      direct_messages: {
        Row: {
          company_id: string
          content: string | null
          conversation_id: string
          created_at: string
          external_message_id: string
          id: string
          is_outgoing: boolean | null
          is_read: boolean | null
          lead_id: string | null
          message_type: string | null
          platform: string
          sender_name: string | null
          sender_phone: string | null
          sent_at: string
        }
        Insert: {
          company_id: string
          content?: string | null
          conversation_id: string
          created_at?: string
          external_message_id: string
          id?: string
          is_outgoing?: boolean | null
          is_read?: boolean | null
          lead_id?: string | null
          message_type?: string | null
          platform: string
          sender_name?: string | null
          sender_phone?: string | null
          sent_at: string
        }
        Update: {
          company_id?: string
          content?: string | null
          conversation_id?: string
          created_at?: string
          external_message_id?: string
          id?: string
          is_outgoing?: boolean | null
          is_read?: boolean | null
          lead_id?: string | null
          message_type?: string | null
          platform?: string
          sender_name?: string | null
          sender_phone?: string | null
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "direct_messages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "direct_messages_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      direct_messaging_settings: {
        Row: {
          company_id: string
          connection_mode: string
          created_at: string
          id: string
          telegram_api_hash: string | null
          telegram_api_id: string | null
          telegram_connection_status: string | null
          telegram_enabled: boolean | null
          telegram_phone_number: string | null
          telegram_qr_code: string | null
          telegram_session_string: string | null
          updated_at: string
          whatsapp_connection_status: string | null
          whatsapp_enabled: boolean | null
          whatsapp_phone_number: string | null
          whatsapp_qr_code: string | null
          whatsapp_session_string: string | null
        }
        Insert: {
          company_id: string
          connection_mode?: string
          created_at?: string
          id?: string
          telegram_api_hash?: string | null
          telegram_api_id?: string | null
          telegram_connection_status?: string | null
          telegram_enabled?: boolean | null
          telegram_phone_number?: string | null
          telegram_qr_code?: string | null
          telegram_session_string?: string | null
          updated_at?: string
          whatsapp_connection_status?: string | null
          whatsapp_enabled?: boolean | null
          whatsapp_phone_number?: string | null
          whatsapp_qr_code?: string | null
          whatsapp_session_string?: string | null
        }
        Update: {
          company_id?: string
          connection_mode?: string
          created_at?: string
          id?: string
          telegram_api_hash?: string | null
          telegram_api_id?: string | null
          telegram_connection_status?: string | null
          telegram_enabled?: boolean | null
          telegram_phone_number?: string | null
          telegram_qr_code?: string | null
          telegram_session_string?: string | null
          updated_at?: string
          whatsapp_connection_status?: string | null
          whatsapp_enabled?: boolean | null
          whatsapp_phone_number?: string | null
          whatsapp_qr_code?: string | null
          whatsapp_session_string?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "direct_messaging_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      ecommerce_customers: {
        Row: {
          address: string | null
          city: string | null
          company_id: string
          country: string | null
          created_at: string
          email: string
          first_name: string | null
          id: string
          is_active: boolean
          last_name: string | null
          password_hash: string
          phone: string | null
          postal_code: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          city?: string | null
          company_id: string
          country?: string | null
          created_at?: string
          email: string
          first_name?: string | null
          id?: string
          is_active?: boolean
          last_name?: string | null
          password_hash: string
          phone?: string | null
          postal_code?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          company_id?: string
          country?: string | null
          created_at?: string
          email?: string
          first_name?: string | null
          id?: string
          is_active?: boolean
          last_name?: string | null
          password_hash?: string
          phone?: string | null
          postal_code?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ecommerce_customers_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      ecommerce_orders: {
        Row: {
          company_id: string
          created_at: string
          customer_address: string | null
          customer_city: string | null
          customer_country: string | null
          customer_email: string
          customer_name: string
          customer_phone: string
          customer_postal_code: string | null
          id: string
          items: Json
          order_notes: string | null
          order_number: string
          payment_method: string
          shipping_cost: number
          stage: string
          status: string
          subtotal: number
          total: number
          updated_at: string
          user_id: string | null
          warehouse_id: string | null
        }
        Insert: {
          company_id: string
          created_at?: string
          customer_address?: string | null
          customer_city?: string | null
          customer_country?: string | null
          customer_email: string
          customer_name: string
          customer_phone: string
          customer_postal_code?: string | null
          id?: string
          items?: Json
          order_notes?: string | null
          order_number: string
          payment_method: string
          shipping_cost?: number
          stage?: string
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
          user_id?: string | null
          warehouse_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string
          customer_address?: string | null
          customer_city?: string | null
          customer_country?: string | null
          customer_email?: string
          customer_name?: string
          customer_phone?: string
          customer_postal_code?: string | null
          id?: string
          items?: Json
          order_notes?: string | null
          order_number?: string
          payment_method?: string
          shipping_cost?: number
          stage?: string
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
          user_id?: string | null
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ecommerce_orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ecommerce_orders_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      ecommerce_settings: {
        Row: {
          company_id: string
          created_at: string
          id: string
          is_enabled: boolean
          logo_url: string | null
          primary_color: string
          secondary_color: string
          store_name: string
          store_url: string | null
          updated_at: string
        }
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          is_enabled?: boolean
          logo_url?: string | null
          primary_color?: string
          secondary_color?: string
          store_name?: string
          store_url?: string | null
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          is_enabled?: boolean
          logo_url?: string | null
          primary_color?: string
          secondary_color?: string
          store_name?: string
          store_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ecommerce_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      group_chat_members: {
        Row: {
          group_chat_id: string
          id: string
          is_muted: boolean | null
          joined_at: string | null
          last_read_at: string | null
          role: string | null
          user_id: string
        }
        Insert: {
          group_chat_id: string
          id?: string
          is_muted?: boolean | null
          joined_at?: string | null
          last_read_at?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          group_chat_id?: string
          id?: string
          is_muted?: boolean | null
          joined_at?: string | null
          last_read_at?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_chat_members_group_chat_id_fkey"
            columns: ["group_chat_id"]
            isOneToOne: false
            referencedRelation: "group_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      group_chat_messages: {
        Row: {
          content: string
          created_at: string | null
          edited_at: string | null
          group_chat_id: string
          id: string
          is_edited: boolean | null
          message_type: string | null
          metadata: Json | null
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          edited_at?: string | null
          group_chat_id: string
          id?: string
          is_edited?: boolean | null
          message_type?: string | null
          metadata?: Json | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          edited_at?: string | null
          group_chat_id?: string
          id?: string
          is_edited?: boolean | null
          message_type?: string | null
          metadata?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_chat_messages_group_chat_id_fkey"
            columns: ["group_chat_id"]
            isOneToOne: false
            referencedRelation: "group_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      group_chats: {
        Row: {
          avatar_url: string | null
          channel_type: string
          company_id: string
          created_at: string | null
          created_by: string
          department_id: string | null
          description: string | null
          id: string
          is_archived: boolean | null
          is_private: boolean | null
          name: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          channel_type?: string
          company_id: string
          created_at?: string | null
          created_by: string
          department_id?: string | null
          description?: string | null
          id?: string
          is_archived?: boolean | null
          is_private?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          channel_type?: string
          company_id?: string
          created_at?: string | null
          created_by?: string
          department_id?: string | null
          description?: string | null
          id?: string
          is_archived?: boolean | null
          is_private?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      import_field_mappings: {
        Row: {
          company_id: string | null
          created_at: string
          description: string | null
          format_type: string
          id: string
          mappings: Json
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          description?: string | null
          format_type: string
          id?: string
          mappings?: Json
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          description?: string | null
          format_type?: string
          id?: string
          mappings?: Json
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "import_field_mappings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      invitation_links: {
        Row: {
          company_id: string
          created_at: string | null
          created_by: string
          current_uses: number | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          max_uses: number | null
          role: string | null
          token: string
          updated_at: string | null
        }
        Insert: {
          company_id: string
          created_at?: string | null
          created_by: string
          current_uses?: number | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          role?: string | null
          token: string
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          created_by?: string
          current_uses?: number | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          role?: string | null
          token?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invitation_links_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_base: {
        Row: {
          attachments: Json | null
          category: string
          content: string
          created_at: string
          created_by: string | null
          id: string
          is_published: boolean | null
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          attachments?: Json | null
          category?: string
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_published?: boolean | null
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          attachments?: Json | null
          category?: string
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_published?: boolean | null
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      landing_settings: {
        Row: {
          company_id: string | null
          company_name: string
          contact_address: string | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          description: string | null
          features: Json | null
          features_title: string | null
          footer_address: string | null
          footer_email: string | null
          footer_phone: string | null
          footer_social_links: Json | null
          header_email: string | null
          header_phone: string | null
          header_social_links: Json | null
          hero_button_text: string | null
          hero_image_url: string | null
          hero_subtitle: string | null
          hero_title: string | null
          id: string
          primary_color: string | null
          show_contacts: boolean | null
          show_cta: boolean | null
          site_type: string
          social_links: Json | null
          tagline: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          company_name?: string
          contact_address?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          description?: string | null
          features?: Json | null
          features_title?: string | null
          footer_address?: string | null
          footer_email?: string | null
          footer_phone?: string | null
          footer_social_links?: Json | null
          header_email?: string | null
          header_phone?: string | null
          header_social_links?: Json | null
          hero_button_text?: string | null
          hero_image_url?: string | null
          hero_subtitle?: string | null
          hero_title?: string | null
          id?: string
          primary_color?: string | null
          show_contacts?: boolean | null
          show_cta?: boolean | null
          site_type?: string
          social_links?: Json | null
          tagline?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          company_name?: string
          contact_address?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          description?: string | null
          features?: Json | null
          features_title?: string | null
          footer_address?: string | null
          footer_email?: string | null
          footer_phone?: string | null
          footer_social_links?: Json | null
          header_email?: string | null
          header_phone?: string | null
          header_social_links?: Json | null
          hero_button_text?: string | null
          hero_image_url?: string | null
          hero_subtitle?: string | null
          hero_title?: string | null
          id?: string
          primary_color?: string | null
          show_contacts?: boolean | null
          show_cta?: boolean | null
          site_type?: string
          social_links?: Json | null
          tagline?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "landing_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_sources: {
        Row: {
          company_id: string | null
          created_at: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_sources_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_stage_automations: {
        Row: {
          auto_create_task: boolean | null
          auto_notify: boolean | null
          company_id: string | null
          created_at: string | null
          created_by: string | null
          id: string
          notify_admin: boolean | null
          notify_assignee: boolean | null
          notify_message: string | null
          stage_id: string | null
          stage_name: string
          task_deadline_days: number | null
          task_description: string | null
          task_priority: string | null
          task_title: string | null
          updated_at: string | null
        }
        Insert: {
          auto_create_task?: boolean | null
          auto_notify?: boolean | null
          company_id?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          notify_admin?: boolean | null
          notify_assignee?: boolean | null
          notify_message?: string | null
          stage_id?: string | null
          stage_name: string
          task_deadline_days?: number | null
          task_description?: string | null
          task_priority?: string | null
          task_title?: string | null
          updated_at?: string | null
        }
        Update: {
          auto_create_task?: boolean | null
          auto_notify?: boolean | null
          company_id?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          notify_admin?: boolean | null
          notify_assignee?: boolean | null
          notify_message?: string | null
          stage_id?: string | null
          stage_name?: string
          task_deadline_days?: number | null
          task_description?: string | null
          task_priority?: string | null
          task_title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_stage_automations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_stage_automations_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "lead_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_stages: {
        Row: {
          color: string | null
          company_id: string | null
          created_at: string
          id: string
          is_system: boolean | null
          label: string
          name: string
          order_index: number
          updated_at: string
          user_id: string | null
        }
        Insert: {
          color?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          is_system?: boolean | null
          label: string
          name: string
          order_index?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          color?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          is_system?: boolean | null
          label?: string
          name?: string
          order_index?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_stages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          address: string | null
          assigned_to: string | null
          city: string | null
          company: string
          company_id: string | null
          contact: string
          country: string | null
          created_at: string
          description: string | null
          email: string | null
          facebook: string | null
          id: string
          instagram: string | null
          phone: string | null
          position: string | null
          priority: string | null
          source: string | null
          status: string
          telegram: string | null
          updated_at: string
          user_id: string
          value: number | null
          website: string | null
          whatsapp: string | null
          woocommerce_id: string | null
        }
        Insert: {
          address?: string | null
          assigned_to?: string | null
          city?: string | null
          company: string
          company_id?: string | null
          contact: string
          country?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          facebook?: string | null
          id?: string
          instagram?: string | null
          phone?: string | null
          position?: string | null
          priority?: string | null
          source?: string | null
          status?: string
          telegram?: string | null
          updated_at?: string
          user_id: string
          value?: number | null
          website?: string | null
          whatsapp?: string | null
          woocommerce_id?: string | null
        }
        Update: {
          address?: string | null
          assigned_to?: string | null
          city?: string | null
          company?: string
          company_id?: string | null
          contact?: string
          country?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          facebook?: string | null
          id?: string
          instagram?: string | null
          phone?: string | null
          position?: string | null
          priority?: string | null
          source?: string | null
          status?: string
          telegram?: string | null
          updated_at?: string
          user_id?: string
          value?: number | null
          website?: string | null
          whatsapp?: string | null
          woocommerce_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      map_modules: {
        Row: {
          api_key: string | null
          company_id: string
          created_at: string
          id: string
          is_enabled: boolean
          module_type: string
          settings: Json | null
          updated_at: string
        }
        Insert: {
          api_key?: string | null
          company_id: string
          created_at?: string
          id?: string
          is_enabled?: boolean
          module_type: string
          settings?: Json | null
          updated_at?: string
        }
        Update: {
          api_key?: string | null
          company_id?: string
          created_at?: string
          id?: string
          is_enabled?: boolean
          module_type?: string
          settings?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "map_modules_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          company_id: string | null
          content: string
          created_at: string
          id: string
          recipient_id: string | null
          recipient_type: string | null
          sender_id: string
          sender_name: string
          status: string
          type: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          content: string
          created_at?: string
          id?: string
          recipient_id?: string | null
          recipient_type?: string | null
          sender_id: string
          sender_name: string
          status?: string
          type?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          content?: string
          created_at?: string
          id?: string
          recipient_id?: string | null
          recipient_type?: string | null
          sender_id?: string
          sender_name?: string
          status?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      news: {
        Row: {
          author_id: string | null
          category: string | null
          content: string
          cover_image: string | null
          created_at: string
          excerpt: string | null
          id: string
          published_at: string | null
          slug: string
          status: string
          tags: string[] | null
          title: string
          updated_at: string
          video_url: string | null
          views: number | null
        }
        Insert: {
          author_id?: string | null
          category?: string | null
          content: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published_at?: string | null
          slug: string
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
          video_url?: string | null
          views?: number | null
        }
        Update: {
          author_id?: string | null
          category?: string | null
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published_at?: string | null
          slug?: string
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          video_url?: string | null
          views?: number | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          company_id: string | null
          created_at: string
          id: string
          message: string
          record_id: string | null
          status: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          id?: string
          message: string
          record_id?: string | null
          status?: string
          title: string
          type?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          id?: string
          message?: string
          record_id?: string | null
          status?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          company_id: string
          created_at: string | null
          customer_address: string | null
          customer_email: string
          customer_name: string
          customer_phone: string
          id: string
          items: Json
          lead_id: string | null
          order_number: string
          payment_method: string | null
          status: string | null
          total: number
          updated_at: string | null
          user_id: string
          wmaster_lead_id: string | null
        }
        Insert: {
          company_id?: string
          created_at?: string | null
          customer_address?: string | null
          customer_email: string
          customer_name: string
          customer_phone: string
          id?: string
          items: Json
          lead_id?: string | null
          order_number: string
          payment_method?: string | null
          status?: string | null
          total: number
          updated_at?: string | null
          user_id: string
          wmaster_lead_id?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          customer_address?: string | null
          customer_email?: string
          customer_name?: string
          customer_phone?: string
          id?: string
          items?: Json
          lead_id?: string | null
          order_number?: string
          payment_method?: string | null
          status?: string | null
          total?: number
          updated_at?: string | null
          user_id?: string
          wmaster_lead_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      ozon_settings: {
        Row: {
          api_key: string | null
          auto_update_stock: boolean | null
          client_id: string | null
          company_id: string | null
          created_at: string | null
          id: string
          is_enabled: boolean | null
          last_sync_at: string | null
          sync_orders: boolean | null
          sync_products: boolean | null
          updated_at: string | null
          user_id: string
          warehouse_id: string | null
        }
        Insert: {
          api_key?: string | null
          auto_update_stock?: boolean | null
          client_id?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          last_sync_at?: string | null
          sync_orders?: boolean | null
          sync_products?: boolean | null
          updated_at?: string | null
          user_id: string
          warehouse_id?: string | null
        }
        Update: {
          api_key?: string | null
          auto_update_stock?: boolean | null
          client_id?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          last_sync_at?: string | null
          sync_orders?: boolean | null
          sync_products?: boolean | null
          updated_at?: string | null
          user_id?: string
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ozon_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      pactim_channels: {
        Row: {
          channel_type: string
          company_id: string
          created_at: string
          external_id: string
          id: string
          is_active: boolean | null
          metadata: Json | null
          name: string
          updated_at: string
        }
        Insert: {
          channel_type: string
          company_id: string
          created_at?: string
          external_id: string
          id?: string
          is_active?: boolean | null
          metadata?: Json | null
          name: string
          updated_at?: string
        }
        Update: {
          channel_type?: string
          company_id?: string
          created_at?: string
          external_id?: string
          id?: string
          is_active?: boolean | null
          metadata?: Json | null
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pactim_channels_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      pactim_messages: {
        Row: {
          channel_id: string
          company_id: string
          content: string
          conversation_id: string
          created_at: string
          external_id: string
          id: string
          is_incoming: boolean | null
          is_read: boolean | null
          lead_id: string | null
          message_type: string | null
          metadata: Json | null
          sender_email: string | null
          sender_name: string
          sender_phone: string | null
          sender_username: string | null
          sent_at: string
        }
        Insert: {
          channel_id: string
          company_id: string
          content: string
          conversation_id: string
          created_at?: string
          external_id: string
          id?: string
          is_incoming?: boolean | null
          is_read?: boolean | null
          lead_id?: string | null
          message_type?: string | null
          metadata?: Json | null
          sender_email?: string | null
          sender_name: string
          sender_phone?: string | null
          sender_username?: string | null
          sent_at: string
        }
        Update: {
          channel_id?: string
          company_id?: string
          content?: string
          conversation_id?: string
          created_at?: string
          external_id?: string
          id?: string
          is_incoming?: boolean | null
          is_read?: boolean | null
          lead_id?: string | null
          message_type?: string | null
          metadata?: Json | null
          sender_email?: string | null
          sender_name?: string
          sender_phone?: string | null
          sender_username?: string | null
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pactim_messages_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "pactim_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pactim_messages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pactim_messages_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      pactim_settings: {
        Row: {
          api_token: string
          company_id: string
          created_at: string
          id: string
          is_enabled: boolean | null
          last_sync_at: string | null
          last_webhook_at: string | null
          pactim_company_id: string | null
          sync_strategy: string | null
          updated_at: string
          webhook_secret: string | null
          webhook_url: string | null
        }
        Insert: {
          api_token: string
          company_id: string
          created_at?: string
          id?: string
          is_enabled?: boolean | null
          last_sync_at?: string | null
          last_webhook_at?: string | null
          pactim_company_id?: string | null
          sync_strategy?: string | null
          updated_at?: string
          webhook_secret?: string | null
          webhook_url?: string | null
        }
        Update: {
          api_token?: string
          company_id?: string
          created_at?: string
          id?: string
          is_enabled?: boolean | null
          last_sync_at?: string | null
          last_webhook_at?: string | null
          pactim_company_id?: string | null
          sync_strategy?: string | null
          updated_at?: string
          webhook_secret?: string | null
          webhook_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pactim_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      pactim_sync_progress: {
        Row: {
          company_id: string
          conversation_id: string
          created_at: string
          has_unread: boolean | null
          id: string
          last_message_id: string | null
          last_synced_at: string
          message_count: number | null
          updated_at: string
        }
        Insert: {
          company_id: string
          conversation_id: string
          created_at?: string
          has_unread?: boolean | null
          id?: string
          last_message_id?: string | null
          last_synced_at?: string
          message_count?: number | null
          updated_at?: string
        }
        Update: {
          company_id?: string
          conversation_id?: string
          created_at?: string
          has_unread?: boolean | null
          id?: string
          last_message_id?: string | null
          last_synced_at?: string
          message_count?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pactim_sync_progress_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          company_id: string | null
          created_at: string
          id: string
          is_active: boolean
          is_system: boolean | null
          is_visible: boolean | null
          label: string
          name: string
          order_index: number
          updated_at: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          is_system?: boolean | null
          is_visible?: boolean | null
          label: string
          name: string
          order_index?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          is_system?: boolean | null
          is_visible?: boolean | null
          label?: string
          name?: string
          order_index?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_methods_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_transactions: {
        Row: {
          amount: number
          company_id: string
          created_at: string
          external_id: string | null
          id: string
          metadata: Json | null
          payment_method: string | null
          status: string
          updated_at: string
        }
        Insert: {
          amount?: number
          company_id: string
          created_at?: string
          external_id?: string | null
          id?: string
          metadata?: Json | null
          payment_method?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          company_id?: string
          created_at?: string
          external_id?: string | null
          id?: string
          metadata?: Json | null
          payment_method?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      permission_groups: {
        Row: {
          company_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "permission_groups_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          action: string | null
          created_at: string
          description: string | null
          group_id: string | null
          id: string
          name: string
          page_route: string
        }
        Insert: {
          action?: string | null
          created_at?: string
          description?: string | null
          group_id?: string | null
          id?: string
          name: string
          page_route: string
        }
        Update: {
          action?: string | null
          created_at?: string
          description?: string | null
          group_id?: string | null
          id?: string
          name?: string
          page_route?: string
        }
        Relationships: [
          {
            foreignKeyName: "permissions_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "permission_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      pin_auth_sessions: {
        Row: {
          company_id: string
          created_at: string
          expires_at: string
          id: string
          last_used_at: string | null
          session_token: string
          user_id: string
        }
        Insert: {
          company_id: string
          created_at?: string
          expires_at: string
          id?: string
          last_used_at?: string | null
          session_token: string
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          last_used_at?: string | null
          session_token?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pin_auth_sessions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      presentation_feature_benefits: {
        Row: {
          benefit: string
          created_at: string
          feature_id: string
          id: string
          language: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          benefit: string
          created_at?: string
          feature_id: string
          id?: string
          language: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          benefit?: string
          created_at?: string
          feature_id?: string
          id?: string
          language?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "presentation_feature_benefits_feature_id_fkey"
            columns: ["feature_id"]
            isOneToOne: false
            referencedRelation: "presentation_features"
            referencedColumns: ["feature_id"]
          },
        ]
      }
      presentation_feature_texts: {
        Row: {
          created_at: string
          description: string
          feature_id: string
          id: string
          language: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description: string
          feature_id: string
          id?: string
          language: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          feature_id?: string
          id?: string
          language?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "presentation_feature_texts_feature_id_fkey"
            columns: ["feature_id"]
            isOneToOne: false
            referencedRelation: "presentation_features"
            referencedColumns: ["feature_id"]
          },
        ]
      }
      presentation_features: {
        Row: {
          created_at: string
          feature_id: string
          id: string
          image_url: string | null
          is_active: boolean
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          feature_id: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          feature_id?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      presentation_texts: {
        Row: {
          created_at: string
          id: string
          key: string
          language: string
          section: string
          updated_at: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          key: string
          language: string
          section: string
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          language?: string
          section?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      product_attribute_values: {
        Row: {
          attribute_id: string
          created_at: string
          id: string
          product_id: string
          value: string
        }
        Insert: {
          attribute_id: string
          created_at?: string
          id?: string
          product_id: string
          value: string
        }
        Update: {
          attribute_id?: string
          created_at?: string
          id?: string
          product_id?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_attribute_values_attribute_id_fkey"
            columns: ["attribute_id"]
            isOneToOne: false
            referencedRelation: "product_attributes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_attribute_values_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_attributes: {
        Row: {
          company_id: string | null
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_attributes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      product_groups: {
        Row: {
          company_id: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          name: string
          parent_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          parent_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          parent_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_groups_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_groups_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "product_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          barcode: string | null
          company_id: string | null
          cost_price: number | null
          created_at: string
          description: string | null
          group_id: string | null
          id: string
          image_url: string | null
          name: string
          price: number
          retail_price: number | null
          status: string
          stock: number
          supplier_id: string | null
          unit_id: string | null
          updated_at: string
          user_id: string
          warehouse_id: string | null
          wholesale_price: number | null
          woocommerce_id: string | null
        }
        Insert: {
          barcode?: string | null
          company_id?: string | null
          cost_price?: number | null
          created_at?: string
          description?: string | null
          group_id?: string | null
          id?: string
          image_url?: string | null
          name: string
          price?: number
          retail_price?: number | null
          status?: string
          stock?: number
          supplier_id?: string | null
          unit_id?: string | null
          updated_at?: string
          user_id: string
          warehouse_id?: string | null
          wholesale_price?: number | null
          woocommerce_id?: string | null
        }
        Update: {
          barcode?: string | null
          company_id?: string | null
          cost_price?: number | null
          created_at?: string
          description?: string | null
          group_id?: string | null
          id?: string
          image_url?: string | null
          name?: string
          price?: number
          retail_price?: number | null
          status?: string
          stock?: number
          supplier_id?: string | null
          unit_id?: string | null
          updated_at?: string
          user_id?: string
          warehouse_id?: string | null
          wholesale_price?: number | null
          woocommerce_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          company_id: string | null
          created_at: string
          created_by: string | null
          email: string | null
          employee_phone: string | null
          enable_sound_notifications: boolean | null
          first_name: string | null
          full_name: string | null
          id: string
          is_active: boolean
          last_login: string | null
          last_name: string | null
          lead_id: string | null
          message_sound_type: string | null
          notification_sound_type: string | null
          phone: string | null
          position: string | null
          role: Database["public"]["Enums"]["user_role_enum"]
          sipuni_extension: string | null
          telegram_id: string | null
          tour_completed: boolean | null
          updated_at: string
          user_code: string | null
          user_id: string
          user_pin: string | null
        }
        Insert: {
          avatar_url?: string | null
          company_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          employee_phone?: string | null
          enable_sound_notifications?: boolean | null
          first_name?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean
          last_login?: string | null
          last_name?: string | null
          lead_id?: string | null
          message_sound_type?: string | null
          notification_sound_type?: string | null
          phone?: string | null
          position?: string | null
          role?: Database["public"]["Enums"]["user_role_enum"]
          sipuni_extension?: string | null
          telegram_id?: string | null
          tour_completed?: boolean | null
          updated_at?: string
          user_code?: string | null
          user_id: string
          user_pin?: string | null
        }
        Update: {
          avatar_url?: string | null
          company_id?: string | null
          created_at?: string
          created_by?: string | null
          email?: string | null
          employee_phone?: string | null
          enable_sound_notifications?: boolean | null
          first_name?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean
          last_login?: string | null
          last_name?: string | null
          lead_id?: string | null
          message_sound_type?: string | null
          notification_sound_type?: string | null
          phone?: string | null
          position?: string | null
          role?: Database["public"]["Enums"]["user_role_enum"]
          sipuni_extension?: string | null
          telegram_id?: string | null
          tour_completed?: boolean | null
          updated_at?: string
          user_code?: string | null
          user_id?: string
          user_pin?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      public_reports: {
        Row: {
          access_count: number | null
          created_at: string | null
          created_by: string | null
          expires_at: string
          id: string
          is_active: boolean | null
          max_access_count: number | null
          report_id: string | null
          sanitized_data: Json
          share_token: string
        }
        Insert: {
          access_count?: number | null
          created_at?: string | null
          created_by?: string | null
          expires_at: string
          id?: string
          is_active?: boolean | null
          max_access_count?: number | null
          report_id?: string | null
          sanitized_data?: Json
          share_token?: string
        }
        Update: {
          access_count?: number | null
          created_at?: string | null
          created_by?: string | null
          expires_at?: string
          id?: string
          is_active?: boolean | null
          max_access_count?: number | null
          report_id?: string | null
          sanitized_data?: Json
          share_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "public_reports_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          created_at: string | null
          endpoint: string
          id: string
          identifier: string
          request_count: number | null
          updated_at: string | null
          window_start: string | null
        }
        Insert: {
          created_at?: string | null
          endpoint: string
          id?: string
          identifier: string
          request_count?: number | null
          updated_at?: string | null
          window_start?: string | null
        }
        Update: {
          created_at?: string | null
          endpoint?: string
          id?: string
          identifier?: string
          request_count?: number | null
          updated_at?: string | null
          window_start?: string | null
        }
        Relationships: []
      }
      regional_databases: {
        Row: {
          created_at: string | null
          current_companies: number | null
          description: string | null
          id: string
          is_active: boolean | null
          max_companies: number | null
          name: string
          region: string
          supabase_anon_key: string
          supabase_url: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          current_companies?: number | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          max_companies?: number | null
          name: string
          region: string
          supabase_anon_key: string
          supabase_url: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          current_companies?: number | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          max_companies?: number | null
          name?: string
          region?: string
          supabase_anon_key?: string
          supabase_url?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      reports: {
        Row: {
          category: string
          company_id: string | null
          created_at: string
          data: Json | null
          description: string | null
          downloads: number | null
          file_size: string | null
          filters: Json | null
          format: string
          id: string
          report_type: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string
          company_id?: string | null
          created_at?: string
          data?: Json | null
          description?: string | null
          downloads?: number | null
          file_size?: string | null
          filters?: Json | null
          format?: string
          id?: string
          report_type?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          company_id?: string | null
          created_at?: string
          data?: Json | null
          description?: string | null
          downloads?: number | null
          file_size?: string | null
          filters?: Json | null
          format?: string
          id?: string
          report_type?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          created_at: string
          id: string
          permission_id: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Insert: {
          created_at?: string
          id?: string
          permission_id: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          created_at?: string
          id?: string
          permission_id?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_items: {
        Row: {
          created_at: string
          id: string
          product_id: string
          quantity: number
          sale_id: string
          total_price: number
          unit_price: number
          warehouse_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          quantity?: number
          sale_id: string
          total_price?: number
          unit_price?: number
          warehouse_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          quantity?: number
          sale_id?: string
          total_price?: number
          unit_price?: number
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_stages: {
        Row: {
          color: string | null
          company_id: string | null
          created_at: string
          id: string
          is_system: boolean | null
          label: string
          name: string
          order_index: number
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          is_system?: boolean | null
          label: string
          name: string
          order_index?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          is_system?: boolean | null
          label?: string
          name?: string
          order_index?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_stages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          amount: number
          close_date: string | null
          company_id: string | null
          created_at: string
          discount: number | null
          id: string
          lead_id: string | null
          notes: string | null
          payment_method: string | null
          probability: number | null
          product_id: string | null
          sale_type: string | null
          stage: string
          updated_at: string
          user_id: string
          woocommerce_id: string | null
        }
        Insert: {
          amount?: number
          close_date?: string | null
          company_id?: string | null
          created_at?: string
          discount?: number | null
          id?: string
          lead_id?: string | null
          notes?: string | null
          payment_method?: string | null
          probability?: number | null
          product_id?: string | null
          sale_type?: string | null
          stage?: string
          updated_at?: string
          user_id: string
          woocommerce_id?: string | null
        }
        Update: {
          amount?: number
          close_date?: string | null
          company_id?: string | null
          created_at?: string
          discount?: number | null
          id?: string
          lead_id?: string | null
          notes?: string | null
          payment_method?: string | null
          probability?: number | null
          product_id?: string | null
          sale_type?: string | null
          stage?: string
          updated_at?: string
          user_id?: string
          woocommerce_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      security_audit_log: {
        Row: {
          action: string
          created_at: string | null
          details: Json | null
          id: string
          ip_address: string | null
          resource_id: string | null
          resource_type: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: string | null
          resource_id?: string | null
          resource_type: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: string | null
          resource_id?: string | null
          resource_type?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      stock_movements: {
        Row: {
          company_id: string | null
          created_at: string
          created_by: string
          id: string
          movement_type: string
          notes: string | null
          product_id: string
          quantity: number
          reference_id: string | null
          warehouse_from_id: string | null
          warehouse_to_id: string | null
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          created_by: string
          id?: string
          movement_type: string
          notes?: string | null
          product_id: string
          quantity: number
          reference_id?: string | null
          warehouse_from_id?: string | null
          warehouse_to_id?: string | null
        }
        Update: {
          company_id?: string | null
          created_at?: string
          created_by?: string
          id?: string
          movement_type?: string
          notes?: string | null
          product_id?: string
          quantity?: number
          reference_id?: string | null
          warehouse_from_id?: string | null
          warehouse_to_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_stock_movements_warehouse_from"
            columns: ["warehouse_from_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_stock_movements_warehouse_to"
            columns: ["warehouse_to_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_history: {
        Row: {
          action: string
          changed_by: string | null
          company_id: string
          created_at: string | null
          details: Json | null
          id: string
          new_end_date: string | null
          new_plan_id: string | null
          new_status: string | null
          old_end_date: string | null
          old_plan_id: string | null
          old_status: string | null
          subscription_id: string
        }
        Insert: {
          action: string
          changed_by?: string | null
          company_id: string
          created_at?: string | null
          details?: Json | null
          id?: string
          new_end_date?: string | null
          new_plan_id?: string | null
          new_status?: string | null
          old_end_date?: string | null
          old_plan_id?: string | null
          old_status?: string | null
          subscription_id: string
        }
        Update: {
          action?: string
          changed_by?: string | null
          company_id?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          new_end_date?: string | null
          new_plan_id?: string | null
          new_status?: string | null
          old_end_date?: string | null
          old_plan_id?: string | null
          old_status?: string | null
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_history_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_history_new_plan_id_fkey"
            columns: ["new_plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_history_old_plan_id_fkey"
            columns: ["old_plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_history_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "company_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_orders: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          company_id: string | null
          created_at: string
          id: string
          notes: string | null
          plan_id: string
          requested_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          plan_id: string
          requested_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          plan_id?: string
          requested_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_orders_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_orders_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plan_features: {
        Row: {
          created_at: string | null
          feature_id: string
          id: string
          is_included: boolean | null
          plan_id: string
        }
        Insert: {
          created_at?: string | null
          feature_id: string
          id?: string
          is_included?: boolean | null
          plan_id: string
        }
        Update: {
          created_at?: string | null
          feature_id?: string
          id?: string
          is_included?: boolean | null
          plan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_plan_features_feature_id_fkey"
            columns: ["feature_id"]
            isOneToOne: false
            referencedRelation: "system_features"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_plan_features_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plan_prices: {
        Row: {
          created_at: string
          discount: number | null
          id: string
          period: string
          plan_id: string
          price: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          discount?: number | null
          id?: string
          period: string
          plan_id: string
          price?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          discount?: number | null
          id?: string
          period?: string
          plan_id?: string
          price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_plan_prices_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          billing_period: string
          created_at: string | null
          description: string | null
          duration_months: number | null
          features: Json | null
          id: string
          is_active: boolean | null
          max_leads: number | null
          max_users: number | null
          name: string
          price: number
          updated_at: string | null
        }
        Insert: {
          billing_period?: string
          created_at?: string | null
          description?: string | null
          duration_months?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          max_leads?: number | null
          max_users?: number | null
          name: string
          price?: number
          updated_at?: string | null
        }
        Update: {
          billing_period?: string
          created_at?: string | null
          description?: string | null
          duration_months?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          max_leads?: number | null
          max_users?: number | null
          name?: string
          price?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      subscription_settings: {
        Row: {
          annual_discount_percent: number
          created_at: string
          id: string
          updated_at: string
        }
        Insert: {
          annual_discount_percent?: number
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          annual_discount_percent?: number
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      super_admin_recovery: {
        Row: {
          created_at: string | null
          id: string
          recovery_hash: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          recovery_hash: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          recovery_hash?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          address: string | null
          company_id: string
          contact_person: string | null
          created_at: string
          email: string | null
          id: string
          inn: string | null
          is_active: boolean | null
          name: string
          notes: string | null
          phone: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          company_id: string
          contact_person?: string | null
          created_at?: string
          email?: string | null
          id?: string
          inn?: string | null
          is_active?: boolean | null
          name: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          company_id?: string
          contact_person?: string | null
          created_at?: string
          email?: string | null
          id?: string
          inn?: string | null
          is_active?: boolean | null
          name?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      support_ticket_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          is_from_support: boolean
          ticket_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_from_support?: boolean
          ticket_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_from_support?: boolean
          ticket_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string
          company_id: string | null
          created_at: string | null
          id: string
          last_activity_at: string | null
          message: string | null
          status: string
          subject: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          assigned_to?: string | null
          category?: string
          company_id?: string | null
          created_at?: string | null
          id?: string
          last_activity_at?: string | null
          message?: string | null
          status?: string
          subject: string
          updated_at?: string | null
          user_id?: string
        }
        Update: {
          assigned_to?: string | null
          category?: string
          company_id?: string | null
          created_at?: string | null
          id?: string
          last_activity_at?: string | null
          message?: string | null
          status?: string
          subject?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      system_access_logs: {
        Row: {
          access_count: number
          blocked_at: string | null
          blocked_by: string | null
          blocked_reason: string | null
          country: string | null
          created_at: string
          domain: string
          first_seen_at: string
          id: string
          ip_address: string
          is_blocked: boolean
          last_seen_at: string
          updated_at: string
          user_agent: string | null
        }
        Insert: {
          access_count?: number
          blocked_at?: string | null
          blocked_by?: string | null
          blocked_reason?: string | null
          country?: string | null
          created_at?: string
          domain: string
          first_seen_at?: string
          id?: string
          ip_address: string
          is_blocked?: boolean
          last_seen_at?: string
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          access_count?: number
          blocked_at?: string | null
          blocked_by?: string | null
          blocked_reason?: string | null
          country?: string | null
          created_at?: string
          domain?: string
          first_seen_at?: string
          id?: string
          ip_address?: string
          is_blocked?: boolean
          last_seen_at?: string
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      system_features: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          id: string
          is_enabled: boolean | null
          label: string
          name: string
          updated_at: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_enabled?: boolean | null
          label: string
          name: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_enabled?: boolean | null
          label?: string
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      system_lock_status: {
        Row: {
          created_at: string
          failed_attempts: number
          id: string
          is_locked: boolean
          locked_at: string | null
          locked_by: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          failed_attempts?: number
          id?: string
          is_locked?: boolean
          locked_at?: string | null
          locked_by?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          failed_attempts?: number
          id?: string
          is_locked?: boolean
          locked_at?: string | null
          locked_by?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      task_stages: {
        Row: {
          color: string
          company_id: string | null
          created_at: string
          id: string
          is_system: boolean | null
          label: string
          name: string
          order_index: number
          updated_at: string
          user_id: string | null
        }
        Insert: {
          color?: string
          company_id?: string | null
          created_at?: string
          id?: string
          is_system?: boolean | null
          label: string
          name: string
          order_index?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          color?: string
          company_id?: string | null
          created_at?: string
          id?: string
          is_system?: boolean | null
          label?: string
          name?: string
          order_index?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_stages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          assignees: string[] | null
          company_id: string | null
          created_at: string
          description: string | null
          due_date: string | null
          end_date: string | null
          end_time: string | null
          id: string
          is_overdue: boolean | null
          lead_id: string | null
          priority: string | null
          reminder_minutes: number | null
          reminder_shown_at: string | null
          start_date: string | null
          start_time: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          assignees?: string[] | null
          company_id?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          end_date?: string | null
          end_time?: string | null
          id?: string
          is_overdue?: boolean | null
          lead_id?: string | null
          priority?: string | null
          reminder_minutes?: number | null
          reminder_shown_at?: string | null
          start_date?: string | null
          start_time?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assignees?: string[] | null
          company_id?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          end_date?: string | null
          end_time?: string | null
          id?: string
          is_overdue?: boolean | null
          lead_id?: string | null
          priority?: string | null
          reminder_minutes?: number | null
          reminder_shown_at?: string | null
          start_date?: string | null
          start_time?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      telephony_settings: {
        Row: {
          asterisk_server: string
          company_id: string
          created_at: string
          db_host: string | null
          db_name: string | null
          db_password: string | null
          db_port: string | null
          db_type: string | null
          db_user: string | null
          domain: string
          enabled: boolean
          id: string
          online_pbx_api_token: string | null
          online_pbx_api_url: string | null
          pbx_type: string
          sipuni_api_key: string | null
          sipuni_domain: string | null
          sipuni_user_extension: string | null
          updated_at: string
          websocket_path: string
          websocket_port: string
          websocket_secure: boolean
        }
        Insert: {
          asterisk_server: string
          company_id: string
          created_at?: string
          db_host?: string | null
          db_name?: string | null
          db_password?: string | null
          db_port?: string | null
          db_type?: string | null
          db_user?: string | null
          domain: string
          enabled?: boolean
          id?: string
          online_pbx_api_token?: string | null
          online_pbx_api_url?: string | null
          pbx_type?: string
          sipuni_api_key?: string | null
          sipuni_domain?: string | null
          sipuni_user_extension?: string | null
          updated_at?: string
          websocket_path?: string
          websocket_port?: string
          websocket_secure?: boolean
        }
        Update: {
          asterisk_server?: string
          company_id?: string
          created_at?: string
          db_host?: string | null
          db_name?: string | null
          db_password?: string | null
          db_port?: string | null
          db_type?: string | null
          db_user?: string | null
          domain?: string
          enabled?: boolean
          id?: string
          online_pbx_api_token?: string | null
          online_pbx_api_url?: string | null
          pbx_type?: string
          sipuni_api_key?: string | null
          sipuni_domain?: string | null
          sipuni_user_extension?: string | null
          updated_at?: string
          websocket_path?: string
          websocket_port?: string
          websocket_secure?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "telephony_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      units: {
        Row: {
          company_id: string
          created_at: string
          id: string
          name: string
          short_name: string
          updated_at: string
        }
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          name: string
          short_name: string
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          name?: string
          short_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_permissions: {
        Row: {
          can_create: boolean | null
          can_delete: boolean | null
          can_read: boolean | null
          can_update: boolean | null
          company_id: string
          created_at: string | null
          id: string
          page_route: string
          permission_group_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          can_create?: boolean | null
          can_delete?: boolean | null
          can_read?: boolean | null
          can_update?: boolean | null
          company_id: string
          created_at?: string | null
          id?: string
          page_route: string
          permission_group_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          can_create?: boolean | null
          can_delete?: boolean | null
          can_read?: boolean | null
          can_update?: boolean | null
          company_id?: string
          created_at?: string | null
          id?: string
          page_route?: string
          permission_group_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_permissions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_permissions_permission_group_id_fkey"
            columns: ["permission_group_id"]
            isOneToOne: false
            referencedRelation: "permission_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      user_role_audit: {
        Row: {
          changed_at: string
          changed_by: string
          id: string
          new_role: Database["public"]["Enums"]["app_role"]
          old_role: Database["public"]["Enums"]["app_role"] | null
          reason: string | null
          user_id: string
        }
        Insert: {
          changed_at?: string
          changed_by: string
          id?: string
          new_role: Database["public"]["Enums"]["app_role"]
          old_role?: Database["public"]["Enums"]["app_role"] | null
          reason?: string | null
          user_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string
          id?: string
          new_role?: Database["public"]["Enums"]["app_role"]
          old_role?: Database["public"]["Enums"]["app_role"] | null
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          granted_at: string
          granted_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          granted_at?: string
          granted_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_sip_accounts: {
        Row: {
          company_id: string | null
          created_at: string
          display_name: string | null
          extension: string
          id: string
          sip_password: string
          sip_username: string
          updated_at: string
          user_id: string
        }
        Insert: {
          company_id?: string | null
          created_at?: string
          display_name?: string | null
          extension: string
          id?: string
          sip_password: string
          sip_username: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          display_name?: string | null
          extension?: string
          id?: string
          sip_password?: string
          sip_username?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_sip_accounts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      wahelp_channels: {
        Row: {
          channel_type: string
          company_id: string
          created_at: string | null
          external_id: string
          id: string
          is_active: boolean | null
          metadata: Json | null
          name: string
          updated_at: string | null
        }
        Insert: {
          channel_type: string
          company_id: string
          created_at?: string | null
          external_id: string
          id?: string
          is_active?: boolean | null
          metadata?: Json | null
          name: string
          updated_at?: string | null
        }
        Update: {
          channel_type?: string
          company_id?: string
          created_at?: string | null
          external_id?: string
          id?: string
          is_active?: boolean | null
          metadata?: Json | null
          name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wahelp_channels_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      wahelp_messages: {
        Row: {
          channel_id: string
          company_id: string
          content: string
          conversation_id: string
          created_at: string | null
          external_id: string
          id: string
          is_incoming: boolean | null
          is_read: boolean | null
          lead_id: string | null
          message_type: string | null
          metadata: Json | null
          sender_email: string | null
          sender_name: string
          sender_phone: string | null
          sender_username: string | null
          sent_at: string
        }
        Insert: {
          channel_id: string
          company_id: string
          content: string
          conversation_id: string
          created_at?: string | null
          external_id: string
          id?: string
          is_incoming?: boolean | null
          is_read?: boolean | null
          lead_id?: string | null
          message_type?: string | null
          metadata?: Json | null
          sender_email?: string | null
          sender_name: string
          sender_phone?: string | null
          sender_username?: string | null
          sent_at: string
        }
        Update: {
          channel_id?: string
          company_id?: string
          content?: string
          conversation_id?: string
          created_at?: string | null
          external_id?: string
          id?: string
          is_incoming?: boolean | null
          is_read?: boolean | null
          lead_id?: string | null
          message_type?: string | null
          metadata?: Json | null
          sender_email?: string | null
          sender_name?: string
          sender_phone?: string | null
          sender_username?: string | null
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wahelp_messages_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "wahelp_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wahelp_messages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wahelp_messages_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      wahelp_settings: {
        Row: {
          access_token: string | null
          company_id: string
          created_at: string | null
          id: string
          is_enabled: boolean | null
          last_sync_at: string | null
          token_expires_at: string | null
          updated_at: string | null
          wahelp_login: string | null
          wahelp_password: string | null
          wahelp_project_id: string | null
          webhook_url: string | null
        }
        Insert: {
          access_token?: string | null
          company_id: string
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          last_sync_at?: string | null
          token_expires_at?: string | null
          updated_at?: string | null
          wahelp_login?: string | null
          wahelp_password?: string | null
          wahelp_project_id?: string | null
          webhook_url?: string | null
        }
        Update: {
          access_token?: string | null
          company_id?: string
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          last_sync_at?: string | null
          token_expires_at?: string | null
          updated_at?: string | null
          wahelp_login?: string | null
          wahelp_password?: string | null
          wahelp_project_id?: string | null
          webhook_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wahelp_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      wahelp_sync_progress: {
        Row: {
          company_id: string
          conversation_id: string
          created_at: string | null
          has_unread: boolean | null
          id: string
          last_message_id: string | null
          last_synced_at: string | null
          message_count: number | null
          updated_at: string | null
        }
        Insert: {
          company_id: string
          conversation_id: string
          created_at?: string | null
          has_unread?: boolean | null
          id?: string
          last_message_id?: string | null
          last_synced_at?: string | null
          message_count?: number | null
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          conversation_id?: string
          created_at?: string | null
          has_unread?: boolean | null
          id?: string
          last_message_id?: string | null
          last_synced_at?: string | null
          message_count?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wahelp_sync_progress_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      warehouses: {
        Row: {
          address: string | null
          company_id: string | null
          created_at: string
          id: string
          is_active: boolean | null
          name: string
          updated_at: string
        }
        Insert: {
          address?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          name: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      wazzup_channels: {
        Row: {
          avatar_url: string | null
          channel_id: string
          channel_name: string | null
          channel_type: string | null
          company_id: string | null
          created_at: string | null
          id: string
          metadata: Json | null
          phone: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          channel_id: string
          channel_name?: string | null
          channel_type?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          metadata?: Json | null
          phone?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          channel_id?: string
          channel_name?: string | null
          channel_type?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          metadata?: Json | null
          phone?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wazzup_channels_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      wazzup_messages: {
        Row: {
          channel_id: string | null
          chat_id: string
          company_id: string | null
          content: string | null
          created_at: string | null
          id: string
          is_outgoing: boolean | null
          is_read: boolean | null
          lead_id: string | null
          message_id: string
          message_type: string | null
          metadata: Json | null
          sender_name: string | null
          sender_phone: string | null
          sent_at: string
        }
        Insert: {
          channel_id?: string | null
          chat_id: string
          company_id?: string | null
          content?: string | null
          created_at?: string | null
          id?: string
          is_outgoing?: boolean | null
          is_read?: boolean | null
          lead_id?: string | null
          message_id: string
          message_type?: string | null
          metadata?: Json | null
          sender_name?: string | null
          sender_phone?: string | null
          sent_at: string
        }
        Update: {
          channel_id?: string | null
          chat_id?: string
          company_id?: string | null
          content?: string | null
          created_at?: string | null
          id?: string
          is_outgoing?: boolean | null
          is_read?: boolean | null
          lead_id?: string | null
          message_id?: string
          message_type?: string | null
          metadata?: Json | null
          sender_name?: string | null
          sender_phone?: string | null
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wazzup_messages_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "wazzup_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wazzup_messages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wazzup_messages_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      wazzup_settings: {
        Row: {
          api_key: string
          company_id: string | null
          created_at: string | null
          id: string
          is_enabled: boolean | null
          last_sync_at: string | null
          updated_at: string | null
          webhook_url: string | null
        }
        Insert: {
          api_key: string
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          last_sync_at?: string | null
          updated_at?: string | null
          webhook_url?: string | null
        }
        Update: {
          api_key?: string
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          last_sync_at?: string | null
          updated_at?: string | null
          webhook_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wazzup_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      wazzup_sync_progress: {
        Row: {
          channel_id: string | null
          company_id: string | null
          id: string
          last_message_id: string | null
          last_sync_at: string | null
          messages_synced: number | null
        }
        Insert: {
          channel_id?: string | null
          company_id?: string | null
          id?: string
          last_message_id?: string | null
          last_sync_at?: string | null
          messages_synced?: number | null
        }
        Update: {
          channel_id?: string | null
          company_id?: string | null
          id?: string
          last_message_id?: string | null
          last_sync_at?: string | null
          messages_synced?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "wazzup_sync_progress_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "wazzup_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wazzup_sync_progress_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      web_chat_settings: {
        Row: {
          company_id: string | null
          created_at: string | null
          id: string
          is_enabled: boolean | null
          position: string | null
          theme_color: string | null
          updated_at: string | null
          welcome_message: string | null
          widget_title: string | null
        }
        Insert: {
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          position?: string | null
          theme_color?: string | null
          updated_at?: string | null
          welcome_message?: string | null
          widget_title?: string | null
        }
        Update: {
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          position?: string | null
          theme_color?: string | null
          updated_at?: string | null
          welcome_message?: string | null
          widget_title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "web_chat_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      webchat_conversations: {
        Row: {
          company_id: string
          conversation_id: string
          created_at: string | null
          id: string
          last_message_at: string | null
          lead_id: string | null
          status: string | null
          updated_at: string | null
          visitor_email: string | null
          visitor_name: string | null
          visitor_phone: string | null
        }
        Insert: {
          company_id: string
          conversation_id: string
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          lead_id?: string | null
          status?: string | null
          updated_at?: string | null
          visitor_email?: string | null
          visitor_name?: string | null
          visitor_phone?: string | null
        }
        Update: {
          company_id?: string
          conversation_id?: string
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          lead_id?: string | null
          status?: string | null
          updated_at?: string | null
          visitor_email?: string | null
          visitor_name?: string | null
          visitor_phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "webchat_conversations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webchat_conversations_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      webchat_messages: {
        Row: {
          conversation_id: string
          created_at: string | null
          id: string
          is_read: boolean | null
          message_text: string
          message_type: string
          sender_name: string | null
          sender_user_id: string | null
        }
        Insert: {
          conversation_id: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message_text: string
          message_type: string
          sender_name?: string | null
          sender_user_id?: string | null
        }
        Update: {
          conversation_id?: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message_text?: string
          message_type?: string
          sender_name?: string | null
          sender_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "webchat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "webchat_conversations"
            referencedColumns: ["conversation_id"]
          },
        ]
      }
      wildberries_settings: {
        Row: {
          api_key: string | null
          auto_update_stock: boolean | null
          company_id: string | null
          created_at: string | null
          id: string
          is_enabled: boolean | null
          last_sync_at: string | null
          supplier_id: string | null
          sync_orders: boolean | null
          sync_products: boolean | null
          updated_at: string | null
          user_id: string
          warehouse_id: string | null
        }
        Insert: {
          api_key?: string | null
          auto_update_stock?: boolean | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          last_sync_at?: string | null
          supplier_id?: string | null
          sync_orders?: boolean | null
          sync_products?: boolean | null
          updated_at?: string | null
          user_id: string
          warehouse_id?: string | null
        }
        Update: {
          api_key?: string | null
          auto_update_stock?: boolean | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          last_sync_at?: string | null
          supplier_id?: string | null
          sync_orders?: boolean | null
          sync_products?: boolean | null
          updated_at?: string | null
          user_id?: string
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wildberries_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      woocommerce_settings: {
        Row: {
          auto_create_leads: boolean | null
          auto_create_sales: boolean | null
          company_id: string
          consumer_key: string
          consumer_secret: string
          created_at: string | null
          id: string
          is_enabled: boolean | null
          last_sync_at: string | null
          store_url: string
          sync_customers: boolean | null
          sync_orders: boolean | null
          sync_products: boolean | null
          updated_at: string | null
        }
        Insert: {
          auto_create_leads?: boolean | null
          auto_create_sales?: boolean | null
          company_id: string
          consumer_key: string
          consumer_secret: string
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          last_sync_at?: string | null
          store_url: string
          sync_customers?: boolean | null
          sync_orders?: boolean | null
          sync_products?: boolean | null
          updated_at?: string | null
        }
        Update: {
          auto_create_leads?: boolean | null
          auto_create_sales?: boolean | null
          company_id?: string
          consumer_key?: string
          consumer_secret?: string
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          last_sync_at?: string | null
          store_url?: string
          sync_customers?: boolean | null
          sync_orders?: boolean | null
          sync_products?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "woocommerce_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      woocommerce_sync_log: {
        Row: {
          company_id: string
          created_at: string | null
          error_message: string | null
          id: string
          records_failed: number | null
          records_synced: number | null
          sync_type: string
        }
        Insert: {
          company_id: string
          created_at?: string | null
          error_message?: string | null
          id?: string
          records_failed?: number | null
          records_synced?: number | null
          sync_type: string
        }
        Update: {
          company_id?: string
          created_at?: string | null
          error_message?: string | null
          id?: string
          records_failed?: number | null
          records_synced?: number | null
          sync_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "woocommerce_sync_log_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      yookassa_settings: {
        Row: {
          created_at: string
          id: string
          is_enabled: boolean | null
          is_test_mode: boolean | null
          payment_methods: Json | null
          secret_key: string
          shop_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_enabled?: boolean | null
          is_test_mode?: boolean | null
          payment_methods?: Json | null
          secret_key: string
          shop_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_enabled?: boolean | null
          is_test_mode?: boolean | null
          payment_methods?: Json | null
          secret_key?: string
          shop_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      yoomoney_settings: {
        Row: {
          api_key: string | null
          company_id: string | null
          created_at: string | null
          id: string
          is_enabled: boolean | null
          shop_id: string | null
          test_mode: boolean | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          api_key?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          shop_id?: string | null
          test_mode?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          api_key?: string | null
          company_id?: string | null
          created_at?: string | null
          id?: string
          is_enabled?: boolean | null
          shop_id?: string | null
          test_mode?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "yoomoney_settings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: true
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      activate_company_subscription: {
        Args: { p_company_id: string; p_plan_id: string }
        Returns: string
      }
      authenticate_by_pin: {
        Args: { p_company_id: string; p_user_code: string; p_user_pin: string }
        Returns: {
          company_id: string
          company_name: string
          email: string
          first_name: string
          last_name: string
          role: string
          user_id: string
        }[]
      }
      check_company_lead_limit: {
        Args: { p_company_id: string }
        Returns: {
          can_add: boolean
          current_count: number
          max_allowed: number
          message: string
        }[]
      }
      check_company_user_limit: {
        Args: { p_company_id: string }
        Returns: {
          can_add: boolean
          current_count: number
          max_allowed: number
          message: string
        }[]
      }
      check_rate_limit: {
        Args: {
          p_endpoint: string
          p_ip_address: string
          p_max_requests?: number
          p_window_minutes?: number
        }
        Returns: boolean
      }
      cleanup_expired_otp_codes: { Args: never; Returns: undefined }
      cleanup_expired_pin_sessions: { Args: never; Returns: undefined }
      cleanup_expired_qr_codes: { Args: never; Returns: undefined }
      clear_all_company_data: {
        Args: { p_company_id: string }
        Returns: undefined
      }
      clear_my_company_data: { Args: never; Returns: undefined }
      clear_my_pactim_data: { Args: never; Returns: undefined }
      clear_my_wahelp_data: { Args: never; Returns: undefined }
      clear_my_wazzup_data: { Args: never; Returns: undefined }
      clear_pactim_data: { Args: { p_company_id: string }; Returns: undefined }
      clear_wahelp_data: { Args: { p_company_id: string }; Returns: undefined }
      clear_wazzup_data: { Args: { p_company_id: string }; Returns: undefined }
      company_has_feature: {
        Args: { p_company_id: string; p_feature_name: string }
        Returns: boolean
      }
      create_company_invitation: {
        Args: { company_inn: string; user_email: string }
        Returns: string
      }
      create_lead_from_webchat: {
        Args: {
          p_company_id: string
          p_initial_message: string
          p_visitor_email: string
          p_visitor_name: string
          p_visitor_phone: string
        }
        Returns: string
      }
      create_notification: {
        Args: {
          p_company_id: string
          p_message: string
          p_title: string
          p_type?: string
          p_user_id: string
        }
        Returns: undefined
      }
      current_user_has_role: {
        Args: { check_role: Database["public"]["Enums"]["app_role"] }
        Returns: boolean
      }
      deactivate_expired_subscriptions: { Args: never; Returns: undefined }
      find_company_by_inn: {
        Args: { company_inn: string }
        Returns: {
          has_pending_invitation: boolean
          id: string
          inn: string
          name: string
        }[]
      }
      generate_api_key: { Args: never; Returns: string }
      get_company_available_features: {
        Args: { p_company_id: string }
        Returns: {
          feature_name: string
        }[]
      }
      get_company_limits: {
        Args: { p_company_id: string }
        Returns: {
          current_leads: number
          current_users: number
          leads_available: number
          max_leads: number
          max_users: number
          plan_name: string
          users_available: number
        }[]
      }
      get_company_statistics: {
        Args: { p_company_id: string }
        Returns: {
          active_deals_count: number
          calls_count: number
          deliveries_count: number
          last_activity_at: string
          leads_count: number
          leads_limit: number
          leads_used_percent: number
          products_count: number
          sales_count: number
          subscription_ends_at: string
          subscription_plan: string
          subscription_status: string
          tasks_count: number
          total_sales_amount: number
          users_count: number
          users_limit: number
          users_used_percent: number
        }[]
      }
      get_current_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_group_chat_member_role: {
        Args: { chat_id: string; user_id: string }
        Returns: string
      }
      get_product_stock_all_warehouses: {
        Args: { p_product_id: string }
        Returns: {
          quantity: number
          warehouse_id: string
        }[]
      }
      get_product_stock_by_warehouse: {
        Args: { p_product_id: string; p_warehouse_id: string }
        Returns: number
      }
      get_regional_database: {
        Args: { p_company_id: string }
        Returns: {
          region: string
          supabase_anon_key: string
          supabase_url: string
        }[]
      }
      get_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_warehouse_stock: {
        Args: { p_warehouse_id: string }
        Returns: {
          available_quantity: number
          product_id: string
          product_name: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_api_key_usage: {
        Args: { p_api_key: string }
        Returns: undefined
      }
      is_access_blocked: { Args: never; Returns: boolean }
      is_admin: { Args: never; Returns: boolean }
      is_client: { Args: never; Returns: boolean }
      is_group_chat_member: {
        Args: { chat_id: string; user_id: string }
        Returns: boolean
      }
      is_manager: { Args: never; Returns: boolean }
      log_security_event: {
        Args: {
          p_action: string
          p_details?: Json
          p_resource_id?: string
          p_resource_type: string
        }
        Returns: undefined
      }
      log_system_access: {
        Args: {
          p_country?: string
          p_domain: string
          p_ip_address: string
          p_user_agent?: string
        }
        Returns: boolean
      }
      manager_has_permission: {
        Args: { _action: string; _route: string; _user_id: string }
        Returns: boolean
      }
      mark_overdue_tasks: { Args: never; Returns: undefined }
      populate_delivery_test_data: { Args: never; Returns: undefined }
      populate_product_test_data: { Args: never; Returns: undefined }
      populate_stock_test_data: { Args: never; Returns: undefined }
      populate_test_data: { Args: never; Returns: undefined }
      sync_annual_plans: { Args: never; Returns: undefined }
      update_product_stock_cache: {
        Args: { p_product_id: string }
        Returns: undefined
      }
      user_company_id: { Args: never; Returns: string }
      user_has_permission: {
        Args: {
          _action: string
          _company_id: string
          _page_route: string
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "admin"
        | "manager"
        | "client"
        | "supplier"
        | "driver"
        | "sales"
      user_role_enum: "admin" | "manager" | "employee" | "viewer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "super_admin",
        "admin",
        "manager",
        "client",
        "supplier",
        "driver",
        "sales",
      ],
      user_role_enum: ["admin", "manager", "employee", "viewer"],
    },
  },
} as const
