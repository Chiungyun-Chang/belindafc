import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { locales, translationLanguages } from "@/i18n/locales";
import { readTranslation, saveTranslation } from "@/lib/gallery";
import { useToast } from "@/hooks/use-toast";

export interface TranslationTarget {
  resource: "paintings" | "exhibitions" | "about" | "interface";
  id: string;
  title: string;
}

type Translation = Awaited<ReturnType<typeof readTranslation>>;
type EditorLanguage = (typeof translationLanguages)[number];

const names = new Intl.DisplayNames(["zh-Hant"], { type: "language" });
const fields: Record<string, string> = {
  title: "標題",
  description: "介紹",
  medium: "媒材",
  venue: "展覽場地",
  location: "地址",
  country: "國家或地區",
  bio: "藝術家簡介",
  artist_statement: "創作理念",
};

const interfaceGroups: Record<string, string> = {
  nav: "導覽選單", home: "作品集與分類", work: "作品詳細頁", exhibitions: "展覽頁",
  about: "藝術家介紹頁", contact: "聯絡表單", footer: "頁尾", common: "共用文字",
};

const interfaceLabels: Record<string, string> = {
  "nav.work": "作品連結", "nav.exhibitions": "展覽連結", "nav.about": "藝術家介紹連結",
  "nav.contact": "聯絡連結", "nav.admin": "後台連結", "nav.artistRole": "藝術家身分",
  "nav.language": "語言選單名稱", "nav.openMenu": "開啟選單按鈕", "nav.closeMenu": "關閉選單按鈕",
  "home.title": "頁面標題", "home.all": "全部作品按鈕", "home.categories.featured": "精選作品分類",
  "home.categories.americanHorizons": "美洲遠征分類", "home.categories.formosa": "福爾摩沙之歌分類",
  "home.categories.globalChronicles": "環球旅誌分類", "home.categories.fragmentsOfLife": "生命瞬間分類",
  "home.categories.masterStudies": "致敬經典分類", "home.empty": "分類沒有作品時的提示",
  "work.backToWork": "返回作品按鈕", "work.contactMessage": "頁尾聯絡邀請",
  "work.inquire": "詢問作品按鈕", "work.notFound": "找不到作品時的提示",
  "exhibitions.title": "頁面標題", "exhibitions.backToExhibitions": "返回展覽列表按鈕",
  "exhibitions.notFound": "找不到展覽時的提示", "exhibitions.learnMore": "了解更多按鈕",
  "exhibitions.installationView": "展場照片區標題", "exhibitions.currentUpcoming": "當期及即將展出區標題",
  "exhibitions.past": "過往展覽區標題", "exhibitions.country.Taiwan": "國家名稱（台灣）",
  "exhibitions.country.USA": "國家名稱（美國）", "exhibitions.featuredCount": "展出作品數量",
  "exhibitions.empty": "沒有展覽時的提示", "exhibitions.photoAlt": "展場照片替代文字",
  "about.title": "頁面標題", "about.artistStatement": "創作理念區標題",
  "about.portrait": "藝術家肖像替代文字", "about.unavailable": "無法顯示簡介時的提示",
  "contact.directEmail": "聯絡信箱前的文字", "contact.title": "頁面標題", "contact.subtitle": "聯絡邀請",
  "contact.name": "姓名欄位名稱", "contact.namePlaceholder": "姓名欄位提示",
  "contact.email": "電子郵件欄位名稱", "contact.emailPlaceholder": "電子郵件欄位提示",
  "contact.question": "留言欄位名稱", "contact.questionPlaceholder": "留言欄位提示",
  "contact.submit": "送出按鈕", "contact.submitting": "傳送中的按鈕文字",
  "contact.successTitle": "成功訊息標題", "contact.successDescription": "成功訊息內文",
  "contact.sendError": "傳送失敗時的提示", "footer.copyright": "版權聲明",
  "common.loading": "載入中提示", "common.error": "錯誤標題", "common.notFound": "找不到頁面的提示",
  "common.returnHome": "返回作品集按鈕", "common.siteDescription": "網站簡介",
};

function interfaceProblem(value: string, original: string) {
  if (!value.trim()) return "請填寫這個欄位。";
  const expected = (original.match(/\{\w+\}/g) ?? []).sort();
  const actual = (value.match(/\{\w+\}/g) ?? []).sort();
  if (expected.join(" ") !== actual.join(" ")) {
    return expected.length ? `請保留原文中的代入欄位 ${expected.join("、")}。` : "請移除原文沒有的代入欄位。";
  }
}

