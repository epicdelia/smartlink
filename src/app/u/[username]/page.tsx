import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { BioPage, BioLink, BioSocialLink } from "@/types/database";
import type { Metadata } from "next";
import { BioPageClient } from "./BioPageClient";

interface PageProps {
  params: Promise<{ username: string }>;
}

async function getBioPageData(username: string): Promise<{
  bioPage: BioPage;
  bioLinks: BioLink[];
  socialLinks: BioSocialLink[];
} | null> {
  const supabase = await createClient();

  // Get bio page by username
  const { data: bioPage, error: bioPageError } = await supabase
    .from("bio_pages")
    .select("*")
    .eq("username", username)
    .eq("is_active", true)
    .single();

  if (bioPageError || !bioPage) {
    return null;
  }

  // Get bio links
  const { data: bioLinks } = await supabase
    .from("bio_links")
    .select("*")
    .eq("bio_page_id", bioPage.id)
    .eq("is_active", true)
    .order("position", { ascending: true });

  // Get social links
  const { data: socialLinks } = await supabase
    .from("bio_social_links")
    .select("*")
    .eq("bio_page_id", bioPage.id)
    .order("position", { ascending: true });

  // Increment view count asynchronously (don't block page load)
  supabase
    .from("bio_pages")
    .update({ view_count: bioPage.view_count + 1 })
    .eq("id", bioPage.id)
    .then(() => {});

  return {
    bioPage,
    bioLinks: bioLinks || [],
    socialLinks: socialLinks || [],
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const data = await getBioPageData(username);

  if (!data) {
    return {
      title: "Not Found",
    };
  }

  const { bioPage } = data;
  const title = bioPage.display_name || `@${username}`;
  const description = bioPage.bio || `Check out ${title}'s links`;

  return {
    title: `${title} | SmartLink`,
    description,
    openGraph: {
      title: `${title} | SmartLink`,
      description,
      type: "profile",
      images: bioPage.avatar_url ? [bioPage.avatar_url] : undefined,
    },
    twitter: {
      card: "summary",
      title: `${title} | SmartLink`,
      description,
      images: bioPage.avatar_url ? [bioPage.avatar_url] : undefined,
    },
  };
}

export default async function BioPageRoute({ params }: PageProps) {
  const { username } = await params;
  const data = await getBioPageData(username);

  if (!data) {
    notFound();
  }

  return (
    <BioPageClient
      bioPage={data.bioPage}
      bioLinks={data.bioLinks}
      socialLinks={data.socialLinks}
    />
  );
}
