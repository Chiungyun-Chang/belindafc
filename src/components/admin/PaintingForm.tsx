import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageUploader from "./ImageUploader";
import { Painting } from "@/hooks/usePaintings";

interface PaintingFormProps {
    painting?: Painting | null;
    onSubmit: (data: PaintingFormData) => Promise<void>;
    onCancel: () => void;
    isSubmitting?: boolean;
}

export interface PaintingFormData {
    title: string;
    description: string;
    medium: string;
    dimensions: string;
    year: number | null;
    image_url: string;
}

const PaintingForm = ({
    painting,
    onSubmit,
    onCancel,
    isSubmitting = false,
}: PaintingFormProps) => {
    const [formData, setFormData] = useState<PaintingFormData>({
        title: "",
        description: "",
        medium: "",
        dimensions: "",
        year: null,
        image_url: "",
    });

    useEffect(() => {
        if (painting) {
            setFormData({
                title: painting.title,
                description: painting.description || "",
                medium: painting.medium || "",
                dimensions: painting.dimensions || "",
                year: painting.year,
                image_url: painting.image_url,
            });
        }
    }, [painting]);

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
            [name]: name === "year" ? (value ? parseInt(value, 10) : null) : value,
        }));
    };

    const isValid = formData.title.trim() && formData.image_url;

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="image">Painting Image *</Label>
                <ImageUploader
                    currentImageUrl={formData.image_url}
                    onImageUploaded={(url) =>
                        setFormData((prev) => ({ ...prev, image_url: url }))
                    }
                    folder="paintings"
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter painting title"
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
                    placeholder="Enter painting description"
                    rows={4}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="medium">Medium</Label>
                    <Input
                        id="medium"
                        name="medium"
                        value={formData.medium}
                        onChange={handleChange}
                        placeholder="e.g., Oil on canvas"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="dimensions">Dimensions (Height * Width)</Label>
                    <Input
                        id="dimensions"
                        name="dimensions"
                        value={formData.dimensions}
                        onChange={handleChange}
                        placeholder="e.g., 72.5 * 60.5 cm"
                    />
                    <p className="text-xs text-muted-foreground">
                        Format: Height * Width (e.g., "72.5 * 60.5"). Used for automatic layout.
                    </p>
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="year">Year</Label>
                <Input
                    id="year"
                    name="year"
                    type="number"
                    value={formData.year || ""}
                    onChange={handleChange}
                    placeholder="e.g., 2024"
                    min={1900}
                    max={2100}
                />
            </div>

            <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Cancel
                </Button>
                <Button type="submit" disabled={!isValid || isSubmitting}>
                    {isSubmitting
                        ? "Saving..."
                        : painting
                            ? "Update Painting"
                            : "Add Painting"}
                </Button>
            </div>
        </form>
    );
};

export default PaintingForm;
