import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageUploader from "./ImageUploader";
import type { AboutContent } from "@/hooks/useAbout";

export interface AboutFormData {
    bio: string;
    artist_statement: string;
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
        artist_statement: "",
        profile_image_url: "",
    });

    useEffect(() => {
        if (about) {
            setFormData({
                bio: about.bio || "",
                artist_statement: about.artist_statement || "",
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

            <div className="space-y-2">
                <Label htmlFor="bio">Biography *</Label>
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
                <Label htmlFor="artist_statement">Artist Statement</Label>
                <Textarea
                    id="artist_statement"
                    name="artist_statement"
                    value={formData.artist_statement}
                    onChange={(e) => setFormData((prev) => ({ ...prev, artist_statement: e.target.value }))}
                    placeholder="Enter artist statement..."
                    rows={6}
                />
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
