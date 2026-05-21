"use client";

// Assuming you have shadcn/ui components configured
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FolderPlus, Plus, Loader2 } from "lucide-react";
import { useState } from "react";
import { createCollectionByUser } from "@/modules/links/actions";
import { toast } from "sonner";

// This is the component that will be imported into the main links page.
const NewCollectionDialog = () => {
    const [collectionName, setCollectionName] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [isPending, setIsPending] = useState(false);

    // Call server action for handling the collection creation
    const handleCreateCollection = async () => {
        if (!collectionName.trim()) return;
        
        setIsPending(true);
        try {
            const result = await createCollectionByUser({ name: collectionName.trim() });
            
            if (result.success) {
                toast.success(result.message);
                setCollectionName("");
                setIsOpen(false);
            } else {
                toast.error(result.error || "Failed to create collection.");
            }
        } catch (error) {
            console.error("Error creating collection:", error);
            toast.error("An unexpected error occurred. Please try again.");
        } finally {
            setIsPending(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="default" size="default" className="gap-2 bg-green-600 hover:bg-green-700 text-white">
                    <FolderPlus size={16} />
                    New Collection
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Create New Collection</DialogTitle>
                    <DialogDescription>
                        Give your new collection a unique name. You can group related tree bio-profiles here.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="collectionName" className="text-right">
                            Name
                        </Label>
                        <Input
                            id="collectionName"
                            value={collectionName}
                            onChange={(e) => setCollectionName(e.target.value)}
                            placeholder="e.g., Tropical Species"
                            className="col-span-3"
                            disabled={isPending}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button 
                        type="submit" 
                        onClick={handleCreateCollection} 
                        disabled={!collectionName.trim() || isPending}
                        className="gap-2"
                    >
                        {isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Plus size={16} />
                        )}
                        {isPending ? "Creating..." : "Create Collection"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default NewCollectionDialog;