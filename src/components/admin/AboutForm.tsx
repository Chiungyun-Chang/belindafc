import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageUploader from "./ImageUploader";
import type { AboutContent } from "@/hooks/useAbout";

export interface AboutFormData {
    bio: string;
    bio_tw: string;
    artist_statement: string;
    artist_statement_tw: string;
    profile_image_url: string;
}

interface AboutFormProps {
    about: AboutContent | null;
    onSubmit: (data: AboutFormData) => Promise<void>;
    isSubmitting: boolean;
}

const AboutForm = ({ about, onSubmit, isSubmitting }: AboutFormProps) => {
    const [formData, setFormData] = useState<AboutFormData>({
        bio: "",
        bio_tw: "",
        artist_statement: "",
        artist_statement_tw: "",
        profile_image_url: "",
    });

    useEffect(() => {
        if (about) {
            setFormData({
                bio: about.bio || "",
                bio_tw: about.bio_tw || "",
                artist_statement: about.artist_statement || "",
                artist_statement_tw: about.artist_statement_tw || "",
                profile_image_url: about.profile_image_url || "",
            });
        }
    }, [about]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="profile_image">Profile Image</Label>
                <ImageUploader
                    currentImageUrl={formData.profile_image_url}
                    onImageUploaded={(url) =>
                        setFormData((prev) => ({ ...prev, profile_image_url: url }))
                    }
                    folder="about"
                />
            </div>

            {/* Biography Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="bio">Biography (EN) *</Label>
                    <Textarea
                        id="bio"
                        name="bio"
                        value={formData.bio}
                        onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                        placeholder="Enter artist biography..."
                        rows={8}
                        required
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="bio_tw">簡介 (中文)</Label>
                    <Textarea
                        id="bio_tw"
                        name="bio_tw"
                        value={formData.bio_tw}
                        onChange={(e) => setFormData((prev) => ({ ...prev, bio_tw: e.target.value }))}
                        placeholder="輸入中文簡介..."
                        rows={8}
                    />
                </div>
            </div>

            {/* Artist Statement Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="artist_statement">Artist Statement (EN)</Label>
                    <Textarea
                        id="artist_statement"
                        name="artist_statement"
                        value={formData.artist_statement}
                        onChange={(e) => setFormData((prev) => ({ ...prev, artist_statement: e.target.value }))}
                        placeholder="Enter artist statement..."
                        rows={6}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="artist_statement_tw">創作理念 (中文)</Label>
                    <Textarea
                        id="artist_statement_tw"
                        name="artist_statement_tw"
                        value={formData.artist_statement_tw}
                        onChange={(e) => setFormData((prev) => ({ ...prev, artist_statement_tw: e.target.value }))}
                        placeholder="輸入中文創作理念..."
                        rows={6}
                    />
                </div>
            </div>

            <div className="flex gap-4 justify-end">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Saving..." : "Save About"}
                </Button>
            </div>
        </form>
    );
};

export default AboutForm;
