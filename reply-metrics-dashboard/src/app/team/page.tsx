"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Mail, Shield, User } from "lucide-react";

type TeamMember = {
  id: string;
  email: string;
  role: "admin" | "member" | "viewer";
  name?: string;
};

export default function TeamPage() {
  const [members] = useState<TeamMember[]>([
    { id: "1", email: "user@example.com", role: "admin", name: "John Doe" },
    { id: "2", email: "member@example.com", role: "member", name: "Jane Smith" }
  ]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "member" | "viewer">("member");

  const handleInvite = () => {
    // In a real app, this would send an invite
    alert(`Invite sent to ${inviteEmail} as ${inviteRole}`);
    setInviteEmail("");
  };

  const getRoleBadge = (role: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      admin: "default",
      member: "secondary",
      viewer: "outline"
    };
    return <Badge variant={variants[role] || "outline"}>{role}</Badge>;
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold">Team Access</h2>
          <p className="text-sm text-muted-foreground">Manage team members and their permissions</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              <CardTitle>Invite Team Member</CardTitle>
            </div>
            <CardDescription>Add a new member to your team</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <select
                id="role"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as "admin" | "member" | "viewer")}
                className="w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="viewer">Viewer - Read only access</option>
                <option value="member">Member - Can view and classify</option>
                <option value="admin">Admin - Full access</option>
              </select>
            </div>
            <Button onClick={handleInvite} className="w-full gap-2">
              <Mail className="h-4 w-4" />
              Send Invitation
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <CardTitle>Team Members</CardTitle>
            </div>
            <CardDescription>Current team members and their roles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between rounded-md border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <Shield className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium">{member.name || member.email}</div>
                      <div className="text-sm text-muted-foreground">{member.email}</div>
                    </div>
                  </div>
                  {getRoleBadge(member.role)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
