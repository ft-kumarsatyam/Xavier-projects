"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogIn } from "lucide-react";

export default function LoginPage() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const loginUrl = `/api/auth/login?returnTo=${encodeURIComponent(redirect)}`;
  const signupUrl = `/api/auth/login?returnTo=${encodeURIComponent(redirect)}&screen_hint=signup`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/20 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
          <CardDescription>Sign in to access the dashboard</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button asChild className="w-full">
            <Link href={loginUrl} className="inline-flex items-center justify-center gap-2">
              <LogIn className="h-4 w-4" />
              Continue with Auth0
            </Link>
          </Button>
          <div className="text-center text-sm text-muted-foreground">
            Need an account?{" "}
            <Link href={signupUrl} className="text-primary hover:underline font-medium">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
