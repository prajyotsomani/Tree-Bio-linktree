import { Button } from "@/components/ui/button";
import { getArchivedLinksForUser } from "@/modules/links/actions"; 
import { getCurrentUsername } from "@/modules/profile/actions";
import { ArrowLeft, XCircle } from "lucide-react";
import Link from "next/link";
// Import the new client component for interactive buttons
import ArchiveItemActions from "@/components/archiveaction"; 

const Page = async () => {
  const profile = await getCurrentUsername();
  const response = await getArchivedLinksForUser(); // Fetch actual archived data from database
  const archivedLinks = response.success ? response.data : [];

  return (
    <section className="flex flex-col gap-8 px-4 py-8 max-w-4xl mx-auto">
      
      {/* Header and Back Button */}
      <div className="flex items-center justify-between border-b pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50 flex items-center gap-3">
            <Link href="/my-tree">
                <Button variant="ghost" size="icon" title="Go back to My Tree">
                    <ArrowLeft className="h-6 w-6" />
                </Button>
            </Link>
            Archived Tree Profiles
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
            Inactive profiles for {profile?.username || "your account"}
        </p>
      </div>

      {/* Archive List */}
      <div className="flex flex-col gap-4">
        {archivedLinks.length > 0 ? (
          archivedLinks.map((link) => (
            <div 
              key={link.id} 
              className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border rounded-lg shadow-sm bg-white dark:bg-gray-800 transition-shadow hover:shadow-md"
            >
              {/* Profile Info */}
              <div className="mb-3 sm:mb-0">
                <p className="text-lg font-semibold truncate max-w-xs sm:max-w-md">
                    {link.title}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Archived: {new Date(link.updatedAt).toLocaleDateString()}
                </p>
              </div>

              {/* Actions (Restore and Delete) */}
              <ArchiveItemActions linkId={link.id} />
              
            </div>
          ))
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900">
            <XCircle className="h-10 w-10 text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Archived Profiles Found</h2>
            <p className="text-center text-gray-500">
                When you archive a tree profile, it will appear here.
            </p>
            <Link href="/my-tree" className="mt-4">
                <Button>
                    Go Back to My Tree
                </Button>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default Page;