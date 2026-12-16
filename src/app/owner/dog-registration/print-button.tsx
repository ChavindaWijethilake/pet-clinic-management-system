"use client";

import { Button } from "@/components/ui";

export function PrintButton() {
  return (
    <Button variant="outline" onClick={() => window.print()} className="print:hidden">
      Print summary
    </Button>
  );
}
