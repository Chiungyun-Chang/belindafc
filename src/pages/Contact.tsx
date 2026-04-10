import { useState } from "react";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/i18n/LanguageContext";

const Contact = () => {
  const { toast } = useToast();
  const { t, lang } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    const formProps = Object.fromEntries(formData);
    
    try {
      const response = await fetch("https://formsubmit.co/ajax/mountainwatercome@gmail.com", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          Name: formProps.name,
          Email: formProps.email,
          Question: formProps.message,
          _subject: "New Question from Belinda FC Portfolio"
        })
      });
      
      if (response.ok) {
        toast({
          title: t("contact.successTitle"),
          description: t("contact.successDescription"),
        });
        (e.target as HTMLFormElement).reset();
      } else {
        throw new Error("Failed to send message");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-xl animate-fade-in">
        <h1 
          className="artwork-title text-5xl mb-8"
          style={lang === 'tw' ? { fontFamily: '"Songti TC", "Noto Serif TC", serif' } : undefined}
        >
          {t("contact.title")}
        </h1>
        
        <p className="text-muted-foreground mb-8 text-lg">
          {t("contact.subtitle")}
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-base">{t("contact.name")}</Label>
            <Input
              id="name"
              name="name"
              required
              className="rounded-lg border-border bg-background py-6"
              placeholder={t("contact.namePlaceholder")}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email" className="text-base">{t("contact.email")}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              className="rounded-lg border-border bg-background py-6"
              placeholder={t("contact.emailPlaceholder")}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="message" className="text-base">{t("contact.question")}</Label>
            <Textarea
              id="message"
              name="message"
              required
              rows={5}
              className="rounded-lg border-border bg-background resize-none"
              placeholder={t("contact.questionPlaceholder")}
            />
          </div>
          
          <Button 
            type="submit" 
            disabled={isSubmitting}
            className="rounded-full px-8 py-6 text-base"
          >
            {isSubmitting ? t("contact.submitting") : t("contact.submit")}
          </Button>
        </form>
      </div>
    </MainLayout>
  );
};

export default Contact;
