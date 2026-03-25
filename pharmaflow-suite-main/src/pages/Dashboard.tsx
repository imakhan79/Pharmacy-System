import { useEffect, useState } from "react";
import { getDashboardStats } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Ticket, ShoppingCart, AlertTriangle, Clock } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState(getDashboardStats());

  useEffect(() => {
    const interval = setInterval(() => setStats(getDashboardStats()), 3000);
    return () => clearInterval(interval);
  }, []);

  const statCards = [
    { label: "Today's Tokens", labelUrdu: "آج کے ٹوکن", value: stats.totalTokensToday, icon: Ticket, sub: `${stats.waitingTokens} waiting · ${stats.inProgressTokens} in-progress` },
    { label: "Today's Sales", labelUrdu: "آج کی سیلز", value: stats.totalSalesToday, icon: ShoppingCart, sub: `Rs. ${stats.totalRevenueToday.toLocaleString()}` },
    { label: "Low Stock Items", labelUrdu: "کم اسٹاک", value: stats.lowStockCount, icon: AlertTriangle, sub: "Need reorder" },
    { label: "Expiring Soon", labelUrdu: "ایکسپائری قریب", value: stats.expiringSoonCount, icon: Clock, sub: "Within 3 months" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground font-urdu">ڈیش بورڈ — آج کا خلاصہ</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.label} className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-sm font-medium text-muted-foreground">{card.label}</CardTitle>
                <p className="text-[10px] text-muted-foreground/70 font-urdu">{card.labelUrdu}</p>
              </div>
              <card.icon className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground">{card.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Low Stock Alerts */}
      {stats.lowStockItems.length > 0 && (
        <Card className="border-warning/30">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-foreground">
              <AlertTriangle className="h-4 w-4 text-warning" />
              Low Stock Alerts — <span className="font-urdu text-sm">کم اسٹاک الرٹ</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {stats.lowStockItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.category}</p>
                  </div>
                  <Badge variant="destructive" className="text-xs">
                    {item.stock} left
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Expiring Soon */}
      {stats.expiringSoonItems.length > 0 && (
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-foreground">
              <Clock className="h-4 w-4 text-destructive" />
              Expiring Soon — <span className="font-urdu text-sm">ایکسپائری قریب</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {stats.expiringSoonItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">Batch: {item.batchNo}</p>
                  </div>
                  <Badge variant="outline" className="text-xs border-destructive text-destructive">
                    {new Date(item.expiryDate).toLocaleDateString()}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
