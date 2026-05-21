"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Undo2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

// Assuming these actions are implemented in modules/links/actions/index.ts
import { restoreLink, deleteLink } from "@/modules/links/actions"; 

interface ArchiveItemActionsProps {
    linkId: string;
}

const ArchiveItemActions: React.FC<ArchiveItemActionsProps> = ({ linkId }) => {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const { toast } = useToast();

    // --- Action Handlers ---

    const handleRestore = () => {
        startTransition(async () => {
            const result = await restoreLink(linkId);

            if (result.success) {
                toast({
                    title: "Restored!",
                    description: "The tree bio-profile has been moved back to your active list.",
                });
                // Refresh the current page to update the list of archived links
                router.refresh();
            } else {
                toast({
                    title: "Restore Failed",
                    description: result.error || "Could not restore the link. Try again.",
                    variant: "destructive",
                });
            }
        });
    };

    const handleDelete = () => {
        startTransition(async () => {
            const result = await deleteLink(linkId);

            if (result.success) {
                toast({
                    title: "Deleted!",
                    description: "The tree bio-profile was permanently removed.",
                });
                // Refresh the current page to update the list of archived links
                router.refresh();
            } else {
                toast({
                    title: "Deletion Failed",
                    description: result.error || "Could not permanently delete the link. Try again.",
                    variant: "destructive",
                });
            }
        });
    };


    return (
        <div className="flex gap-2">
            {/* Restore Button */}
            <Button
                variant="outline"
                size="sm"
                className="gap-1 text-primary hover:text-primary/90"
                onClick={handleRestore}
                disabled={isPending}
            >
                {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                    <Undo2 size={16} />
                )}
                Restore
            </Button>

            {/* Delete Confirmation Dialog */}
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 text-destructive hover:bg-destructive/10"
                        disabled={isPending}
                    >
                        <Trash2 size={16} />
                        Delete
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the tree bio-profile and all associated analytics data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                            onClick={handleDelete}
                            disabled={isPending}
                            className="bg-destructive hover:bg-destructive/90"
                        >
                            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Yes, delete permanently
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default ArchiveItemActions;