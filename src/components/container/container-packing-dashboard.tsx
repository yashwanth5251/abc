"use client";

import { ClipboardList, Container, Layers3 } from "lucide-react";
import type { ReactNode } from "react";

import { ContainerPackingForm } from "@/components/container/container-packing-form";
import { ContainerSummary } from "@/components/container/container-summary";
import { ContainerVisualization } from "@/components/container/container-visualization";
import { PackingSlip } from "@/components/container/packing-slip";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export function ContainerPackingDashboard() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.14),transparent_35%),radial-gradient(circle_at_top_right,rgba(34,197,94,0.12),transparent_30%)]">
      <div className="container space-y-8 py-8">
        <header className="rounded-2xl border bg-card/90 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">Warehouse module</Badge>
            <Badge variant="outline">Mixed SKU load</Badge>
            <Badge variant="outline">CBM optimization</Badge>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">Container Packing Planner</h1>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            Plan how many ready-to-ship cartons fit inside a container, visualize the fill sequence, and generate a packing slip for warehouse loading.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <Feature icon={<Container className="h-5 w-5" />} title="Container capacity" text="20ft, 40ft, and high-cube presets with editable dimensions." />
          <Feature icon={<Layers3 className="h-5 w-5" />} title="Mixed carton load" text="Multiple box sizes in one optimized mixed shipment plan." />
          <Feature icon={<ClipboardList className="h-5 w-5" />} title="Packing slip" text="Printable load list with sequence and overflow cartons." />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <ContainerPackingForm />
            <ContainerVisualization />
            <PackingSlip />
          </div>
          <div className="space-y-6">
            <ContainerSummary />
          </div>
        </section>
      </div>
    </main>
  );
}

function Feature({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <Card className="bg-card/80 backdrop-blur">
      <CardContent className="flex gap-3 p-4">
        <div className="rounded-lg bg-primary/10 p-2 text-primary">{icon}</div>
        <div>
          <div className="font-semibold">{title}</div>
          <p className="text-sm text-muted-foreground">{text}</p>
        </div>
      </CardContent>
    </Card>
  );
}
