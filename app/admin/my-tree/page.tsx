import { Button } from "@/components/ui/button";
// We assume these actions are now generalized and still work
import { getAllLinkForUser, getPreviewData } from "@/modules/links/actions"; 
import LinkForm from "@/modules/links/components/link-form";
import PreviewFrame from "@/modules/links/components/preview-frame";
import ShareMenu from "@/modules/links/components/share-menu";
import { getCurrentUsername } from "@/modules/profile/actions";
// Import the new dialog component
import NewCollectionDialog from "@/components/newCollection";
// Import new icons for the new features
import { Archive, Brush } from "lucide-react";
import Link from "next/link";

const Page = async () => {
  const profile = await getCurrentUsername();
  const links = await getAllLinkForUser();
  const previewData = await getPreviewData();

  // Safe mapping for LinkForm properties without any ts-ignore
  const formattedLinks = links.data?.map(l => ({
    id: l.id,
    title: l.title,
    url: l.url,
    description: l.description || "",
    clickCount: l.clickCount,
    createdAt: l.createdAt,
  })) || [];

  const socialLinks = profile?.socialLinks?.map((s) => ({
    id: s.id,
    platform: s.platform as "instagram" | "youtube" | "email",
    url: s.url,
  })) || [];

  return (
    <section className="flex flex-col gap-6 px-4 py-6 ">
      {/* Page header and Action bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full">
        {/* Left: Action Buttons (Design, Archive, Collection) */}
        <div className="flex flex-wrap items-center gap-3 mb-4 sm:mb-0">
          <Button
            variant="outline"
            size="default"
            className="gap-2 bg-transparent"
          >
            <Brush size={16} />
            Design
          </Button>

          {/* New Feature 1: View Archive (Correct admin archive page path) */}
          <Link href="/admin/archive" passHref>
            <Button variant="outline" size="default" className="gap-2 bg-transparent">
              <Archive size={16} />
              View Archive
            </Button>
          </Link>

          {/* New Feature 2: New Collection Dialog */}
          <NewCollectionDialog />
        </div>
        
        {/* Right: Share Menu */}
        <div className="flex flex-row justify-end items-center">
            <ShareMenu username={profile?.username || ""} />
        </div>
      </div>

      {/* Main Content - Form and Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start py-14">
        <div className="order-2 lg:order-1 border-r">
          <LinkForm
            username={profile?.username || ""}
            bio={profile?.bio || ""}
            link={formattedLinks}
            socialLinks={socialLinks}
          />
        </div>
        <div className="order-1 lg:order-2 lg:sticky lg:top-6">
          <PreviewFrame
            links={previewData.data.map((link) => ({
              id: link.id,
              title: link.title,
              url: link.url,
              clickCount: link.clickCount,
              createdAt: link.createdAt,
              description: link.description || undefined,
              user: {
                firstName: link.user?.firstName || undefined,
                lastName: link.user?.lastName || undefined,
                username: link.user?.username || undefined,
                bio: link.user?.bio || undefined,
                imageUrl: link.user?.imageUrl || undefined,
              }
            }))}
          />
        </div>
      </div>
    </section>
  );
};

export default Page;