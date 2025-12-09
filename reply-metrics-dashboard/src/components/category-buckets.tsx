import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CATEGORIES, Category } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Item = {
  id: string;
  lead_email: string;
  snippet: string;
  category: Category;
};

type Props = {
  initial?: Item[];
};

export function CategoryBuckets({ initial = [] }: Props) {
  const [items, setItems] = useState<Item[]>(initial);

  const onDrop = (e: React.DragEvent<HTMLDivElement>, target: Category) => {
    const id = e.dataTransfer.getData("text/plain");
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, category: target } : it))
    );
  };

  const allowDrop = (e: React.DragEvent<HTMLDivElement>) => e.preventDefault();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
      {CATEGORIES.map((cat) => (
        <Card
          key={cat}
          onDrop={(e) => onDrop(e, cat)}
          onDragOver={allowDrop}
          className="min-h-[160px]"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{cat}</CardTitle>
            <Badge variant="outline">
              {items.filter((i) => i.category === cat).length} items
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            {items
              .filter((i) => i.category === cat)
              .map((it) => (
                <div
                  key={it.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", it.id)}
                  className={cn(
                    "rounded-md border p-2 text-xs bg-white hover:bg-muted cursor-grab active:cursor-grabbing"
                  )}
                >
                  <div className="font-medium">{it.lead_email}</div>
                  <div className="text-muted-foreground line-clamp-2">{it.snippet}</div>
                </div>
              ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

