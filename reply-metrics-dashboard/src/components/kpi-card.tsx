import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  value: string | number;
  delta?: string;
  icon?: ReactNode;
  tone?: "default" | "success" | "warning" | "neutral";
};

export function KpiCard({ title, value, delta, icon, tone = "default" }: Props) {
  const badgeVariant =
    tone === "success"
      ? "success"
      : tone === "warning"
      ? "warning"
      : tone === "neutral"
      ? "outline"
      : "default";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
        {delta ? <Badge variant={badgeVariant}>{delta}</Badge> : null}
      </CardHeader>
      <CardContent>
        <div className={cn("text-3xl font-semibold tracking-tight")}>{value}</div>
      </CardContent>
    </Card>
  );
}

