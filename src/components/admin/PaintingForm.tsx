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
    title_tw: string;
    description: string;
    description_tw: string;
    medium: string;
    medium_tw: string;
    dimensions: string;
    year: number | null;
    image_url: string;
    category: string;
    is_featured: boolean;
}

const PaintingForm = ({
    painting,
    onSubmit,
    onCancel,
    isSubmitting = false,
}: PaintingFormProps) => {
    const [formData, setFormData] = useState<PaintingFormData>({
        title: "",
        title_tw: "",
        description: "",
        description_tw: "",
        medium: "",
        medium_tw: "",
        dimensions: "",
        year: null,
        image_url: "",
        category: "",
        is_featured: false,
    });

    useEffect(() => {
        if (painting) {
            setFormData({
                title: painting.title,
                title_tw: painting.title_tw || "",
                description: painting.description || "",
                description_tw: painting.description_tw || "",
                medium: painting.medium || "",
                medium_tw: painting.medium_tw || "",
                dimensions: painting.dimensions || "",
                year: painting.year,
                image_url: painting.image_url,
                category: painting.category || "",
                is_featured: painting.is_featured || false,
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

            {/* Title Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="title">Title (EN) *</Label>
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
                    <Label htmlFor="title_tw">標題 (中文)</Label>
                    <Input
                        id="title_tw"
                        name="title_tw"
                        value={formData.title_tw}
                        onChange={handleChange}
                        placeholder="輸入中文標題"
                    />
                </div>
            </div>

            {/* Description Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="description">Description (EN)</Label>
                    <Textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Enter painting description"
                        rows={4}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="description_tw">描述 (中文)</Label>
                    <Textarea
                        id="description_tw"
                        name="description_tw"
                        value={formData.description_tw}
                        onChange={handleChange}
                        placeholder="輸入中文描述"
                        rows={4}
                    />
                </div>
            </div>

            {/* Medium Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="medium">Medium (EN)</Label>
                    <Input
                        id="medium"
                        name="medium"
                        value={formData.medium}
                        onChange={handleChange}
                        placeholder="e.g., Oil on canvas"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="medium_tw">媒材 (中文)</Label>
                    <Input
                        id="medium_tw"
                        name="medium_tw"
                        value={formData.medium_tw}
                        onChange={handleChange}
                        placeholder="例如：油彩、畫布"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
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

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="category">Category</Label>
                        <select
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                            className="w-full h-10 px-3 py-2 border rounded-md bg-background text-foreground"
                        >
                            <option value="">Select Category</option>
                            <option value="American Horizons">American Horizons (美洲遠征)</option>
                            <option value="Echoes of Formosa">Echoes of Formosa (福爾摩沙之歌)</option>
                            <option value="Global Chronicles">Global Chronicles (環球旅誌)</option>
                            <option value="Fragments of Life">Fragments of Life (生命瞬間)</option>
                            <option value="Master Studies">Master Studies (致敬經典)</option>
                        </select>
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
                </div>
            </div>

            <div className="flex items-center space-x-2">
                <input
                    type="checkbox"
                    id="is_featured"
                    name="is_featured"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData(prev => ({ ...prev, is_featured: e.target.checked }))}
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <Label htmlFor="is_featured">Featured Painting (Large Display)</Label>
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
