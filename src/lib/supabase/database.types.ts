// Gerado a partir da base de dados (esquema p360). Não editar à mão: node scripts/gen-db-types.mjs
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
    PostgrestVersion: "14.18"
  }
  p360: {
    Tables: {
      account_snapshots: {
        Row: {
          account_id: string
          balance: number
          date: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          balance: number
          date?: string
        }
        Update: {
          account_id?: string
          balance?: number
          date?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_snapshots_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_snapshots_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balances"
            referencedColumns: ["id"]
          },
        ]
      }
      accounts: {
        Row: {
          archived: boolean
          bank: string | null
          created_at: string
          currency: string
          id: string
          name: string
          opening_balance: number
          org_id: string
          owner_id: string
          scope: Database["p360"]["Enums"]["fin_scope"]
          type: Database["p360"]["Enums"]["account_type"]
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          bank?: string | null
          created_at?: string
          currency?: string
          id?: string
          name: string
          opening_balance?: number
          org_id: string
          owner_id?: string
          scope: Database["p360"]["Enums"]["fin_scope"]
          type?: Database["p360"]["Enums"]["account_type"]
        }
        Update: {
          archived?: boolean
          bank?: string | null
          created_at?: string
          currency?: string
          id?: string
          name?: string
          opening_balance?: number
          org_id?: string
          owner_id?: string
          scope?: Database["p360"]["Enums"]["fin_scope"]
          type?: Database["p360"]["Enums"]["account_type"]
        }
        Relationships: [
          {
            foreignKeyName: "accounts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      activities: {
        Row: {
          company_id: string | null
          contact_id: string | null
          created_at: string
          created_by: string | null
          deal_id: string | null
          done: boolean
          due_at: string | null
          external_id: string | null
          id: string
          occurred_at: string
          org_id: string
          summary: string
          type: Database["p360"]["Enums"]["activity_type"]
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          deal_id?: string | null
          done?: boolean
          due_at?: string | null
          external_id?: string | null
          id?: string
          occurred_at?: string
          org_id: string
          summary: string
          type?: Database["p360"]["Enums"]["activity_type"]
        }
        Update: {
          company_id?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          deal_id?: string | null
          done?: boolean
          due_at?: string | null
          external_id?: string | null
          id?: string
          occurred_at?: string
          org_id?: string
          summary?: string
          type?: Database["p360"]["Enums"]["activity_type"]
        }
        Relationships: [
          {
            foreignKeyName: "activities_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      api_tokens: {
        Row: {
          created_at: string
          id: string
          last_used_at: string | null
          name: string
          org_id: string
          token_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_used_at?: string | null
          name?: string
          org_id: string
          token_hash: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_used_at?: string | null
          name?: string
          org_id?: string
          token_hash?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "api_tokens_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      app_secrets: {
        Row: {
          created_at: string
          hash: string
          name: string
          org_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hash: string
          name: string
          org_id: string
        }
        Update: {
          created_at?: string
          hash?: string
          name?: string
          org_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "app_secrets_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      automation_rules: {
        Row: {
          action: string
          action_config: NonNullable<Json>
          active: boolean
          created_at: string
          id: string
          name: string
          org_id: string
          trigger: string
          trigger_config: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          action_config?: NonNullable<Json>
          active?: boolean
          created_at?: string
          id?: string
          name: string
          org_id: string
          trigger: string
          trigger_config?: NonNullable<Json>
        }
        Update: {
          action?: string
          action_config?: NonNullable<Json>
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          trigger?: string
          trigger_config?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "automation_rules_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          contact_id: string | null
          created_at: string
          deal_id: string | null
          email: string
          ends_at: string
          google_event_id: string | null
          id: string
          meet_url: string | null
          name: string
          notes: string | null
          notified_at: string | null
          org_id: string
          phone: string | null
          response_id: string | null
          starts_at: string
          status: string
          wa_confirmed_at: string | null
          wa_reminded_at: string | null
        }
        ComputedFields: never
        Insert: {
          contact_id?: string | null
          created_at?: string
          deal_id?: string | null
          email: string
          ends_at: string
          google_event_id?: string | null
          id?: string
          meet_url?: string | null
          name: string
          notes?: string | null
          notified_at?: string | null
          org_id: string
          phone?: string | null
          response_id?: string | null
          starts_at: string
          status?: string
          wa_confirmed_at?: string | null
          wa_reminded_at?: string | null
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          deal_id?: string | null
          email?: string
          ends_at?: string
          google_event_id?: string | null
          id?: string
          meet_url?: string | null
          name?: string
          notes?: string | null
          notified_at?: string | null
          org_id?: string
          phone?: string | null
          response_id?: string | null
          starts_at?: string
          status?: string
          wa_confirmed_at?: string | null
          wa_reminded_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "magnet_responses"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          amount: number
          category_id: string
          id: string
          month: string
          org_id: string
          owner_id: string
          scope: Database["p360"]["Enums"]["fin_scope"]
        }
        ComputedFields: never
        Insert: {
          amount: number
          category_id: string
          id?: string
          month: string
          org_id: string
          owner_id?: string
          scope: Database["p360"]["Enums"]["fin_scope"]
        }
        Update: {
          amount?: number
          category_id?: string
          id?: string
          month?: string
          org_id?: string
          owner_id?: string
          scope?: Database["p360"]["Enums"]["fin_scope"]
        }
        Relationships: [
          {
            foreignKeyName: "budgets_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budgets_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_busy: {
        Row: {
          ends_at: string
          org_id: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          ends_at: string
          org_id: string
          starts_at: string
        }
        Update: {
          ends_at?: string
          org_id?: string
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_busy_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          body: string
          created_at: string
          id: string
          name: string
          org_id: string
          segment: NonNullable<Json>
          sent_at: string | null
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          name: string
          org_id: string
          segment?: NonNullable<Json>
          sent_at?: string | null
          status?: string
          subject: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          segment?: NonNullable<Json>
          sent_at?: string | null
          status?: string
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          color: string | null
          created_at: string
          id: string
          kind: Database["p360"]["Enums"]["cat_kind"]
          name: string
          org_id: string
          scope: Database["p360"]["Enums"]["fin_scope"]
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          kind: Database["p360"]["Enums"]["cat_kind"]
          name: string
          org_id: string
          scope: Database["p360"]["Enums"]["fin_scope"]
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          kind?: Database["p360"]["Enums"]["cat_kind"]
          name?: string
          org_id?: string
          scope?: Database["p360"]["Enums"]["fin_scope"]
        }
        Relationships: [
          {
            foreignKeyName: "categories_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      category_rules: {
        Row: {
          category_id: string
          created_at: string
          id: string
          org_id: string
          owner_id: string
          pattern: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          id?: string
          org_id: string
          owner_id?: string
          pattern: string
        }
        Update: {
          category_id?: string
          created_at?: string
          id?: string
          org_id?: string
          owner_id?: string
          pattern?: string
        }
        Relationships: [
          {
            foreignKeyName: "category_rules_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "category_rules_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          created_at: string
          id: string
          industry: string | null
          name: string
          nif: string | null
          notes: string | null
          org_id: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          industry?: string | null
          name: string
          nif?: string | null
          notes?: string | null
          org_id: string
          website?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          industry?: string | null
          name?: string
          nif?: string | null
          notes?: string | null
          org_id?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "companies_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          area: string | null
          campaign: string | null
          channel: string | null
          company_id: string | null
          consent_at: string | null
          consent_marketing: boolean
          created_at: string
          email: string | null
          id: string
          name: string
          notes: string | null
          org_id: string
          phone: string | null
          ref_code: string | null
          referred_by: string | null
          role: string | null
          score: number
          source: string | null
          tags: string[]
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          campaign?: string | null
          channel?: string | null
          company_id?: string | null
          consent_at?: string | null
          consent_marketing?: boolean
          created_at?: string
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          org_id: string
          phone?: string | null
          ref_code?: string | null
          referred_by?: string | null
          role?: string | null
          score?: number
          source?: string | null
          tags?: string[]
          unsubscribed_at?: string | null
        }
        Update: {
          area?: string | null
          campaign?: string | null
          channel?: string | null
          company_id?: string | null
          consent_at?: string | null
          consent_marketing?: boolean
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          org_id?: string
          phone?: string | null
          ref_code?: string | null
          referred_by?: string | null
          role?: string | null
          score?: number
          source?: string | null
          tags?: string[]
          unsubscribed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contacts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      deals: {
        Row: {
          ai_brief: Json | null
          closed_at: string | null
          company_id: string | null
          contact_id: string | null
          created_at: string
          delivery_end: string | null
          duration_months: number
          expected_close: string | null
          id: string
          kind: Database["p360"]["Enums"]["deal_kind"]
          last_activity_at: string
          lost_reason: string | null
          org_id: string
          owner_id: string | null
          pipeline_id: string
          probability: number | null
          product_id: string | null
          quantity: number
          referred_by: string | null
          source: string | null
          stage_id: string
          status: Database["p360"]["Enums"]["deal_status"]
          title: string
          value: number
          won_at: string | null
        }
        ComputedFields: never
        Insert: {
          ai_brief?: Json | null
          closed_at?: string | null
          company_id?: string | null
          contact_id?: string | null
          created_at?: string
          delivery_end?: string | null
          duration_months?: number
          expected_close?: string | null
          id?: string
          kind?: Database["p360"]["Enums"]["deal_kind"]
          last_activity_at?: string
          lost_reason?: string | null
          org_id: string
          owner_id?: string | null
          pipeline_id: string
          probability?: number | null
          product_id?: string | null
          quantity?: number
          referred_by?: string | null
          source?: string | null
          stage_id: string
          status?: Database["p360"]["Enums"]["deal_status"]
          title: string
          value?: number
          won_at?: string | null
        }
        Update: {
          ai_brief?: Json | null
          closed_at?: string | null
          company_id?: string | null
          contact_id?: string | null
          created_at?: string
          delivery_end?: string | null
          duration_months?: number
          expected_close?: string | null
          id?: string
          kind?: Database["p360"]["Enums"]["deal_kind"]
          last_activity_at?: string
          lost_reason?: string | null
          org_id?: string
          owner_id?: string | null
          pipeline_id?: string
          probability?: number | null
          product_id?: string | null
          quantity?: number
          referred_by?: string | null
          source?: string | null
          stage_id?: string
          status?: Database["p360"]["Enums"]["deal_status"]
          title?: string
          value?: number
          won_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deals_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "stages"
            referencedColumns: ["id"]
          },
        ]
      }
      debts: {
        Row: {
          account_id: string | null
          archived: boolean
          balance_start: number
          category_id: string | null
          created_at: string
          day_of_month: number
          end_date: string | null
          id: string
          kind: string
          lender: string | null
          monthly_payment: number | null
          name: string
          notes: string | null
          org_id: string
          owner_id: string
          recurring_id: string | null
          scope: Database["p360"]["Enums"]["fin_scope"]
          start_date: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          archived?: boolean
          balance_start: number
          category_id?: string | null
          created_at?: string
          day_of_month?: number
          end_date?: string | null
          id?: string
          kind?: string
          lender?: string | null
          monthly_payment?: number | null
          name: string
          notes?: string | null
          org_id: string
          owner_id?: string
          recurring_id?: string | null
          scope?: Database["p360"]["Enums"]["fin_scope"]
          start_date?: string
        }
        Update: {
          account_id?: string | null
          archived?: boolean
          balance_start?: number
          category_id?: string | null
          created_at?: string
          day_of_month?: number
          end_date?: string | null
          id?: string
          kind?: string
          lender?: string | null
          monthly_payment?: number | null
          name?: string
          notes?: string | null
          org_id?: string
          owner_id?: string
          recurring_id?: string | null
          scope?: Database["p360"]["Enums"]["fin_scope"]
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "debts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debts_recurring_id_fkey"
            columns: ["recurring_id"]
            isOneToOne: false
            referencedRelation: "recurring"
            referencedColumns: ["id"]
          },
        ]
      }
      enrollments: {
        Row: {
          contact_id: string
          deal_id: string | null
          id: string
          next_run_at: string
          next_step: number
          org_id: string
          sequence_id: string
          stage_at_start: string | null
          started_at: string
          status: string
          stopped_reason: string | null
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          deal_id?: string | null
          id?: string
          next_run_at?: string
          next_step?: number
          org_id: string
          sequence_id: string
          stage_at_start?: string | null
          started_at?: string
          status?: string
          stopped_reason?: string | null
        }
        Update: {
          contact_id?: string
          deal_id?: string | null
          id?: string
          next_run_at?: string
          next_step?: number
          org_id?: string
          sequence_id?: string
          stage_at_start?: string | null
          started_at?: string
          status?: string
          stopped_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enrollments_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          contact_id: string | null
          created_at: string
          deal_id: string | null
          email: string | null
          event_id: string
          id: string
          name: string
          notified_at: string | null
          org_id: string
          phone: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          contact_id?: string | null
          created_at?: string
          deal_id?: string | null
          email?: string | null
          event_id: string
          id?: string
          name: string
          notified_at?: string | null
          org_id: string
          phone?: string | null
          status?: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          deal_id?: string | null
          email?: string | null
          event_id?: string
          id?: string
          name?: string
          notified_at?: string | null
          org_id?: string
          phone?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          active: boolean
          capacity: number | null
          created_at: string
          description: string | null
          ends_at: string
          id: string
          location: string | null
          online_url: string | null
          org_id: string
          price_label: string | null
          slug: string
          starts_at: string
          subtitle: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          capacity?: number | null
          created_at?: string
          description?: string | null
          ends_at: string
          id?: string
          location?: string | null
          online_url?: string | null
          org_id: string
          price_label?: string | null
          slug: string
          starts_at: string
          subtitle?: string | null
          title: string
        }
        Update: {
          active?: boolean
          capacity?: number | null
          created_at?: string
          description?: string | null
          ends_at?: string
          id?: string
          location?: string | null
          online_url?: string | null
          org_id?: string
          price_label?: string | null
          slug?: string
          starts_at?: string
          subtitle?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          area: string
          created_at: string
          description: string | null
          horizon: Database["p360"]["Enums"]["goal_horizon"]
          id: string
          is_private: boolean
          org_id: string
          owner_id: string
          parent_id: string | null
          period_start: string
          status: Database["p360"]["Enums"]["goal_status"]
          title: string
        }
        ComputedFields: never
        Insert: {
          area?: string
          created_at?: string
          description?: string | null
          horizon?: Database["p360"]["Enums"]["goal_horizon"]
          id?: string
          is_private?: boolean
          org_id: string
          owner_id?: string
          parent_id?: string | null
          period_start?: string
          status?: Database["p360"]["Enums"]["goal_status"]
          title: string
        }
        Update: {
          area?: string
          created_at?: string
          description?: string | null
          horizon?: Database["p360"]["Enums"]["goal_horizon"]
          id?: string
          is_private?: boolean
          org_id?: string
          owner_id?: string
          parent_id?: string | null
          period_start?: string
          status?: Database["p360"]["Enums"]["goal_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goals_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      habit_logs: {
        Row: {
          day: string
          habit_id: string
        }
        ComputedFields: never
        Insert: {
          day?: string
          habit_id: string
        }
        Update: {
          day?: string
          habit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_logs_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          archived: boolean
          created_at: string
          id: string
          key_result_id: string | null
          name: string
          org_id: string
          owner_id: string
          target_per_week: number
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          created_at?: string
          id?: string
          key_result_id?: string | null
          name: string
          org_id: string
          owner_id?: string
          target_per_week?: number
        }
        Update: {
          archived?: boolean
          created_at?: string
          id?: string
          key_result_id?: string | null
          name?: string
          org_id?: string
          owner_id?: string
          target_per_week?: number
        }
        Relationships: [
          {
            foreignKeyName: "habits_key_result_id_fkey"
            columns: ["key_result_id"]
            isOneToOne: false
            referencedRelation: "key_results"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "habits_key_result_id_fkey"
            columns: ["key_result_id"]
            isOneToOne: false
            referencedRelation: "v_key_results"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "habits_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      integrations: {
        Row: {
          access_token: string | null
          account_email: string | null
          calendar_error: string | null
          calendar_synced_at: string | null
          created_at: string
          expires_at: string | null
          last_sync_at: string | null
          org_id: string
          provider: string
          refresh_token: string | null
          tasks_error: string | null
          tasks_list_id: string | null
          tasks_lock: string | null
          tasks_synced_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          account_email?: string | null
          calendar_error?: string | null
          calendar_synced_at?: string | null
          created_at?: string
          expires_at?: string | null
          last_sync_at?: string | null
          org_id: string
          provider: string
          refresh_token?: string | null
          tasks_error?: string | null
          tasks_list_id?: string | null
          tasks_lock?: string | null
          tasks_synced_at?: string | null
          user_id?: string
        }
        Update: {
          access_token?: string | null
          account_email?: string | null
          calendar_error?: string | null
          calendar_synced_at?: string | null
          created_at?: string
          expires_at?: string | null
          last_sync_at?: string | null
          org_id?: string
          provider?: string
          refresh_token?: string | null
          tasks_error?: string | null
          tasks_list_id?: string | null
          tasks_lock?: string | null
          tasks_synced_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "integrations_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          id: string
          invited_by: string
          org_id: string
          perm_crm: Database["p360"]["Enums"]["access_level"]
          perm_finance: Database["p360"]["Enums"]["access_level"]
          perm_goals: Database["p360"]["Enums"]["access_level"]
          role: Database["p360"]["Enums"]["member_role"]
          token: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          id?: string
          invited_by: string
          org_id: string
          perm_crm?: Database["p360"]["Enums"]["access_level"]
          perm_finance?: Database["p360"]["Enums"]["access_level"]
          perm_goals?: Database["p360"]["Enums"]["access_level"]
          role?: Database["p360"]["Enums"]["member_role"]
          token?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          id?: string
          invited_by?: string
          org_id?: string
          perm_crm?: Database["p360"]["Enums"]["access_level"]
          perm_finance?: Database["p360"]["Enums"]["access_level"]
          perm_goals?: Database["p360"]["Enums"]["access_level"]
          role?: Database["p360"]["Enums"]["member_role"]
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      key_results: {
        Row: {
          created_at: string
          current_value: number
          goal_id: string
          id: string
          label: string
          org_id: string
          position: number
          source: Database["p360"]["Enums"]["kr_source"]
          source_config: NonNullable<Json>
          start_value: number
          target_value: number
          unit: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_value?: number
          goal_id: string
          id?: string
          label: string
          org_id: string
          position?: number
          source?: Database["p360"]["Enums"]["kr_source"]
          source_config?: NonNullable<Json>
          start_value?: number
          target_value: number
          unit?: string
        }
        Update: {
          created_at?: string
          current_value?: number
          goal_id?: string
          id?: string
          label?: string
          org_id?: string
          position?: number
          source?: Database["p360"]["Enums"]["kr_source"]
          source_config?: NonNullable<Json>
          start_value?: number
          target_value?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "key_results_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "key_results_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_magnets: {
        Row: {
          active: boolean
          config: NonNullable<Json>
          created_at: string
          custom_domain: string | null
          domain_host: string | null
          domain_path: string | null
          id: string
          kind: string
          offer: NonNullable<Json>
          org_id: string
          sequence_id: string | null
          sequence2_id: string | null
          slug: string
          stage_id: string | null
          subtitle: string | null
          test: Json | null
          title: string
          variants: Json | null
          views: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          config?: NonNullable<Json>
          created_at?: string
          custom_domain?: string | null
          domain_host?: string | null
          domain_path?: string | null
          id?: string
          kind: string
          offer?: NonNullable<Json>
          org_id: string
          sequence_id?: string | null
          sequence2_id?: string | null
          slug: string
          stage_id?: string | null
          subtitle?: string | null
          test?: Json | null
          title: string
          variants?: Json | null
          views?: number
        }
        Update: {
          active?: boolean
          config?: NonNullable<Json>
          created_at?: string
          custom_domain?: string | null
          domain_host?: string | null
          domain_path?: string | null
          id?: string
          kind?: string
          offer?: NonNullable<Json>
          org_id?: string
          sequence_id?: string | null
          sequence2_id?: string | null
          slug?: string
          stage_id?: string | null
          subtitle?: string | null
          test?: Json | null
          title?: string
          variants?: Json | null
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "lead_magnets_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_magnets_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "sequences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_magnets_sequence2_id_fkey"
            columns: ["sequence2_id"]
            isOneToOne: false
            referencedRelation: "sequences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_magnets_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "stages"
            referencedColumns: ["id"]
          },
        ]
      }
      life_reviews: {
        Row: {
          created_at: string
          focus: string | null
          focus_area: string | null
          lessons: string | null
          month: string
          org_id: string
          scores: NonNullable<Json>
          user_id: string
          wins: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          focus?: string | null
          focus_area?: string | null
          lessons?: string | null
          month: string
          org_id: string
          scores?: NonNullable<Json>
          user_id?: string
          wins?: string | null
        }
        Update: {
          created_at?: string
          focus?: string | null
          focus_area?: string | null
          lessons?: string | null
          month?: string
          org_id?: string
          scores?: NonNullable<Json>
          user_id?: string
          wins?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "life_reviews_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      magnet_responses: {
        Row: {
          answers: Json | null
          contact_id: string | null
          created_at: string
          deal_id: string | null
          ebook_url: string | null
          guide_sent_at: string | null
          id: string
          magnet_id: string
          notified_at: string | null
          org_id: string
          result_url: string | null
          scores: Json | null
          total: number | null
          weakest: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          contact_id?: string | null
          created_at?: string
          deal_id?: string | null
          ebook_url?: string | null
          guide_sent_at?: string | null
          id?: string
          magnet_id: string
          notified_at?: string | null
          org_id: string
          result_url?: string | null
          scores?: Json | null
          total?: number | null
          weakest?: string | null
        }
        Update: {
          answers?: Json | null
          contact_id?: string | null
          created_at?: string
          deal_id?: string | null
          ebook_url?: string | null
          guide_sent_at?: string | null
          id?: string
          magnet_id?: string
          notified_at?: string | null
          org_id?: string
          result_url?: string | null
          scores?: Json | null
          total?: number | null
          weakest?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "magnet_responses_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "magnet_responses_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "magnet_responses_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "magnet_responses_magnet_id_fkey"
            columns: ["magnet_id"]
            isOneToOne: false
            referencedRelation: "lead_magnets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "magnet_responses_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      magnet_views: {
        Row: {
          channel: string
          day: string
          magnet_id: string
          n: number
          org_id: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          day?: string
          magnet_id: string
          n?: number
          org_id: string
          variant?: string
        }
        Update: {
          channel?: string
          day?: string
          magnet_id?: string
          n?: number
          org_id?: string
          variant?: string
        }
        Relationships: [
          {
            foreignKeyName: "magnet_views_magnet_id_fkey"
            columns: ["magnet_id"]
            isOneToOne: false
            referencedRelation: "lead_magnets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "magnet_views_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          created_at: string
          org_id: string
          perm_crm: Database["p360"]["Enums"]["access_level"]
          perm_finance: Database["p360"]["Enums"]["access_level"]
          perm_goals: Database["p360"]["Enums"]["access_level"]
          role: Database["p360"]["Enums"]["member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          org_id: string
          perm_crm?: Database["p360"]["Enums"]["access_level"]
          perm_finance?: Database["p360"]["Enums"]["access_level"]
          perm_goals?: Database["p360"]["Enums"]["access_level"]
          role?: Database["p360"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          org_id?: string
          perm_crm?: Database["p360"]["Enums"]["access_level"]
          perm_finance?: Database["p360"]["Enums"]["access_level"]
          perm_goals?: Database["p360"]["Enums"]["access_level"]
          role?: Database["p360"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      objections: {
        Row: {
          category: string
          created_at: string
          id: string
          meaning: string | null
          org_id: string
          position: number
          question: string | null
          response: string
          title: string
          used: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          meaning?: string | null
          org_id: string
          position?: number
          question?: string | null
          response: string
          title: string
          used?: number
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          meaning?: string | null
          org_id?: string
          position?: number
          question?: string | null
          response?: string
          title?: string
          used?: number
        }
        Relationships: [
          {
            foreignKeyName: "objections_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      ops_state: {
        Row: {
          key: string
          org_id: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          org_id: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          org_id?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "ops_state_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          about: string | null
          address: string | null
          booking: NonNullable<Json>
          country: string
          created_at: string
          created_by: string
          currency: string
          email: string | null
          iban: string | null
          id: string
          lead_form: NonNullable<Json>
          legal_name: string | null
          name: string
          nif: string | null
          phone: string | null
          plan: string
          public_slug: string | null
          settings: NonNullable<Json>
          signature_name: string | null
          signature_role: string | null
          testimonials: string | null
          website: string | null
          sender_of: Json | null
        }
        ComputedFields: "sender_of"
        Insert: {
          about?: string | null
          address?: string | null
          booking?: NonNullable<Json>
          country?: string
          created_at?: string
          created_by: string
          currency?: string
          email?: string | null
          iban?: string | null
          id?: string
          lead_form?: NonNullable<Json>
          legal_name?: string | null
          name: string
          nif?: string | null
          phone?: string | null
          plan?: string
          public_slug?: string | null
          settings?: NonNullable<Json>
          signature_name?: string | null
          signature_role?: string | null
          testimonials?: string | null
          website?: string | null
        }
        Update: {
          about?: string | null
          address?: string | null
          booking?: NonNullable<Json>
          country?: string
          created_at?: string
          created_by?: string
          currency?: string
          email?: string | null
          iban?: string | null
          id?: string
          lead_form?: NonNullable<Json>
          legal_name?: string | null
          name?: string
          nif?: string | null
          phone?: string | null
          plan?: string
          public_slug?: string | null
          settings?: NonNullable<Json>
          signature_name?: string | null
          signature_role?: string | null
          testimonials?: string | null
          website?: string | null
        }
        Relationships: []
      }
      outbox: {
        Row: {
          body: string
          campaign_id: string | null
          channel: string
          clicked_at: string | null
          contact_id: string | null
          created_at: string
          deal_id: string | null
          due_on: string
          enrollment_id: string | null
          error: string | null
          id: string
          opened_at: string | null
          org_id: string
          sent_at: string | null
          status: string
          step_id: string | null
          subject: string | null
          to_address: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          campaign_id?: string | null
          channel: string
          clicked_at?: string | null
          contact_id?: string | null
          created_at?: string
          deal_id?: string | null
          due_on?: string
          enrollment_id?: string | null
          error?: string | null
          id?: string
          opened_at?: string | null
          org_id: string
          sent_at?: string | null
          status?: string
          step_id?: string | null
          subject?: string | null
          to_address?: string | null
        }
        Update: {
          body?: string
          campaign_id?: string | null
          channel?: string
          clicked_at?: string | null
          contact_id?: string | null
          created_at?: string
          deal_id?: string | null
          due_on?: string
          enrollment_id?: string | null
          error?: string | null
          id?: string
          opened_at?: string | null
          org_id?: string
          sent_at?: string | null
          status?: string
          step_id?: string | null
          subject?: string | null
          to_address?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "outbox_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outbox_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outbox_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outbox_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outbox_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outbox_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "sequence_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      pipelines: {
        Row: {
          created_at: string
          id: string
          name: string
          org_id: string
          position: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          org_id: string
          position?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "pipelines_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      podcast_guests: {
        Row: {
          contact_id: string | null
          created_at: string
          email: string | null
          google_event_id: string | null
          id: string
          name: string
          org_id: string
          phone: string
          recording_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          contact_id?: string | null
          created_at?: string
          email?: string | null
          google_event_id?: string | null
          id?: string
          name: string
          org_id: string
          phone: string
          recording_at: string
          status?: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          email?: string | null
          google_event_id?: string | null
          id?: string
          name?: string
          org_id?: string
          phone?: string
          recording_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "podcast_guests_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "podcast_guests_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      podcast_messages: {
        Row: {
          attempts: number
          error: string | null
          guest_id: string
          id: string
          org_id: string
          send_at: string
          sent_at: string | null
          status: string
          step: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          error?: string | null
          guest_id: string
          id?: string
          org_id: string
          send_at: string
          sent_at?: string | null
          status?: string
          step: string
        }
        Update: {
          attempts?: number
          error?: string | null
          guest_id?: string
          id?: string
          org_id?: string
          send_at?: string
          sent_at?: string | null
          status?: string
          step?: string
        }
        Relationships: [
          {
            foreignKeyName: "podcast_messages_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "podcast_guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "podcast_messages_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          active: boolean
          created_at: string
          delivery_weeks: number
          description: string | null
          duration_months: number
          hours_per_unit: number
          id: string
          kind: Database["p360"]["Enums"]["deal_kind"]
          name: string
          org_id: string
          position: number
          price: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          delivery_weeks?: number
          description?: string | null
          duration_months?: number
          hours_per_unit?: number
          id?: string
          kind?: Database["p360"]["Enums"]["deal_kind"]
          name: string
          org_id: string
          position?: number
          price?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          delivery_weeks?: number
          description?: string | null
          duration_months?: number
          hours_per_unit?: number
          id?: string
          kind?: Database["p360"]["Enums"]["deal_kind"]
          name?: string
          org_id?: string
          position?: number
          price?: number
        }
        Relationships: [
          {
            foreignKeyName: "products_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
        }
        Relationships: []
      }
      proposals: {
        Row: {
          accent: string
          accepted_at: string | null
          accepted_name: string | null
          context: string | null
          created_at: string
          deal_id: string
          first_viewed_at: string | null
          id: string
          intro: string | null
          items: NonNullable<Json>
          last_viewed_at: string | null
          next_steps: string | null
          number: string
          objectives: string | null
          org_id: string
          paid_amount: number | null
          paid_at: string | null
          payment_claimed_at: string | null
          payment_claimed_method: string | null
          payment_ref: string | null
          pdf_path: string | null
          phases: NonNullable<Json>
          public_token: string
          recurring: boolean
          show_about: boolean
          status: Database["p360"]["Enums"]["proposal_status"]
          terms: string | null
          title: string | null
          total: number
          updated_at: string
          valid_until: string | null
          vat_rate: number
          views: number
        }
        ComputedFields: never
        Insert: {
          accent?: string
          accepted_at?: string | null
          accepted_name?: string | null
          context?: string | null
          created_at?: string
          deal_id: string
          first_viewed_at?: string | null
          id?: string
          intro?: string | null
          items?: NonNullable<Json>
          last_viewed_at?: string | null
          next_steps?: string | null
          number: string
          objectives?: string | null
          org_id: string
          paid_amount?: number | null
          paid_at?: string | null
          payment_claimed_at?: string | null
          payment_claimed_method?: string | null
          payment_ref?: string | null
          pdf_path?: string | null
          phases?: NonNullable<Json>
          public_token?: string
          recurring?: boolean
          show_about?: boolean
          status?: Database["p360"]["Enums"]["proposal_status"]
          terms?: string | null
          title?: string | null
          total?: number
          updated_at?: string
          valid_until?: string | null
          vat_rate?: number
          views?: number
        }
        Update: {
          accent?: string
          accepted_at?: string | null
          accepted_name?: string | null
          context?: string | null
          created_at?: string
          deal_id?: string
          first_viewed_at?: string | null
          id?: string
          intro?: string | null
          items?: NonNullable<Json>
          last_viewed_at?: string | null
          next_steps?: string | null
          number?: string
          objectives?: string | null
          org_id?: string
          paid_amount?: number | null
          paid_at?: string | null
          payment_claimed_at?: string | null
          payment_claimed_method?: string | null
          payment_ref?: string | null
          pdf_path?: string | null
          phases?: NonNullable<Json>
          public_token?: string
          recurring?: boolean
          show_about?: boolean
          status?: Database["p360"]["Enums"]["proposal_status"]
          terms?: string | null
          title?: string | null
          total?: number
          updated_at?: string
          valid_until?: string | null
          vat_rate?: number
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "proposals_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposals_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposals_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      receivables: {
        Row: {
          amount: number
          created_at: string
          deal_id: string | null
          description: string
          due_date: string
          id: string
          org_id: string
          owner_id: string | null
          received_at: string | null
          recurring_id: string | null
          scope: Database["p360"]["Enums"]["fin_scope"]
          status: string
          transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          deal_id?: string | null
          description: string
          due_date: string
          id?: string
          org_id: string
          owner_id?: string | null
          received_at?: string | null
          recurring_id?: string | null
          scope?: Database["p360"]["Enums"]["fin_scope"]
          status?: string
          transaction_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          deal_id?: string | null
          description?: string
          due_date?: string
          id?: string
          org_id?: string
          owner_id?: string | null
          received_at?: string | null
          recurring_id?: string | null
          scope?: Database["p360"]["Enums"]["fin_scope"]
          status?: string
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "receivables_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivables_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivables_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivables_recurring_id_fkey"
            columns: ["recurring_id"]
            isOneToOne: false
            referencedRelation: "recurring"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receivables_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring: {
        Row: {
          account_id: string | null
          active: boolean
          amount: number
          category_id: string | null
          created_at: string
          day_of_month: number
          deal_id: string | null
          description: string
          ends_on: string | null
          id: string
          org_id: string
          owner_id: string
          scope: Database["p360"]["Enums"]["fin_scope"]
          starts_on: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          active?: boolean
          amount: number
          category_id?: string | null
          created_at?: string
          day_of_month?: number
          deal_id?: string | null
          description: string
          ends_on?: string | null
          id?: string
          org_id: string
          owner_id?: string
          scope: Database["p360"]["Enums"]["fin_scope"]
          starts_on?: string
        }
        Update: {
          account_id?: string | null
          active?: boolean
          amount?: number
          category_id?: string | null
          created_at?: string
          day_of_month?: number
          deal_id?: string | null
          description?: string
          ends_on?: string | null
          id?: string
          org_id?: string
          owner_id?: string
          scope?: Database["p360"]["Enums"]["fin_scope"]
          starts_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "recurring_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_deal_fk"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_deal_fk"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      rule_log: {
        Row: {
          at: string
          deal_id: string
          rule_id: string
        }
        ComputedFields: never
        Insert: {
          at?: string
          deal_id: string
          rule_id: string
        }
        Update: {
          at?: string
          deal_id?: string
          rule_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rule_log_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rule_log_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rule_log_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "automation_rules"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_views: {
        Row: {
          created_at: string
          id: string
          name: string
          org_id: string
          query: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          org_id: string
          query?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          org_id?: string
          query?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_views_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      sequence_steps: {
        Row: {
          body: string
          channel: string
          delay_days: number
          id: string
          org_id: string
          position: number
          sequence_id: string
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          channel: string
          delay_days?: number
          id?: string
          org_id: string
          position: number
          sequence_id: string
          subject?: string | null
        }
        Update: {
          body?: string
          channel?: string
          delay_days?: number
          id?: string
          org_id?: string
          position?: number
          sequence_id?: string
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sequence_steps_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sequence_steps_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      sequences: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          for_closed_deals: boolean
          id: string
          name: string
          org_id: string
          product_id: string | null
          stop_on_reply: boolean
          stop_on_stage_change: boolean
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          for_closed_deals?: boolean
          id?: string
          name: string
          org_id: string
          product_id?: string | null
          stop_on_reply?: boolean
          stop_on_stage_change?: boolean
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          for_closed_deals?: boolean
          id?: string
          name?: string
          org_id?: string
          product_id?: string | null
          stop_on_reply?: boolean
          stop_on_stage_change?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "sequences_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sequences_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      stages: {
        Row: {
          id: string
          is_lost: boolean
          is_won: boolean
          name: string
          org_id: string
          pipeline_id: string
          position: number
          probability: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_lost?: boolean
          is_won?: boolean
          name: string
          org_id: string
          pipeline_id: string
          position?: number
          probability?: number
        }
        Update: {
          id?: string
          is_lost?: boolean
          is_won?: boolean
          name?: string
          org_id?: string
          pipeline_id?: string
          position?: number
          probability?: number
        }
        Relationships: [
          {
            foreignKeyName: "stages_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stages_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_marks: {
        Row: {
          org_id: string
          owner_id: string
          pattern: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          org_id: string
          owner_id?: string
          pattern: string
          status: string
          updated_at?: string
        }
        Update: {
          org_id?: string
          owner_id?: string
          pattern?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_marks_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          created_at: string
          deal_id: string | null
          done: boolean
          done_at: string | null
          due_date: string | null
          gtask_id: string | null
          gtask_updated: string | null
          id: string
          key_result_id: string | null
          module: Database["p360"]["Enums"]["app_module"]
          notes: string | null
          org_id: string
          owner_id: string
          priority: number
          repeat: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deal_id?: string | null
          done?: boolean
          done_at?: string | null
          due_date?: string | null
          gtask_id?: string | null
          gtask_updated?: string | null
          id?: string
          key_result_id?: string | null
          module?: Database["p360"]["Enums"]["app_module"]
          notes?: string | null
          org_id: string
          owner_id?: string
          priority?: number
          repeat?: string | null
          title: string
        }
        Update: {
          created_at?: string
          deal_id?: string | null
          done?: boolean
          done_at?: string | null
          due_date?: string | null
          gtask_id?: string | null
          gtask_updated?: string | null
          id?: string
          key_result_id?: string | null
          module?: Database["p360"]["Enums"]["app_module"]
          notes?: string | null
          org_id?: string
          owner_id?: string
          priority?: number
          repeat?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_key_result_id_fkey"
            columns: ["key_result_id"]
            isOneToOne: false
            referencedRelation: "key_results"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_key_result_id_fkey"
            columns: ["key_result_id"]
            isOneToOne: false
            referencedRelation: "v_key_results"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      testimonials: {
        Row: {
          company: string | null
          contact_id: string | null
          created_at: string
          deal_id: string | null
          id: string
          name: string | null
          org_id: string
          permission: boolean
          rating: number | null
          role: string | null
          status: string
          submitted_at: string | null
          text: string | null
          token: string
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          contact_id?: string | null
          created_at?: string
          deal_id?: string | null
          id?: string
          name?: string | null
          org_id: string
          permission?: boolean
          rating?: number | null
          role?: string | null
          status?: string
          submitted_at?: string | null
          text?: string | null
          token?: string
        }
        Update: {
          company?: string | null
          contact_id?: string | null
          created_at?: string
          deal_id?: string | null
          id?: string
          name?: string | null
          org_id?: string
          permission?: boolean
          rating?: number | null
          role?: string | null
          status?: string
          submitted_at?: string | null
          text?: string | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "testimonials_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "testimonials_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "testimonials_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "testimonials_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          account_id: string
          ai_categorized: boolean
          amount: number
          category_id: string | null
          created_at: string
          date: string
          deal_id: string | null
          description: string
          external_id: string | null
          id: string
          is_transfer: boolean
          notes: string | null
          org_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          ai_categorized?: boolean
          amount: number
          category_id?: string | null
          created_at?: string
          date?: string
          deal_id?: string | null
          description: string
          external_id?: string | null
          id?: string
          is_transfer?: boolean
          notes?: string | null
          org_id: string
        }
        Update: {
          account_id?: string
          ai_categorized?: boolean
          amount?: number
          category_id?: string | null
          created_at?: string
          date?: string
          deal_id?: string | null
          description?: string
          external_id?: string | null
          id?: string
          is_transfer?: boolean
          notes?: string | null
          org_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_deal_fk"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_deal_fk"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "v_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_messages: {
        Row: {
          body: string
          chat_id: string
          contact_id: string | null
          created_at: string
          direction: string
          external_id: string | null
          id: string
          kind: string
          name: string | null
          org_id: string
          phone: string | null
          read_at: string | null
          sent_by: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string
          chat_id: string
          contact_id?: string | null
          created_at?: string
          direction: string
          external_id?: string | null
          id?: string
          kind?: string
          name?: string | null
          org_id: string
          phone?: string | null
          read_at?: string | null
          sent_by?: string | null
          status?: string | null
        }
        Update: {
          body?: string
          chat_id?: string
          contact_id?: string | null
          created_at?: string
          direction?: string
          external_id?: string | null
          id?: string
          kind?: string
          name?: string | null
          org_id?: string
          phone?: string | null
          read_at?: string | null
          sent_by?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wa_messages_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wa_messages_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_reviews: {
        Row: {
          ai_text: string | null
          created_at: string
          data: NonNullable<Json>
          id: string
          notes: string | null
          org_id: string
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          ai_text?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          notes?: string | null
          org_id: string
          user_id?: string
          week_start: string
        }
        Update: {
          ai_text?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          notes?: string | null
          org_id?: string
          user_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_reviews_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_account_balances: {
        Row: {
          balance: number | null
          bank: string | null
          id: string | null
          name: string | null
          opening_balance: number | null
          org_id: string | null
          owner_id: string | null
          scope: Database["p360"]["Enums"]["fin_scope"] | null
          type: Database["p360"]["Enums"]["account_type"] | null
        }
        ComputedFields: never
        Insert: {
          balance?: never
          bank?: string | null
          id?: string | null
          name?: string | null
          opening_balance?: number | null
          org_id?: string | null
          owner_id?: string | null
          scope?: Database["p360"]["Enums"]["fin_scope"] | null
          type?: Database["p360"]["Enums"]["account_type"] | null
        }
        Update: {
          balance?: never
          bank?: string | null
          id?: string | null
          name?: string | null
          opening_balance?: number | null
          org_id?: string | null
          owner_id?: string | null
          scope?: Database["p360"]["Enums"]["fin_scope"] | null
          type?: Database["p360"]["Enums"]["account_type"] | null
        }
        Relationships: [
          {
            foreignKeyName: "accounts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      v_deals: {
        Row: {
          ai_brief: Json | null
          company_id: string | null
          company_name: string | null
          contact_email: string | null
          contact_id: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string | null
          delivery_end: string | null
          duration_months: number | null
          eff_probability: number | null
          expected_close: string | null
          id: string | null
          is_cooling: boolean | null
          kind: Database["p360"]["Enums"]["deal_kind"] | null
          last_activity_at: string | null
          lost_reason: string | null
          org_id: string | null
          owner_id: string | null
          pipeline_id: string | null
          probability: number | null
          product_hours: number | null
          product_id: string | null
          product_name: string | null
          quantity: number | null
          referred_by: string | null
          referred_by_name: string | null
          source: string | null
          stage_id: string | null
          stage_name: string | null
          stage_position: number | null
          status: Database["p360"]["Enums"]["deal_status"] | null
          title: string | null
          total_value: number | null
          value: number | null
          weighted_value: number | null
          won_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "deals_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "stages"
            referencedColumns: ["id"]
          },
        ]
      }
      v_debts: {
        Row: {
          account_id: string | null
          archived: boolean | null
          balance_start: number | null
          category_id: string | null
          created_at: string | null
          day_of_month: number | null
          end_date: string | null
          expected_paid: number | null
          id: string | null
          kind: string | null
          lender: string | null
          monthly_payment: number | null
          months_left: number | null
          name: string | null
          notes: string | null
          org_id: string | null
          owner_id: string | null
          paid: number | null
          paid_this_month: boolean | null
          progress: number | null
          projected_end: string | null
          recurring_id: string | null
          remaining: number | null
          scope: Database["p360"]["Enums"]["fin_scope"] | null
          start_date: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "debts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "v_account_balances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "debts_recurring_id_fkey"
            columns: ["recurring_id"]
            isOneToOne: false
            referencedRelation: "recurring"
            referencedColumns: ["id"]
          },
        ]
      }
      v_key_results: {
        Row: {
          computed_value: number | null
          created_at: string | null
          current_value: number | null
          goal_id: string | null
          id: string | null
          label: string | null
          org_id: string | null
          position: number | null
          source: Database["p360"]["Enums"]["kr_source"] | null
          source_config: Json | null
          start_value: number | null
          target_value: number | null
          unit: string | null
        }
        ComputedFields: never
        Insert: {
          computed_value?: never
          created_at?: string | null
          current_value?: number | null
          goal_id?: string | null
          id?: string | null
          label?: string | null
          org_id?: string | null
          position?: number | null
          source?: Database["p360"]["Enums"]["kr_source"] | null
          source_config?: Json | null
          start_value?: number | null
          target_value?: number | null
          unit?: string | null
        }
        Update: {
          computed_value?: never
          created_at?: string | null
          current_value?: number | null
          goal_id?: string | null
          id?: string | null
          label?: string | null
          org_id?: string | null
          position?: number | null
          source?: Database["p360"]["Enums"]["kr_source"] | null
          source_config?: Json | null
          start_value?: number | null
          target_value?: number | null
          unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "key_results_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "key_results_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      v_wa_chats: {
        Row: {
          chat_id: string | null
          contact_id: string | null
          last_at: string | null
          last_body: string | null
          last_direction: string | null
          name: string | null
          org_id: string | null
          phone: string | null
          unread: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "wa_messages_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      account_readable: { Args: { p_account: string }; Returns: boolean }
      account_writable: { Args: { p_account: string }; Returns: boolean }
      add_member_by_email: {
        Args: {
          p_crm?: Database["p360"]["Enums"]["access_level"]
          p_email: string
          p_finance?: Database["p360"]["Enums"]["access_level"]
          p_goals?: Database["p360"]["Enums"]["access_level"]
          p_org: string
          p_role?: Database["p360"]["Enums"]["member_role"]
        }
        Returns: string
      }
      apply_referral: { Args: { p_rid: string }; Returns: undefined }
      apply_rule: {
        Args: {
          p_deal: string
          r: Omit<
            Database["p360"]["Tables"]["automation_rules"]["Row"],
            Database["p360"]["Tables"]["automation_rules"]["ComputedFields"]
          >
        }
        Returns: undefined
      }
      calendar_job: { Args: { p_secret: string }; Returns: Json }
      calendar_save: {
        Args: {
          p_busy: Json
          p_created: Json
          p_deleted: string[]
          p_error: string
          p_secret: string
        }
        Returns: undefined
      }
      can_read: {
        Args: {
          p_module: Database["p360"]["Enums"]["app_module"]
          p_org: string
        }
        Returns: boolean
      }
      can_write: {
        Args: {
          p_module: Database["p360"]["Enums"]["app_module"]
          p_org: string
        }
        Returns: boolean
      }
      contact_ref_code: { Args: { p_contact: string }; Returns: string }
      create_organization: { Args: { p_name: string }; Returns: string }
      daily_digest: { Args: { p_secret: string }; Returns: Json }
      enroll_contact: {
        Args: { p_contact: string; p_deal?: string; p_sequence: string }
        Returns: string
      }
      ensure_profile: { Args: { p_name?: string }; Returns: undefined }
      generate_internal_secret: { Args: { p_org: string }; Returns: string }
      internal_secret_matches: {
        Args: { p_org: string; p_secret: string }
        Returns: boolean
      }
      is_member: { Args: { p_org: string }; Returns: boolean }
      is_org_admin: { Args: { p_org: string }; Returns: boolean }
      list_members: {
        Args: { p_org: string }
        Returns: {
          email: string
          full_name: string
          perm_crm: Database["p360"]["Enums"]["access_level"]
          perm_finance: Database["p360"]["Enums"]["access_level"]
          perm_goals: Database["p360"]["Enums"]["access_level"]
          role: Database["p360"]["Enums"]["member_role"]
          user_id: string
        }[]
      }
      mcp_call: {
        Args: { p_args?: Json; p_token: string; p_tool: string }
        Returns: Json
      }
      module_access: {
        Args: {
          p_module: Database["p360"]["Enums"]["app_module"]
          p_org: string
        }
        Returns: Database["p360"]["Enums"]["access_level"]
      }
      org_of_secret: { Args: { p_secret: string }; Returns: string }
      org_vat: { Args: { p_org: string }; Returns: number }
      owner_alert_email: { Args: { p_org: string }; Returns: string }
      podcast_claim_due: {
        Args: { p_limit?: number; p_secret: string }
        Returns: Json
      }
      podcast_result: {
        Args: { p_error?: string; p_id: string; p_secret: string }
        Returns: undefined
      }
      proposal_mark_paid: {
        Args: {
          p_amount: number
          p_ref: string
          p_secret: string
          p_token: string
        }
        Returns: string
      }
      public_book: {
        Args: {
          p_base: string
          p_email: string
          p_honeypot: string
          p_name: string
          p_notes: string
          p_org: string
          p_phone: string
          p_rid: string
          p_start: string
        }
        Returns: string
      }
      public_booking_after: { Args: { p_id: string }; Returns: Json }
      public_booking_cancel: { Args: { p_id: string }; Returns: undefined }
      public_booking_get: { Args: { p_id: string }; Returns: Json }
      public_booking_info: { Args: { p_org: string }; Returns: Json }
      public_domain_path: {
        Args: { p_host: string; p_path: string }
        Returns: string
      }
      public_domain_quiz: { Args: { p_host: string }; Returns: string }
      public_domain_route: { Args: { p_host: string }; Returns: string }
      public_ebook: { Args: { p_rid: string }; Returns: Json }
      public_event: { Args: { p_org: string; p_slug: string }; Returns: Json }
      public_event_after: { Args: { p_id: string }; Returns: Json }
      public_event_register: {
        Args: {
          p_consent: boolean
          p_email: string
          p_honeypot: string
          p_name: string
          p_org: string
          p_phone: string
          p_slug: string
          p_utm?: Json
        }
        Returns: string
      }
      public_event_registration: { Args: { p_id: string }; Returns: Json }
      public_form_info: { Args: { p_slug: string }; Returns: Json }
      public_lead: {
        Args: {
          p_email: string
          p_honeypot: string
          p_interest: string
          p_message: string
          p_name: string
          p_phone: string
          p_slug: string
          p_source: string
        }
        Returns: string
      }
      public_lead_consent: {
        Args: { p_consent: boolean; p_email: string; p_slug: string }
        Returns: undefined
      }
      public_magnet: {
        Args: {
          p_channel?: string
          p_org: string
          p_slug: string
          p_variant?: string
        }
        Returns: Json
      }
      public_magnet_after: {
        Args: { p_mail?: boolean; p_rid: string; p_send?: boolean }
        Returns: Json
      }
      public_magnet_canonical: {
        Args: { p_org: string; p_slug: string }
        Returns: string
      }
      public_magnet_guide_mail: { Args: { p_rid: string }; Returns: Json }
      public_magnet_mail_failed: {
        Args: { p_error: string; p_outbox: string; p_rid: string }
        Returns: undefined
      }
      public_magnet_peek: {
        Args: { p_org: string; p_slug: string }
        Returns: Json
      }
      public_magnet_recent: {
        Args: { p_email: string; p_org: string; p_slug: string }
        Returns: string
      }
      public_magnet_result: { Args: { p_rid: string }; Returns: Json }
      public_magnet_submit: {
        Args: {
          p_answers: Json
          p_area?: string
          p_base: string
          p_company?: string
          p_consent: boolean
          p_email: string
          p_honeypot: string
          p_name: string
          p_org: string
          p_phone: string
          p_scores: Json
          p_slug: string
          p_total: number
          p_utm?: Json
          p_weakest: string
        }
        Returns: string
      }
      public_magnet_variant_of: { Args: { p_rid: string }; Returns: Json }
      public_magnet_wa: { Args: { p_rid: string }; Returns: Json }
      public_magnet_wa_result: {
        Args: { p_error?: string; p_outbox: string; p_rid: string }
        Returns: undefined
      }
      public_proposal: {
        Args: { p_count?: boolean; p_token: string }
        Returns: Json
      }
      public_proposal_accept: {
        Args: { p_name: string; p_token: string }
        Returns: string
      }
      public_proposal_claim_paid: {
        Args: { p_method: string; p_token: string }
        Returns: undefined
      }
      public_testimonial: { Args: { p_token: string }; Returns: Json }
      public_testimonial_submit: {
        Args: {
          p_company: string
          p_name: string
          p_permission: boolean
          p_rating: number
          p_role: string
          p_text: string
          p_token: string
        }
        Returns: boolean
      }
      public_variant_stats: { Args: { p_magnet: string }; Returns: Json }
      render_template: {
        Args: { p_contact: string; p_deal: string; p_text: string }
        Returns: string
      }
      response_utm: { Args: { a: Json }; Returns: Json }
      run_automations: { Args: { p_org: string }; Returns: Json }
      sender_of: {
        Args: {
          o: Omit<
            Database["p360"]["Tables"]["organizations"]["Row"],
            Database["p360"]["Tables"]["organizations"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      stale_leads: { Args: { p_secret: string }; Returns: Json }
      sync_receivables: { Args: { p_org: string }; Returns: undefined }
      track_email: {
        Args: { p_outbox: string; p_type: string }
        Returns: undefined
      }
      unsubscribe: { Args: { p_outbox: string }; Returns: string }
      variant_report: { Args: { p_secret: string }; Returns: Json }
      wa_bookings_claim: {
        Args: { p_booking?: string; p_secret: string }
        Returns: Json
      }
      wa_contact_for: {
        Args: { p_org: string; p_phone: string }
        Returns: string
      }
      wa_guides_due: {
        Args: { p_limit?: number; p_secret: string }
        Returns: Json
      }
      wa_health: { Args: { p_ok: boolean; p_secret: string }; Returns: Json }
      wa_inbound: {
        Args: { p_data: Json; p_event: string; p_secret: string }
        Returns: Json
      }
      wa_log: {
        Args: {
          p_body: string
          p_contact: string
          p_deal: string
          p_error?: string
          p_secret: string
          p_summary: string
          p_to: string
        }
        Returns: undefined
      }
      wa_outbox_claim: {
        Args: { p_limit?: number; p_secret: string }
        Returns: Json
      }
      wa_outbox_result: {
        Args: { p_error?: string; p_outbox: string; p_secret: string }
        Returns: undefined
      }
    }
    Enums: {
      access_level: "none" | "read" | "write"
      account_type:
        | "checking"
        | "savings"
        | "investment"
        | "credit_card"
        | "loan"
        | "cash"
      activity_type: "note" | "call" | "email" | "meeting" | "task"
      app_module: "goals" | "finance" | "crm"
      cat_kind: "income" | "expense" | "transfer"
      deal_kind: "retainer" | "one_off"
      deal_status: "open" | "won" | "lost"
      fin_scope: "personal" | "business"
      goal_horizon: "vision" | "year" | "quarter" | "month"
      goal_status: "active" | "done" | "paused" | "dropped"
      kr_source:
        | "manual"
        | "finance_income"
        | "finance_savings"
        | "crm_mrr"
        | "crm_won_value"
        | "crm_won_count"
        | "habit"
        | "crm_product_units"
      member_role: "owner" | "admin" | "member"
      proposal_status: "draft" | "sent" | "accepted" | "rejected"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  p360: {
    Enums: {
      access_level: ["none", "read", "write"],
      account_type: [
        "checking",
        "savings",
        "investment",
        "credit_card",
        "loan",
        "cash",
      ],
      activity_type: ["note", "call", "email", "meeting", "task"],
      app_module: ["goals", "finance", "crm"],
      cat_kind: ["income", "expense", "transfer"],
      deal_kind: ["retainer", "one_off"],
      deal_status: ["open", "won", "lost"],
      fin_scope: ["personal", "business"],
      goal_horizon: ["vision", "year", "quarter", "month"],
      goal_status: ["active", "done", "paused", "dropped"],
      kr_source: [
        "manual",
        "finance_income",
        "finance_savings",
        "crm_mrr",
        "crm_won_value",
        "crm_won_count",
        "habit",
        "crm_product_units",
      ],
      member_role: ["owner", "admin", "member"],
      proposal_status: ["draft", "sent", "accepted", "rejected"],
    },
  },
} as const
