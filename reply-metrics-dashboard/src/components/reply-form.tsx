import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CATEGORIES, Category } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Classification = {
  category: Category;
  reason?: string;
  confidence?: number;
  follow_up_date?: string | null;
  lead_name?: string | null;
  lead_email?: string;
  campaign_name?: string | null;
};

type Props = {
  onUpdatePreview: (classification: Classification | null) => void;
};

export function ReplyForm({ onUpdatePreview }: Props) {
  const [leadEmail, setLeadEmail] = useState("");
  const [leadName, setLeadName] = useState("");
  const [campaign, setCampaign] = useState("");
  const [body, setBody] = useState("");
  const [classification, setClassification] = useState<Classification | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_email: leadEmail,
          lead_name: leadName,
          campaign_name: campaign,
          body
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Classification failed");
      setClassification(data);
      onUpdatePreview(data);
    } catch (err: any) {
      setError(err.message);
      setClassification(null);
      onUpdatePreview(null);
    } finally {
      setLoading(false);
    }
  };

  const override = (category: Category) => {
    const updated =
      classification != null
        ? { ...classification, category, confidence: undefined }
        : { category };
    setClassification(updated as Classification);
    onUpdatePreview(updated as Classification);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Classify a reply</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            className="w-full rounded-md border px-3 py-2 text-sm"
            placeholder="Lead email"
            value={leadEmail}
            onChange={(e) => setLeadEmail(e.target.value)}
          />
          <input
            className="w-full rounded-md border px-3 py-2 text-sm"
            placeholder="Lead name"
            value={leadName}
            onChange={(e) => setLeadName(e.target.value)}
          />
          <input
            className="w-full rounded-md border px-3 py-2 text-sm md:col-span-2"
            placeholder="Campaign name"
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
          />
        </div>
        <textarea
          className="w-full rounded-md border px-3 py-2 text-sm h-32"
          placeholder="Paste reply body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />

        <div className="flex items-center gap-3">
          <button
            onClick={submit}
            disabled={loading}
            className={cn(
              "rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90",
              loading && "opacity-60"
            )}
          >
            {loading ? "Classifying..." : "Classify reply"}
          </button>
          {classification?.confidence != null && (
            <Badge variant="success">Confidence: {(classification.confidence * 100).toFixed(0)}%</Badge>
          )}
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        {classification ? (
          <div className="rounded-md border bg-muted/50 p-3 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">Predicted: {classification.category}</Badge>
              {classification.reason ? (
                <Badge variant="outline">Reason: {classification.reason}</Badge>
              ) : null}
              {classification.follow_up_date ? (
                <Badge variant="outline">Follow up: {classification.follow_up_date}</Badge>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => override(cat)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs",
                    classification.category === cat
                      ? "bg-primary text-primary-foreground"
                      : "bg-white hover:bg-muted"
                  )}
                >
                  Override: {cat}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

