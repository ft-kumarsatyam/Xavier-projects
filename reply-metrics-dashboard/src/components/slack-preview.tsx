import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Category } from "@/lib/constants";

type Props = {
  category?: Category;
  leadEmail?: string;
  leadName?: string | null;
  campaign?: string | null;
  reason?: string;
  followUpDate?: string | null;
};

export function SlackPreview({
  category,
  leadEmail,
  leadName,
  campaign,
  reason,
  followUpDate
}: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Slack DM preview</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="rounded-md border bg-muted/60 p-3 leading-relaxed">
          <div>
            <strong>Category:</strong> {category ?? "pending"}
          </div>
          <div>
            <strong>Lead:</strong> {leadName ?? leadEmail ?? "unknown"} ({leadEmail ?? "n/a"})
          </div>
          <div>
            <strong>Campaign:</strong> {campaign ?? "n/a"}
          </div>
          {reason ? (
            <div>
              <strong>Reason:</strong> {reason}
            </div>
          ) : null}
          {followUpDate ? (
            <div>
              <strong>Follow up:</strong> {followUpDate}
            </div>
          ) : null}
          <div className="mt-2 text-muted-foreground">
            (This is a preview of the DM the routing workflow would send to the SDR.)
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

