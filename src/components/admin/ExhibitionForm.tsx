import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageUploader from "./ImageUploader";
import { Exhibition } from "@/hooks/useExhibitions";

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

    const isValid = formData.title.trim() && formData.poster_url;

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="poster">Exhibition Poster *</Label>
                <ImageUploader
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
