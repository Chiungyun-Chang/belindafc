import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Image as ImageIcon, LogOut } from "lucide-react";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { usePaintings, Painting } from "@/hooks/usePaintings";
import { useExhibitions, Exhibition } from "@/hooks/useExhibitions";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import PaintingForm, { PaintingFormData } from "@/components/admin/PaintingForm";
import ExhibitionForm, { ExhibitionFormData } from "@/components/admin/ExhibitionForm";
import AboutForm, { AboutFormData } from "@/components/admin/AboutForm";
import AdminLogin from "@/components/admin/AdminLogin";
import { useAbout } from "@/hooks/useAbout";
import type { User } from "@supabase/supabase-js";

const Admin = () => {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const { data: paintings, isLoading: paintingsLoading } = usePaintings();
    const { data: exhibitions, isLoading: exhibitionsLoading } = useExhibitions();
    const { data: about, isLoading: aboutLoading } = useAbout();

    // Auth state
    const [user, setUser] = useState<User | null>(null);
    const [authLoading, setAuthLoading] = useState(true);

    // Check auth on mount
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
            setAuthLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    // Modal states
    const [paintingDialogOpen, setPaintingDialogOpen] = useState(false);
    const [exhibitionDialogOpen, setExhibitionDialogOpen] = useState(false);
    const [selectedPainting, setSelectedPainting] = useState<Painting | null>(null);
    const [selectedExhibition, setSelectedExhibition] = useState<Exhibition | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Delete confirmation states
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<{
        type: "painting" | "exhibition";
        id: string;
        title: string;
    } | null>(null);

    // Logout handler
    const handleLogout = async () => {
        await supabase.auth.signOut();
        toast({ title: "Logged out successfully" });
    };

    // Show loading while checking auth
    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Loading...</p>
            </div>
        );
    }

    // Show login if not authenticated
    if (!user) {
        return <AdminLogin onLoginSuccess={() => { }} />;
    }

    // Painting handlers
    const handleAddPainting = () => {
        setSelectedPainting(null);
        setPaintingDialogOpen(true);
    };

    const handleEditPainting = (painting: Painting) => {
        setSelectedPainting(painting);
        setPaintingDialogOpen(true);
    };

    const handlePaintingSubmit = async (data: PaintingFormData) => {
        setIsSubmitting(true);
        try {
            if (selectedPainting) {
                // Update existing painting
                const { error } = await supabase
                    .from("paintings")
                    .update({
                        title: data.title,
                        title_tw: data.title_tw || null,
                        description: data.description || null,
                        description_tw: data.description_tw || null,
                        medium: data.medium || null,
                        medium_tw: data.medium_tw || null,
                        dimensions: data.dimensions || null,
                        year: data.year,
                        image_url: data.image_url,
                        category: data.category || null,
                        is_featured: data.is_featured,
                        updated_at: new Date().toISOString(),
                    })
                    .eq("id", selectedPainting.id);

                if (error) throw error;
                toast({ title: "Painting updated successfully" });
            } else {
                // Create new painting
                const { error } = await supabase.from("paintings").insert({
                    title: data.title,
                    title_tw: data.title_tw || null,
                    description: data.description || null,
                    description_tw: data.description_tw || null,
                    medium: data.medium || null,
                    medium_tw: data.medium_tw || null,
                    dimensions: data.dimensions || null,
                    year: data.year,
                    image_url: data.image_url,
                    category: data.category || null,
                    is_featured: data.is_featured,
                });

                if (error) throw error;
                toast({ title: "Painting added successfully" });
            }

            queryClient.invalidateQueries({ queryKey: ["paintings"] });
            setPaintingDialogOpen(false);
        } catch (error: any) {
            console.error("Error saving painting:", error);
            const errorMessage = error?.message || error?.toString() || "Unknown error";
            toast({
                title: "Error",
                description: `Failed to save painting: ${errorMessage}`,
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Exhibition handlers
    const handleAddExhibition = () => {
        setSelectedExhibition(null);
        setExhibitionDialogOpen(true);
    };

    const handleEditExhibition = (exhibition: Exhibition) => {
        setSelectedExhibition(exhibition);
        setExhibitionDialogOpen(true);
    };

    const handleExhibitionSubmit = async (data: ExhibitionFormData) => {
        setIsSubmitting(true);
        try {
            let exhibitionId = selectedExhibition?.id;

            if (selectedExhibition) {
                // Update existing exhibition
                const { error } = await supabase
                    .from("exhibitions")
                    .update({
                        title: data.title,
                        title_tw: data.title_tw || null,
                        description: data.description || null,
                        description_tw: data.description_tw || null,
                        venue: data.venue || null,
                        venue_tw: data.venue_tw || null,
                        location: data.location || null,
                        location_tw: data.location_tw || null,
                        start_date: data.start_date || null,
                        end_date: data.end_date || null,
                        poster_url: data.poster_url,
                        external_link: data.external_link || null,
                        country: data.country || "USA",
                        artworks_count: data.artworks_count || null,
                        updated_at: new Date().toISOString(),
                    })
                    .eq("id", selectedExhibition.id);

                if (error) throw error;
                toast({ title: "Exhibition details updated" });
            } else {
                // Create new exhibition
                const { data: newExhibition, error } = await supabase
                    .from("exhibitions")
                    .insert({
                        title: data.title,
                        title_tw: data.title_tw || null,
                        description: data.description || null,
                        description_tw: data.description_tw || null,
                        venue: data.venue || null,
                        venue_tw: data.venue_tw || null,
                        location: data.location || null,
                        location_tw: data.location_tw || null,
                        start_date: data.start_date || null,
                        end_date: data.end_date || null,
                        poster_url: data.poster_url,
                        external_link: data.external_link || null,
                        country: data.country || "USA",
                        artworks_count: data.artworks_count || null,
                    })
                    .select()
                    .single();

                if (error) throw error;
                exhibitionId = newExhibition.id;
                toast({ title: "Exhibition created successfully" });
            }

            // Sync Photos (Delete all -> Re-insert strategy)
            if (exhibitionId) {
                // 1. Delete existing photos
                const { error: deleteError } = await supabase
                    .from("exhibition_photos")
                    .delete()
                    .eq("exhibition_id", exhibitionId);

                if (deleteError) throw deleteError;

                // 2. Insert new photos
                if (data.photos.length > 0) {
                    const photosToInsert = data.photos.map((p, index) => ({
                        exhibition_id: exhibitionId,
                        image_url: p.image_url,
                        dimensions: p.dimensions || null,
                        sort_order: index
                    }));

                    const { error: insertError } = await supabase
                        .from("exhibition_photos")
                        .insert(photosToInsert);

                    if (insertError) throw insertError;
                }
            }

            queryClient.invalidateQueries({ queryKey: ["exhibitions"] });
            setExhibitionDialogOpen(false);
            toast({ title: "Exhibition saved successfully" });

        } catch (error: any) {
            console.error("Error saving exhibition:", error);
            toast({
                title: "Error",
                description: `Failed to save exhibition: ${error.message || "Unknown error"}`,
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // About handler
    const handleAboutSubmit = async (data: AboutFormData) => {
        setIsSubmitting(true);
        try {
            if (about) {
                // Update existing about
                const { error } = await supabase
                    .from("about")
                    .update({
                        bio: data.bio,
                        bio_tw: data.bio_tw || null,
                        artist_statement: data.artist_statement || null,
                        artist_statement_tw: data.artist_statement_tw || null,
                        profile_image_url: data.profile_image_url || null,
                        updated_at: new Date().toISOString(),
                    })
                    .eq("id", about.id);

                if (error) throw error;
                toast({ title: "About page updated successfully" });
            } else {
                // Create new about entry
                const { error } = await supabase.from("about").insert({
                    bio: data.bio,
                    bio_tw: data.bio_tw || null,
                    artist_statement: data.artist_statement || null,
                    artist_statement_tw: data.artist_statement_tw || null,
                    profile_image_url: data.profile_image_url || null,
                });

                if (error) throw error;
                toast({ title: "About page created successfully" });
            }

            queryClient.invalidateQueries({ queryKey: ["about"] });
        } catch (error: any) {
            console.error("Error saving about:", error);
            toast({
                title: "Error",
                description: `Failed to save about: ${error?.message || "Unknown error"}`,
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete handlers
    const handleDeleteClick = (
        type: "painting" | "exhibition",
        id: string,
        title: string
    ) => {
        setItemToDelete({ type, id, title });
        setDeleteDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!itemToDelete) return;

        try {
            const table = itemToDelete.type === "painting" ? "paintings" : "exhibitions";
            const { error } = await supabase.from(table).delete().eq("id", itemToDelete.id);

            if (error) throw error;

            toast({
                title: `${itemToDelete.type === "painting" ? "Painting" : "Exhibition"} deleted`,
            });

            queryClient.invalidateQueries({
                queryKey: [itemToDelete.type === "painting" ? "paintings" : "exhibitions"],
            });
        } catch (error) {
            console.error("Error deleting:", error);
            toast({
                title: "Error",
                description: "Failed to delete. Please try again.",
                variant: "destructive",
            });
        } finally {
            setDeleteDialogOpen(false);
            setItemToDelete(null);
        }
    };

    return (
        <MainLayout>
            <div className="max-w-5xl animate-fade-in">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="artwork-title text-5xl">Admin Dashboard</h1>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">{user.email}</span>
                        <Button variant="outline" size="sm" onClick={handleLogout}>
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </Button>
                    </div>
                </div>

                <Tabs defaultValue="paintings" className="w-full">
                    <TabsList className="mb-6">
                        <TabsTrigger value="paintings">Paintings</TabsTrigger>
                        <TabsTrigger value="exhibitions">Exhibitions</TabsTrigger>
                        <TabsTrigger value="about">About</TabsTrigger>
                    </TabsList>

                    {/* Paintings Tab */}
                    <TabsContent value="paintings">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-semibold">Manage Paintings</h2>
                            <Button onClick={handleAddPainting}>
                                <Plus className="w-4 h-4 mr-2" />
                                Add Painting
                            </Button>
                        </div>

                        {paintingsLoading ? (
                            <div className="text-muted-foreground">Loading...</div>
                        ) : paintings?.length === 0 ? (
                            <div className="text-muted-foreground text-center py-12">
                                No paintings yet. Add your first painting!
                            </div>
                        ) : (
                            <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
                                {paintings?.map((painting) => (
                                    <div
                                        key={painting.id}
                                        className="break-inside-avoid mb-4 bg-card rounded-lg border overflow-hidden group relative"
                                    >
                                        <div className="relative">
                                            {painting.image_url ? (
                                                <img
                                                    src={painting.image_url}
                                                    alt={painting.title}
                                                    className="w-full h-auto object-cover"
                                                />
                                            ) : (
                                                <div className="w-full aspect-[4/5] flex items-center justify-center bg-muted">
                                                    <ImageIcon className="w-8 h-8 text-muted-foreground" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-3">
                                            <h3 className="font-medium truncate">{painting.title}</h3>
                                            {painting.title_tw && <p className="text-xs text-muted-foreground font-songti">{painting.title_tw}</p>}
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {[painting.category, painting.year].filter(Boolean).join(" • ")}
                                            </p>
                                        </div>

                                        <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 p-1 rounded">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-white hover:text-white hover:bg-white/20"
                                                onClick={() => handleEditPainting(painting)}
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-white hover:text-white hover:bg-white/20"
                                                onClick={() =>
                                                    handleDeleteClick("painting", painting.id, painting.title)
                                                }
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    {/* Exhibitions Tab */}
                    <TabsContent value="exhibitions">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-semibold">Manage Exhibitions</h2>
                            <Button onClick={handleAddExhibition}>
                                <Plus className="w-4 h-4 mr-2" />
                                Add Exhibition
                            </Button>
                        </div>

                        {exhibitionsLoading ? (
                            <div className="text-muted-foreground">Loading...</div>
                        ) : exhibitions?.length === 0 ? (
                            <div className="text-muted-foreground text-center py-12">
                                No exhibitions yet. Add your first exhibition!
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {exhibitions?.map((exhibition) => (
                                    <div
                                        key={exhibition.id}
                                        className="flex items-center gap-4 p-4 bg-card rounded-lg border"
                                    >
                                        <div className="w-20 h-20 flex-shrink-0 rounded overflow-hidden bg-muted">
                                            {exhibition.poster_url ? (
                                                <img
                                                    src={exhibition.poster_url}
                                                    alt={exhibition.title}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <ImageIcon className="w-8 h-8 text-muted-foreground" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-medium truncate">{exhibition.title}</h3>
                                            <p className="text-sm text-muted-foreground">
                                                {exhibition.venue || "No venue"}
                                                {exhibition.start_date && ` • ${exhibition.start_date}`}
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => handleEditExhibition(exhibition)}
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() =>
                                                    handleDeleteClick("exhibition", exhibition.id, exhibition.title)
                                                }
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    {/* About Tab */}
                    <TabsContent value="about">
                        <div className="mb-6">
                            <h2 className="text-2xl font-semibold">Edit About Page</h2>
                            <p className="text-muted-foreground mt-2">Update your biography and artist statement</p>
                        </div>

                        {aboutLoading ? (
                            <div className="text-muted-foreground">Loading...</div>
                        ) : (
                            <AboutForm
                                about={about || null}
                                onSubmit={handleAboutSubmit}
                                isSubmitting={isSubmitting}
                            />
                        )}
                    </TabsContent>
                </Tabs>

                {/* Painting Dialog */}
                <Dialog open={paintingDialogOpen} onOpenChange={setPaintingDialogOpen}>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>
                                {selectedPainting ? "Edit Painting" : "Add New Painting"}
                            </DialogTitle>
                        </DialogHeader>
                        <PaintingForm
                            painting={selectedPainting}
                            onSubmit={handlePaintingSubmit}
                            onCancel={() => setPaintingDialogOpen(false)}
                            isSubmitting={isSubmitting}
                        />
                    </DialogContent>
                </Dialog>

                {/* Exhibition Dialog */}
                <Dialog open={exhibitionDialogOpen} onOpenChange={setExhibitionDialogOpen}>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>
                                {selectedExhibition ? "Edit Exhibition" : "Add New Exhibition"}
                            </DialogTitle>
                        </DialogHeader>
                        <ExhibitionForm
                            exhibition={selectedExhibition}
                            onSubmit={handleExhibitionSubmit}
                            onCancel={() => setExhibitionDialogOpen(false)}
                            isSubmitting={isSubmitting}
                        />
                    </DialogContent>
                </Dialog>

                {/* Delete Confirmation Dialog */}
                <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete "{itemToDelete?.title}". This action
                                cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleConfirmDelete}>
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </MainLayout>
    );
};

export default Admin;