export default function TranslationEditor({ target, onClose }: { target: TranslationTarget; onClose: () => void }) {
  const { resource, id } = target;
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [language, setLanguage] = useState<EditorLanguage>(translationLanguages[0]);
  const [record, setRecord] = useState<Translation | null>(null);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [group, setGroup] = useState("nav");
  const editingInterface = resource === "interface";
  const problems: Record<string, string> = {};
  if (editingInterface && record) {
    for (const [field, value] of Object.entries(edits)) {
      const message = interfaceProblem(value, record.source[field][0]);
      if (message) problems[field] = message;
    }
  }
  const firstProblem = Object.keys(problems)[0];
  const dirty = Object.keys(edits).length > 0;
  const busy = loading || saving;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    readTranslation(resource, id, language).then(latest => {
      if (cancelled) return;
      setRecord(latest);
      setConflict(false);
    }).catch(() => {
      if (!cancelled) setError("讀取失敗。請確認已登入後再試一次。");
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [resource, id, language, reload]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function canDiscard() {
    return !saving && (!dirty || window.confirm("這份譯文尚未儲存。要捨棄修改嗎？"));
  }

  function switchLanguage(next: EditorLanguage) {
    if (next === language || !canDiscard()) return;
    setRecord(null);
    setEdits({});
    setError("");
    setConflict(false);
    setComparing(false);
    setLoading(true);
    setLanguage(next);
  }

  function edit(field: string, value: string, confirmExisting = false) {
    setEdits(previous => {
      const next = { ...previous };
      if (!confirmExisting && value === (record?.values[field] ?? "")) delete next[field];
      else next[field] = value;
      return next;
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!record || !dirty || busy || conflict || firstProblem) return;
    setSaving(true);
    setError("");
    const source = Object.fromEntries(Object.keys(edits).map(field => [field, record.source[field]]));
    try {
      const updated = await saveTranslation(resource, id, language, { changes: edits, source, version: record.version });
      setRecord(updated);
      setEdits({});
      setComparing(false);
      void queryClient.invalidateQueries({ queryKey: editingInterface ? [resource, language] : [resource] });
      if (resource === "paintings" || resource === "exhibitions") {
        void queryClient.invalidateQueries({ queryKey: [resource === "paintings" ? "painting" : "exhibition", id] });
      }
      toast({ title: "譯文已儲存", description: target.title });
    } catch (cause) {
      if (cause && typeof cause === "object" && "status" in cause && cause.status === 409) {
        setConflict(true);
        setError("原文或譯文在編輯期間已更新。請載入最新版比對，你輸入的內容會保留。");
      } else {
        setError("儲存失敗，修改已保留。請確認連線與登入狀態後再試。");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={open => { if (!open && canDiscard()) onClose(); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto" lang="zh-Hant" dir="ltr">
        <DialogHeader>
          <DialogTitle>編輯譯文</DialogTitle>
          <DialogDescription>{target.title}</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="translation-language">語言</Label>
          <select id="translation-language" value={language} disabled={saving}
            onChange={event => switchLanguage(event.target.value as EditorLanguage)}
            className="block w-full rounded-md border border-input bg-background px-3 py-2">
            {translationLanguages.map(code => (
              <option key={code} value={code}>{names.of(locales[code].tag)}（{locales[code].name}）</option>
            ))}
          </select>
        </div>
        {editingInterface && (
          <div className="space-y-2">
            <Label htmlFor="translation-group">文字所在位置</Label>
            <select id="translation-group" value={group} onChange={event => setGroup(event.target.value)}
              className="block w-full rounded-md border border-input bg-background px-3 py-2">
              {Object.entries(interfaceGroups).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </div>
        )}
        {loading && <p role="status">正在讀取譯文…</p>}
        {error && (
          <div role="alert" className="space-y-2">
            <p className="text-sm text-destructive">{error}</p>
            {(!record || conflict) && (
              <Button type="button" variant="outline" disabled={busy}
                onClick={() => { setComparing(dirty); setReload(value => value + 1); }}>
                {conflict ? "載入最新版並保留草稿" : "重新讀取"}
              </Button>
            )}
          </div>
        )}
        {record && (
          <form onSubmit={save} className="space-y-5">
            {comparing && !conflict && !loading && (
              <p role="status" className="text-sm">已載入最新版。請比對草稿與目前儲存的文字，再按「儲存譯文」。</p>
            )}
            {Object.entries(record.source).map(([field, [english, chinese]]) => {
              if (editingInterface && !field.startsWith(group + ".")) return null;
              const stale = record.stale.includes(field);
              const changed = Object.prototype.hasOwnProperty.call(edits, field);
              return (
                <div key={field} className="space-y-2 border-t pt-4">
                  <Label htmlFor={`translation-${field}`}>{fields[field] ?? interfaceLabels[field] ?? field}</Label>
                  <dl className="space-y-2 text-sm text-muted-foreground">
                    <div><dt className="font-medium">中文原文</dt><dd lang="zh-Hant" className="whitespace-pre-wrap break-words">{chinese || "—"}</dd></div>
                    <div><dt className="font-medium">英文原文</dt><dd lang="en" className="whitespace-pre-wrap break-words">{english || "—"}</dd></div>
                    {comparing && changed && <div><dt className="font-medium">目前儲存的譯文</dt><dd lang={locales[language].tag} dir={locales[language].dir} className="whitespace-pre-wrap break-words">{record.values[field] || "—"}</dd></div>}
                  </dl>
                  <Textarea id={`translation-${field}`} lang={locales[language].tag} dir={locales[language].dir}
                    aria-invalid={Boolean(problems[field])} aria-describedby={problems[field] ? `problem-${field}` : undefined}
                    rows={["description", "bio", "artist_statement"].includes(field) ? 5 : 2}
                    disabled={busy} value={edits[field] ?? record.values[field] ?? ""}
                    onChange={event => edit(field, event.target.value)} />
                  {problems[field] && <p id={`problem-${field}`} role="alert" className="text-sm text-destructive">{problems[field]}</p>}
                  {stale && (
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <p>原文已更新。請核對這段譯文。</p>
                      {!changed && <Button type="button" size="sm" variant="outline" disabled={busy}
                        onClick={() => edit(field, record.values[field] ?? "", true)}>確認沿用這段譯文</Button>}
                    </div>
                  )}
                </div>
              );
            })}
            {firstProblem && !firstProblem.startsWith(group + ".") && (
              <Button type="button" variant="outline" onClick={() => setGroup(firstProblem.split(".")[0])}>
                檢查「{interfaceLabels[firstProblem]}」
              </Button>
            )}
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" disabled={saving} onClick={() => { if (canDiscard()) onClose(); }}>關閉</Button>
              <Button type="submit" disabled={!dirty || busy || conflict || Boolean(firstProblem)}>{saving ? "儲存中…" : "儲存譯文"}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
