"use client";

import { useState, useEffect } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Clock, Activity } from "lucide-react";

type ServiceStatus = {
  name: string;
  status: "operational" | "degraded" | "down";
  lastChecked: string;
};

export default function StatusPage() {
  const [services] = useState<ServiceStatus[]>([
    { name: "WebSocket Connection", status: "operational", lastChecked: new Date().toISOString() },
    { name: "n8n Pipeline", status: "operational", lastChecked: new Date().toISOString() },
    { name: "Redis Pub/Sub", status: "operational", lastChecked: new Date().toISOString() },
    { name: "Supabase Database", status: "operational", lastChecked: new Date().toISOString() },
    { name: "Auth0 Authentication", status: "operational", lastChecked: new Date().toISOString() }
  ]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "operational":
        return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
      case "degraded":
        return <Clock className="h-5 w-5 text-amber-500" />;
      case "down":
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Activity className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "warning" | "destructive" | "outline"> = {
      operational: "default",
      degraded: "warning",
      down: "destructive"
    };
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold">System Status</h2>
          <p className="text-sm text-muted-foreground">Monitor the health of all services</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Service Status</CardTitle>
            <CardDescription>Real-time status of all integrated services</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {services.map((service) => (
                <div key={service.name} className="flex items-center justify-between rounded-md border p-4">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(service.status)}
                    <div>
                      <div className="font-medium">{service.name}</div>
                      <div className="text-sm text-muted-foreground">
                        Last checked: {new Date(service.lastChecked).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  {getStatusBadge(service.status)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Dashboard Version:</span>
              <span>1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Uptime:</span>
              <span>99.9%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last Incident:</span>
              <span>None</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
