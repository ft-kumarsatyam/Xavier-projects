import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  const [mounted, setMounted] = useState(false);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const loaderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading && hasMore) {
          loadMore();
        }
      },
      { rootMargin: "100px" }
    );
    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [mounted, loading, hasMore]);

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
        <div ref={loaderRef} className="py-2 text-center text-sm text-muted-foreground">
          {!mounted ? "Loading..." : loading ? "Loading..." : hasMore ? "Scroll to load more" : "End of feed"}
        </div>
      </CardContent>
    </Card>
  );
}

