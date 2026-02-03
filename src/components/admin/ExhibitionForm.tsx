import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageUploader from "./ImageUploader";
import { Exhibition } from "@/hooks/useExhibitions";
import { X, Plus, Image as ImageIcon, ChevronUp, ChevronDown } from "lucide-react";
import { isLandscape } from "@/utils/dimensions";

interface ExhibitionFormProps {
    exhibition?: Exhibition | null;
    onSubmit: (data: ExhibitionFormData) => Promise<void>;
    onCancel: () => void;
    isSubmitting?: boolean;
}

export interface ExhibitionFormData {
    title: string;
    title_tw: string;
    description: string;
    description_tw: string;
    venue: string;
    venue_tw: string;
    location: string;
    location_tw: string;
    start_date: string;
    end_date: string;
    poster_url: string;
    external_link: string;
    country: string;
    artworks_count: string;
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
        title_tw: "",
        description: "",
        description_tw: "",
        venue: "",
        venue_tw: "",
        location: "",
        location_tw: "",
        start_date: "",
        end_date: "",
        poster_url: "",
        external_link: "",
        country: "USA",
        artworks_count: "",
        photos: [],
    });

    useEffect(() => {
        if (exhibition) {
            setFormData({
                title: exhibition.title,
                title_tw: exhibition.title_tw || "",
                description: exhibition.description || "",
                description_tw: exhibition.description_tw || "",
                venue: exhibition.venue || "",
                venue_tw: exhibition.venue_tw || "",
                location: exhibition.location || "",
                location_tw: exhibition.location_tw || "",
                start_date: exhibition.start_date || "",
                end_date: exhibition.end_date || "",
                poster_url: exhibition.poster_url,
                external_link: exhibition.external_link || "",
                country: exhibition.country || "USA",
                artworks_count: exhibition.artworks_count || "",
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

    const handlePhotoOrientationChange = (index: number, targetLandscape: boolean) => {
        setFormData(prev => {
            const photo = prev.photos[index];
            const currentDims = photo.dimensions || "150 * 100";

            // Parse current dimensions
            const match = currentDims.match(/(\d+\.?\d*)\s*[\*xX∗]\s*(\d+\.?\d*)/);
            if (!match) {
                // If invalid, set default based on target
                return {
                    ...prev,
                    photos: prev.photos.map((p, i) =>
                        i === index ? { ...p, dimensions: targetLandscape ? "100 * 150" : "150 * 100" } : p
                    )
                };
            }

            const h = parseFloat(match[1]);
            const w = parseFloat(match[2]);

            const isCurrentlyLandscape = w > h;

            if (isCurrentlyLandscape === targetLandscape) {
                return prev; // No change needed
            }

            // Swap dimensions (Format: H * W)
            // If target is Landscape, we need W > H. Currently W <= H.
            // Swapping H and W will result in NewH = W, NewW = H.
            // Since OldH >= OldW, NewW >= NewH. -> Landscape.

            const newDims = `${w} * ${h}`;

            return {
                ...prev,
                photos: prev.photos.map((p, i) =>
                    i === index ? { ...p, dimensions: newDims } : p
                )
            };
        });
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

            {/* Title Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="title">Title (EN) *</Label>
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
                    <Label htmlFor="title_tw">標題 (中文)</Label>
                    <Input
                        id="title_tw"
                        name="title_tw"
                        value={formData.title_tw}
                        onChange={handleChange}
                        placeholder="例如：2026年2月洛斯阿圖斯圖書館展覽"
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
                        placeholder="Enter exhibition description"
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

            {/* Venue Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="venue">Venue (EN)</Label>
                    <Input
                        id="venue"
                        name="venue"
                        value={formData.venue}
                        onChange={handleChange}
                        placeholder="e.g., Los Altos Library"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="venue_tw">展覽地點 (中文)</Label>
                    <Input
                        id="venue_tw"
                        name="venue_tw"
                        value={formData.venue_tw}
                        onChange={handleChange}
                        placeholder="例如：洛斯阿圖斯圖書館"
                    />
                </div>
            </div>

            {/* Location Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="location">Location (EN)</Label>
                    <Input
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="e.g., Los Altos, CA"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="location_tw">地址 (中文)</Label>
                    <Input
                        id="location_tw"
                        name="location_tw"
                        value={formData.location_tw}
                        onChange={handleChange}
                        placeholder="例如：加州洛斯阿圖斯"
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

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="country">Country 國家</Label>
                    <select
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={(e) => setFormData(prev => ({ ...prev, country: e.target.value }))}
                        className="w-full h-10 px-3 py-2 border rounded-md bg-background text-foreground"
                    >
                        <option value="USA">USA 美國</option>
                        <option value="Taiwan">Taiwan 台灣</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="artworks_count">Artworks Count 畫作數量</Label>
                    <Input
                        id="artworks_count"
                        name="artworks_count"
                        value={formData.artworks_count}
                        onChange={handleChange}
                        placeholder="e.g. 12"
                    />
                </div>
            </div>

            {/* Gallery Photos Section */}
            <div className="space-y-4 pt-4 border-t">
                <h3 className="text-lg font-medium">Gallery Photos</h3>
                <p className="text-sm text-muted-foreground">Add installation shots or extra photos. Select orientation for each photo.</p>

                <div className="grid gap-4">
                    {formData.photos.map((photo, index) => (
                        <div key={index} className="flex items-start gap-4 p-4 border rounded-lg bg-muted/30">
                            <div className="w-24 h-24 flex-shrink-0 rounded overflow-hidden bg-muted">
                                <img src={photo.image_url} alt="Gallery" className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 space-y-2">
                                <Label>Orientation 方向</Label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name={`orientation-${index}`}
                                            checked={isLandscape(photo.dimensions)}
                                            onChange={() => handlePhotoOrientationChange(index, true)}
                                            className="w-4 h-4"
                                        />
                                        <span className="text-sm">橫式 Landscape</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name={`orientation-${index}`}
                                            checked={!isLandscape(photo.dimensions)}
                                            onChange={() => handlePhotoOrientationChange(index, false)}
                                            className="w-4 h-4"
                                        />
                                        <span className="text-sm">直式 Portrait</span>
                                    </label>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                        if (index === 0) return;
                                        const newPhotos = [...formData.photos];
                                        [newPhotos[index - 1], newPhotos[index]] = [newPhotos[index], newPhotos[index - 1]];
                                        setFormData(prev => ({ ...prev, photos: newPhotos }));
                                    }}
                                    disabled={index === 0}
                                    title="Move Up"
                                >
                                    <ChevronUp className="w-4 h-4" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                        if (index === formData.photos.length - 1) return;
                                        const newPhotos = [...formData.photos];
                                        [newPhotos[index], newPhotos[index + 1]] = [newPhotos[index + 1], newPhotos[index]];
                                        setFormData(prev => ({ ...prev, photos: newPhotos }));
                                    }}
                                    disabled={index === formData.photos.length - 1}
                                    title="Move Down"
                                >
                                    <ChevronDown className="w-4 h-4" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleRemovePhoto(index)}
                                    className="text-red-500 hover:text-red-600 hover:bg-red-50 mt-auto"
                                    title="Remove"
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>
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
