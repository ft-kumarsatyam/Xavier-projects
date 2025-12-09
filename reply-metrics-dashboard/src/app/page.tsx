"use client";

import { useEffect, useMemo, useState } from "react";
import { KpiCard } from "@/components/kpi-card";
import { PieCard } from "@/components/charts/pie-card";
import { BarCard } from "@/components/charts/bar-card";
import { useMetricsSocket } from "@/lib/use-metrics-socket";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, CheckCircle2, Clock3, MessageCircle } from "lucide-react";
import { ReplyForm } from "@/components/reply-form";
import { CategoryBuckets } from "@/components/category-buckets";
import { ReplyFeed } from "@/components/reply-feed";
import { SlackPreview } from "@/components/slack-preview";
import { Category } from "@/lib/constants";
import { UserHeader } from "@/components/user-header";

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const { data, status } = useMetricsSocket();
  const [preview, setPreview] = useState<{
    category?: Category;
    reason?: string;
    follow_up_date?: string | null;
    lead_email?: string;
    lead_name?: string | null;
    campaign_name?: string | null;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const pieData = useMemo(
    () =>
      Object.entries(data.categories).map(([name, value]) => ({
        name,
        value
      })),
    [data.categories]
  );

  // Prevent hydration mismatch by ensuring consistent initial render
  if (!mounted) {
    return (
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8" suppressHydrationWarning>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">Reply Router Metrics</h1>
            <p className="text-sm text-muted-foreground">
              Live stream from n8n classification & routing events
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline">WS: connecting</Badge>
            <UserHeader />
          </div>
        </div>
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 sm:col-span-6 lg:col-span-3">
            <KpiCard title="Replies today" value={0} icon={<MessageCircle className="h-4 w-4" />} />
          </div>
          <div className="col-span-12 sm:col-span-6 lg:col-span-3">
            <KpiCard title="Meeting ready" value={0} icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />} />
          </div>
          <div className="col-span-12 sm:col-span-6 lg:col-span-3">
            <KpiCard title="Positive" value={0} icon={<Activity className="h-4 w-4 text-blue-500" />} />
          </div>
          <div className="col-span-12 sm:col-span-6 lg:col-span-3">
            <KpiCard title="Processing" value={0} icon={<Clock3 className="h-4 w-4 text-amber-500" />} />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8" suppressHydrationWarning>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Reply Router Metrics</h1>
          <p className="text-sm text-muted-foreground">
            Live stream from n8n classification & routing events
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={status === "open" ? "success" : status === "error" ? "destructive" : "outline"}>
            WS: {status}
          </Badge>
          <UserHeader />
        </div>
      </div>

      <section className="grid grid-cols-12 gap-4">
        <div className="col-span-12 sm:col-span-6 lg:col-span-3">
          <KpiCard
            title="Replies today"
            value={data.repliesToday}
            icon={<MessageCircle className="h-4 w-4" />}
            delta="+ realtime"
          />
        </div>
        <div className="col-span-12 sm:col-span-6 lg:col-span-3">
          <KpiCard
            title="Meeting ready"
            value={data.meetingReady}
            icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />}
            tone="success"
            delta="+ routed"
          />
        </div>
        <div className="col-span-12 sm:col-span-6 lg:col-span-3">
          <KpiCard
            title="Positive"
            value={data.positive}
            icon={<Activity className="h-4 w-4 text-blue-500" />}
            tone="neutral"
          />
        </div>
        <div className="col-span-12 sm:col-span-6 lg:col-span-3">
          <KpiCard
            title="Processing"
            value={data.processing}
            icon={<Clock3 className="h-4 w-4 text-amber-500" />}
            tone="warning"
          />
        </div>
      </section>

      <section className="grid grid-cols-12 gap-4">
        <BarCard data={data.hourly} />
        <PieCard data={pieData} />
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ReplyForm onUpdatePreview={(cls) => setPreview(cls)} />
        <SlackPreview
          category={preview?.category}
          leadEmail={preview?.lead_email}
          leadName={preview?.lead_name ?? undefined}
          campaign={preview?.campaign_name ?? undefined}
          reason={preview?.reason}
          followUpDate={preview?.follow_up_date ?? undefined}
        />
      </section>

      <CategoryBuckets
        initial={[
          {
            id: "1",
            lead_email: "demo@example.com",
            snippet: "Thanks for reaching out, let's book next week.",
            category: "meeting_ready"
          },
          {
            id: "2",
            lead_email: "bounce@example.com",
            snippet: "Mailbox unavailable",
            category: "bounce"
          }
        ]}
      />

      <ReplyFeed />
    </main>
  );
}

