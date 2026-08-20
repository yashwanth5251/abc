import { BarChart3, Database, PlugZap, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import { useLiveQuoteSync } from "@/components/estimator/use-live-quote-sync";
import { PalletVisualization } from "@/components/estimator/pallet-visualization";
import { ShipmentForm } from "@/components/estimator/shipment-form";
import { SummaryCard } from "@/components/estimator/summary-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function FreightDashboard() {
  useLiveQuoteSync();

  return (
    <main className="bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.16),transparent_35%),radial-gradient(circle_at_top_right,rgba(249,115,22,0.16),transparent_30%)] xl:h-[calc(100vh-4rem)] xl:overflow-hidden">
      <div className="container py-6 xl:flex xl:h-full xl:min-h-0 xl:flex-col xl:py-4">
        <section className="grid min-h-0 flex-1 gap-6 xl:grid-cols-[1.45fr_0.9fr] xl:items-stretch">
          <div className="space-y-6 xl:min-h-0 xl:overflow-y-auto xl:pr-2 xl:pb-8">
            <header className="rounded-2xl border bg-card/90 p-6 shadow-sm backdrop-blur">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">LTL Estimator</Badge>
                <Badge variant="outline">Live Quotes</Badge>
                <Badge variant="outline">Prisma Ready</Badge>
              </div>
              <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">Pallet Freight Estimator</h1>
              <p className="mt-3 max-w-3xl text-muted-foreground">
                Plan palletized shipments, estimate freight class, and generate lane-based LTL quotes.
              </p>
            </header>

            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4">
              <Feature icon={<ShieldCheck className="h-5 w-5" />} title="Shipment readiness" text="Stackability, hazmat, fragile, and NMFC checks." />
              <Feature icon={<BarChart3 className="h-5 w-5" />} title="Lane-based quotes" text="Pricing from weight, class, distance, and accessorials." />
              <Feature icon={<Database className="h-5 w-5" />} title="Saved quotes" text="PostgreSQL schema for shipments and templates." />
              <Feature icon={<PlugZap className="h-5 w-5" />} title="Accessorial ready" text="Liftgate, residential, inside, and limited-access flags." />
            </section>

            <ShipmentForm />
            <PalletVisualization />
          </div>

          <aside className="space-y-6 xl:min-h-0 xl:overflow-y-auto xl:pb-8">
            <SummaryCard />
            <RoadmapCard />
          </aside>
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

function RoadmapCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Future Integration Path</CardTitle>
        <CardDescription>Production-ready extension points are separated from the estimator engine.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 text-sm text-muted-foreground">
        <p>Quotes use shipment weight, freight class, lane distance, and selected accessorials.</p>
        <p>Authentication can attach `User` records to saved shipments and quote history.</p>
      </CardContent>
    </Card>
  );
}
