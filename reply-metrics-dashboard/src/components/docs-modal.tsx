"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Book, ExternalLink } from "lucide-react";
import Link from "next/link";

export function DocsModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const docs = [
    { title: "Getting Started", description: "Learn how to set up and use the dashboard", href: "#" },
    { title: "API Reference", description: "Complete API documentation", href: "#" },
    { title: "WebSocket Setup", description: "Configure real-time metrics", href: "#" },
    { title: "n8n Integration", description: "Connect your n8n workflows", href: "#" },
    { title: "Redis Configuration", description: "Set up Redis pub/sub", href: "#" }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogClose onClose={() => onOpenChange(false)} />
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Book className="h-5 w-5" />
            Documentation
          </DialogTitle>
          <DialogDescription>Browse our documentation and guides</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 mt-4">
          {docs.map((doc) => (
            <Link
              key={doc.title}
              href={doc.href}
              className="flex items-start gap-3 rounded-md border p-4 hover:bg-muted transition-colors"
            >
              <div className="flex-1">
                <div className="font-medium">{doc.title}</div>
                <div className="text-sm text-muted-foreground">{doc.description}</div>
              </div>
              <ExternalLink className="h-4 w-4 text-muted-foreground mt-1" />
            </Link>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
