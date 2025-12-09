"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { KpiCard } from "@/components/kpi-card";
import { PieCard } from "@/components/charts/pie-card";
import { BarCard } from "@/components/charts/bar-card";
import { useMetricsSocket } from "@/lib/use-metrics-socket";
import { Badge } from "@/components/ui/badge";
import { Activity, CheckCircle2, Clock3, MessageCircle } from "lucide-react";

export default function MetricsPage() {
  const [mounted, setMounted] = useState(false);
  const { data, status } = useMetricsSocket();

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

  return (
    <DashboardShell active="metrics">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Live Metrics</h2>
            <p className="text-sm text-muted-foreground">Real-time classification & routing metrics</p>
          </div>
          <Badge variant={status === "open" ? "success" : status === "error" ? "destructive" : "outline"}>
            WS: {mounted ? status : "connecting"}
          </Badge>
        </div>

        <section className="grid grid-cols-12 gap-4">
          <div className="col-span-12 sm:col-span-6 lg:col-span-3">
            <KpiCard title="Replies today" value={data.repliesToday} icon={<MessageCircle className="h-4 w-4" />} delta="+ realtime" />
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
            <KpiCard title="Positive" value={data.positive} icon={<Activity className="h-4 w-4 text-blue-500" />} tone="neutral" />
          </div>
          <div className="col-span-12 sm:col-span-6 lg:col-span-3">
            <KpiCard title="Processing" value={data.processing} icon={<Clock3 className="h-4 w-4 text-amber-500" />} tone="warning" />
          </div>
        </section>

        <section className="grid grid-cols-12 gap-4">
          <BarCard data={data.hourly} />
          <PieCard data={pieData} />
        </section>
      </div>
    </DashboardShell>
  );
}
