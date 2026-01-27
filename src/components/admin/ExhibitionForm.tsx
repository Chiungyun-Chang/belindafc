import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageUploader from "./ImageUploader";
import { Exhibition } from "@/hooks/useExhibitions";
import { X, Plus, Image as ImageIcon } from "lucide-react";

interface ExhibitionFormProps {
    exhibition?: Exhibition | null;
    onSubmit: (data: ExhibitionFormData) => Promise<void>;
    onCancel: () => void;
    isSubmitting?: boolean;
}

export interface ExhibitionFormData {
    title: string;
    description: string;
    venue: string;
    location: string;
    start_date: string;
    end_date: string;
    poster_url: string;
    external_link: string;
    photos: { image_url: string; dimensions: string }[];
}

const ExhibitionForm = ({
    exhibition,
    onSubmit,
    onCancel,
    isSubmitting = false,
}: ExhibitionFormProps) => {
    const [formData, setFormData] = useState<ExhibitionFormData>({
        title: "",
        description: "",
        venue: "",
        location: "",
        start_date: "",
        end_date: "",
        poster_url: "",
        external_link: "",
        photos: [],
    });

    useEffect(() => {
        if (exhibition) {
            setFormData({
                title: exhibition.title,
                description: exhibition.description || "",
                venue: exhibition.venue || "",
                location: exhibition.location || "",
                start_date: exhibition.start_date || "",
                end_date: exhibition.end_date || "",
                poster_url: exhibition.poster_url,
                external_link: exhibition.external_link || "",
                photos: exhibition.exhibition_photos?.map(p => ({
                    image_url: p.image_url,
                    dimensions: p.dimensions || ""
                })) || [],
            });
        }
    }, [exhibition]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSubmit(formData);
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Photo handlers
    const handleAddPhoto = (url: string) => {
        setFormData(prev => ({
            ...prev,
            photos: [...prev.photos, { image_url: url, dimensions: "" }]
        }));
    };

    const handleRemovePhoto = (index: number) => {
        setFormData(prev => ({
            ...prev,
            photos: prev.photos.filter((_, i) => i !== index)
        }));
    };

    const handlePhotoDimensionsChange = (index: number, value: string) => {
        setFormData(prev => ({
            ...prev,
            photos: prev.photos.map((p, i) =>
                i === index ? { ...p, dimensions: value } : p
            )
        }));
    };

    const isValid = formData.title.trim() && formData.poster_url;

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="poster">Exhibition Poster *</Label>
                <ImageUploader
                    id="poster-upload"
                    currentImageUrl={formData.poster_url}
                    onImageUploaded={(url) =>
                        setFormData((prev) => ({ ...prev, poster_url: url }))
                    }
                    folder="exhibitions"
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., 2026 February Los Altos Library"
                    required
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter exhibition description"
                    rows={4}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="venue">Venue</Label>
                    <Input
                        id="venue"
                        name="venue"
                        value={formData.venue}
                        onChange={handleChange}
                        placeholder="e.g., Los Altos Library"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="e.g., Los Altos, CA"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="start_date">Start Date</Label>
                    <Input
                        id="start_date"
                        name="start_date"
                        type="date"
                        value={formData.start_date}
                        onChange={handleChange}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="end_date">End Date</Label>
                    <Input
                        id="end_date"
                        name="end_date"
                        type="date"
                        value={formData.end_date}
                        onChange={handleChange}
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="external_link">Learn More Link</Label>
                <Input
                    id="external_link"
                    name="external_link"
                    value={formData.external_link}
                    onChange={handleChange}
                    placeholder="https://..."
                />
            </div>

            {/* Gallery Photos Section */}
            <div className="space-y-4 pt-4 border-t">
                <h3 className="text-lg font-medium">Gallery Photos</h3>
                <p className="text-sm text-muted-foreground">Add installation shots or extra photos. Dimensions required for layout.</p>

                <div className="grid gap-4">
                    {formData.photos.map((photo, index) => (
                        <div key={index} className="flex items-start gap-4 p-4 border rounded-lg bg-muted/30">
                            <div className="w-24 h-24 flex-shrink-0 rounded overflow-hidden bg-muted">
                                <img src={photo.image_url} alt="Gallery" className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 space-y-2">
                                <Label>Dimensions (Height * Width)</Label>
                                <Input
                                    value={photo.dimensions}
                                    onChange={(e) => handlePhotoDimensionsChange(index, e.target.value)}
                                    placeholder="e.g. 72.5 * 60.5"
                                />
                                <p className="text-xs text-muted-foreground">Needed for auto-layout (Landscape top, Portrait bottom)</p>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRemovePhoto(index)}
                                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            >
                                <X className="w-4 h-4" />
                            </Button>
                        </div>
                    ))}
                </div>

                <div className="p-4 border-2 border-dashed rounded-lg">
                    <div className="text-center mb-4 text-sm text-muted-foreground">Add New Photo</div>
                    <ImageUploader
                        id="gallery-upload"
                        key={formData.photos.length} // Force reset after upload
                        onImageUploaded={handleAddPhoto}
                        folder="exhibitions/gallery"
                    />
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Cancel
                </Button>
                <Button type="submit" disabled={!isValid || isSubmitting}>
                    {isSubmitting
                        ? "Saving..."
                        : exhibition
                            ? "Update Exhibition"
                            : "Add Exhibition"}
                </Button>
            </div>
        </form>
    );
};

export default ExhibitionForm;
