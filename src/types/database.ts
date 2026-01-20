export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      links: {
        Row: {
          id: string;
          user_id: string;
          short_code: string;
          original_url: string;
          platform: string | null;
          title: string | null;
          is_active: boolean;
          click_count: number;
          created_at: string;
          updated_at: string;
          expires_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          short_code: string;
          original_url: string;
          platform?: string | null;
          title?: string | null;
          is_active?: boolean;
          click_count?: number;
          created_at?: string;
          updated_at?: string;
          expires_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          short_code?: string;
          original_url?: string;
          platform?: string | null;
          title?: string | null;
          is_active?: boolean;
          click_count?: number;
          created_at?: string;
          updated_at?: string;
          expires_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "links_user_id_fkey";
            columns: ["user_id"];
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
      clicks: {
        Row: {
          id: string;
          link_id: string;
          clicked_at: string;
          user_agent: string | null;
          ip_country: string | null;
          ip_city: string | null;
          referrer: string | null;
          device_type: string | null;
          browser: string | null;
          os: string | null;
        };
        Insert: {
          id?: string;
          link_id: string;
          clicked_at?: string;
          user_agent?: string | null;
          ip_country?: string | null;
          ip_city?: string | null;
          referrer?: string | null;
          device_type?: string | null;
          browser?: string | null;
          os?: string | null;
        };
        Update: {
          id?: string;
          link_id?: string;
          clicked_at?: string;
          user_agent?: string | null;
          ip_country?: string | null;
          ip_city?: string | null;
          referrer?: string | null;
          device_type?: string | null;
          browser?: string | null;
          os?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "clicks_link_id_fkey";
            columns: ["link_id"];
            referencedRelation: "links";
            referencedColumns: ["id"];
          }
        ];
      };
      bio_pages: {
        Row: {
          id: string;
          user_id: string;
          username: string | null;
          display_name: string | null;
          bio: string | null;
          avatar_url: string | null;
          background_type: string;
          background_color: string;
          background_color_end: string | null;
          is_active: boolean;
          view_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          username?: string | null;
          display_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          background_type?: string;
          background_color?: string;
          background_color_end?: string | null;
          is_active?: boolean;
          view_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          username?: string | null;
          display_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          background_type?: string;
          background_color?: string;
          background_color_end?: string | null;
          is_active?: boolean;
          view_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bio_pages_user_id_fkey";
            columns: ["user_id"];
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
      bio_links: {
        Row: {
          id: string;
          bio_page_id: string;
          title: string;
          url: string;
          icon: string | null;
          position: number;
          is_active: boolean;
          click_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          bio_page_id: string;
          title: string;
          url: string;
          icon?: string | null;
          position?: number;
          is_active?: boolean;
          click_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          bio_page_id?: string;
          title?: string;
          url?: string;
          icon?: string | null;
          position?: number;
          is_active?: boolean;
          click_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bio_links_bio_page_id_fkey";
            columns: ["bio_page_id"];
            referencedRelation: "bio_pages";
            referencedColumns: ["id"];
          }
        ];
      };
      bio_link_clicks: {
        Row: {
          id: string;
          bio_link_id: string;
          clicked_at: string;
          user_agent: string | null;
          ip_country: string | null;
          ip_city: string | null;
          referrer: string | null;
          device_type: string | null;
          browser: string | null;
          os: string | null;
        };
        Insert: {
          id?: string;
          bio_link_id: string;
          clicked_at?: string;
          user_agent?: string | null;
          ip_country?: string | null;
          ip_city?: string | null;
          referrer?: string | null;
          device_type?: string | null;
          browser?: string | null;
          os?: string | null;
        };
        Update: {
          id?: string;
          bio_link_id?: string;
          clicked_at?: string;
          user_agent?: string | null;
          ip_country?: string | null;
          ip_city?: string | null;
          referrer?: string | null;
          device_type?: string | null;
          browser?: string | null;
          os?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "bio_link_clicks_bio_link_id_fkey";
            columns: ["bio_link_id"];
            referencedRelation: "bio_links";
            referencedColumns: ["id"];
          }
        ];
      };
      bio_social_links: {
        Row: {
          id: string;
          bio_page_id: string;
          platform: string;
          url: string;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          bio_page_id: string;
          platform: string;
          url: string;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          bio_page_id?: string;
          platform?: string;
          url?: string;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bio_social_links_bio_page_id_fkey";
            columns: ["bio_page_id"];
            referencedRelation: "bio_pages";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      generate_short_code: {
        Args: {
          length?: number;
        };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

// Convenience types for working with the database
export type User = Database["public"]["Tables"]["users"]["Row"];
export type UserInsert = Database["public"]["Tables"]["users"]["Insert"];
export type UserUpdate = Database["public"]["Tables"]["users"]["Update"];

export type Link = Database["public"]["Tables"]["links"]["Row"];
export type LinkInsert = Database["public"]["Tables"]["links"]["Insert"];
export type LinkUpdate = Database["public"]["Tables"]["links"]["Update"];

export type Click = Database["public"]["Tables"]["clicks"]["Row"];
export type ClickInsert = Database["public"]["Tables"]["clicks"]["Insert"];
export type ClickUpdate = Database["public"]["Tables"]["clicks"]["Update"];

export type BioPage = Database["public"]["Tables"]["bio_pages"]["Row"];
export type BioPageInsert = Database["public"]["Tables"]["bio_pages"]["Insert"];
export type BioPageUpdate = Database["public"]["Tables"]["bio_pages"]["Update"];

export type BioLink = Database["public"]["Tables"]["bio_links"]["Row"];
export type BioLinkInsert = Database["public"]["Tables"]["bio_links"]["Insert"];
export type BioLinkUpdate = Database["public"]["Tables"]["bio_links"]["Update"];

export type BioLinkClick = Database["public"]["Tables"]["bio_link_clicks"]["Row"];
export type BioLinkClickInsert = Database["public"]["Tables"]["bio_link_clicks"]["Insert"];
export type BioLinkClickUpdate = Database["public"]["Tables"]["bio_link_clicks"]["Update"];

export type BioSocialLink = Database["public"]["Tables"]["bio_social_links"]["Row"];
export type BioSocialLinkInsert = Database["public"]["Tables"]["bio_social_links"]["Insert"];
export type BioSocialLinkUpdate = Database["public"]["Tables"]["bio_social_links"]["Update"];

export type SocialPlatform =
  | "twitter"
  | "instagram"
  | "youtube"
  | "tiktok"
  | "linkedin"
  | "facebook"
  | "github"
  | "twitch"
  | "discord"
  | "spotify"
  | "snapchat"
  | "pinterest"
  | "telegram"
  | "whatsapp"
  | "email"
  | "website";

// Platform type for link detection
export type Platform =
  | "youtube"
  | "spotify"
  | "apple_music"
  | "soundcloud"
  | "tidal"
  | "amazon_music"
  | "deezer"
  | "instagram"
  | "tiktok"
  | "twitter"
  | "linkedin"
  | "facebook"
  | "telegram"
  | "discord"
  | "whatsapp"
  | "amazon"
  | "netflix"
  | "twitch"
  | "pinterest"
  | "snapchat"
  | "reddit"
  | "medium"
  | "substack"
  | "github"
  | "unknown";

// Device type for analytics
export type DeviceType = "mobile" | "tablet" | "desktop";
