import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Category } from "@/lib/constants";

type Reply = {
  id: string;
  lead_email: string;
  campaign_name?: string;
  category?: Category;
  received_at?: string;
  snippet: string;
};

export function ReplyFeed() {
  const [replies, setReplies] = useState<Reply[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load the first page on mount
    loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMore = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/replies?page=${page}`);
      const data = await res.json();
      setReplies((prev) => [...prev, ...data.items]);
      setHasMore(data.hasMore);
      setPage((p) => p + 1);
    } catch {
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Replies feed (Instantly)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {replies.map((r) => (
          <div key={r.id} className="rounded-md border p-3 bg-white">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{r.lead_email}</span>
              {r.campaign_name ? (
                <Badge variant="outline">{r.campaign_name}</Badge>
              ) : null}
              {r.category ? <Badge variant="success">{r.category}</Badge> : null}
              {r.received_at ? (
                <span className="text-xs text-muted-foreground">
                  {new Date(r.received_at).toLocaleString()}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-muted-foreground line-clamp-3">{r.snippet}</p>
          </div>
        ))}
        <div className="py-2 text-center text-sm text-muted-foreground">
          {loading && "Loading..."}
          {!loading && !hasMore && replies.length > 0 && "End of feed"}
          {!loading && replies.length === 0 && "No replies yet"}
        </div>
        {hasMore && (
          <div className="flex justify-center">
            <Button onClick={loadMore} disabled={loading} variant="outline">
              {loading ? "Loading..." : "View more"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

