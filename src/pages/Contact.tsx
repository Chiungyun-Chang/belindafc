import { useState } from "react";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/i18n/LanguageContext";

const contactEmail = "chiungyun.berkeley@gmail.com";

const Contact = () => {
  const { toast } = useToast();
  const { t, lang } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const form = e.currentTarget;
    const formData = new FormData(form);
    const replyTo = String(formData.get("email") ?? "").trim();
    
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${contactEmail}`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: formData.get("name"),
          email: replyTo,
          message: formData.get("message"),
          _replyto: replyTo,
          _subject: "Belinda FC Lo Gallery — Visitor Inquiry"
        })
      });
      
      const result = await response.json();
      if (!response.ok || (result?.success !== true && result?.success !== "true")) {
        throw new Error("Message was not accepted");
      }
      toast({
        title: t("contact.successTitle"),
        description: t("contact.successDescription"),
      });
      form.reset();
    } catch {
      toast({
        title: t("common.error"),
        description: t("contact.sendError"),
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
        
        <p className="text-muted-foreground mb-4 text-lg">
          {t("contact.subtitle")}
        </p>
        <p className="mb-8">
          {t("contact.directEmail")}{" "}
          <a href={`mailto:${contactEmail}`} className="underline underline-offset-4">
            <bdi>{contactEmail}</bdi>
          </a>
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
              dir="auto"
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
