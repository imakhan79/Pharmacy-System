import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getTodayTokens, getTodaySales, getMedicines, getWarehouses, getDashboardStats } from "@/lib/store";
import { FileText, Printer, Ticket, ShoppingCart, Package } from "lucide-react";

export default function Reports() {
  const tokens = getTodayTokens();
  const sales = getTodaySales();
  const medicines = getMedicines();
  const warehouses = getWarehouses();
  const stats = getDashboardStats();

  const totalRevenue = sales.reduce((s, sale) => s + sale.netTotal, 0);
  const totalDiscount = sales.reduce((s, sale) => s + sale.discount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Daily Reports</h1>
          <p className="text-sm text-muted-foreground font-urdu">روزانہ رپورٹس — {new Date().toLocaleDateString("ur-PK")}</p>
        </div>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer className="h-4 w-4 mr-1" /> Print Report
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4">
        <SummaryCard icon={Ticket} label="Tokens Issued" value={tokens.length} sub={`${stats.completedTokens} completed`} />
        <SummaryCard icon={ShoppingCart} label="Total Sales" value={sales.length} sub={`Rs. ${totalRevenue.toLocaleString()}`} />
        <SummaryCard icon={FileText} label="Discount Given" value={`Rs. ${totalDiscount}`} sub="Total discounts" />
        <SummaryCard icon={Package} label="Low Stock" value={stats.lowStockCount} sub="Items need reorder" />
      </div>

      <Tabs defaultValue="sales">
        <TabsList>
          <TabsTrigger value="sales">Sales Report</TabsTrigger>
          <TabsTrigger value="tokens">Token Report</TabsTrigger>
          <TabsTrigger value="stock">Stock Report</TabsTrigger>
        </TabsList>

        <TabsContent value="sales">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base text-foreground">
                Today's Sales — <span className="font-urdu text-sm">آج کی فروخت</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-foreground">#</TableHead>
                    <TableHead className="text-foreground">Time</TableHead>
                    <TableHead className="text-foreground">Counter</TableHead>
                    <TableHead className="text-foreground">Patient</TableHead>
                    <TableHead className="text-foreground">Items</TableHead>
                    <TableHead className="text-right text-foreground">Subtotal</TableHead>
                    <TableHead className="text-right text-foreground">Discount</TableHead>
                    <TableHead className="text-right text-foreground">Net Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No sales today</TableCell></TableRow>
                  ) : (
                    sales.map((sale, i) => (
                      <TableRow key={sale.id}>
                        <TableCell className="text-foreground">{i + 1}</TableCell>
                        <TableCell className="text-muted-foreground text-xs">{new Date(sale.createdAt).toLocaleTimeString("en-PK")}</TableCell>
                        <TableCell className="text-foreground">{sale.counter}</TableCell>
                        <TableCell className="text-foreground">{sale.patientName || "—"}</TableCell>
                        <TableCell className="text-foreground">{sale.items.length}</TableCell>
                        <TableCell className="text-right text-foreground">Rs. {sale.total}</TableCell>
                        <TableCell className="text-right text-muted-foreground">{sale.discount > 0 ? `Rs. ${sale.discount}` : "—"}</TableCell>
                        <TableCell className="text-right font-medium text-foreground">Rs. {sale.netTotal}</TableCell>
                      </TableRow>
                    ))
                  )}
                  {sales.length > 0 && (
                    <TableRow className="font-bold border-t-2 border-border">
                      <TableCell colSpan={5} className="text-foreground">TOTAL</TableCell>
                      <TableCell className="text-right text-foreground">Rs. {sales.reduce((s, sale) => s + sale.total, 0)}</TableCell>
                      <TableCell className="text-right text-foreground">Rs. {totalDiscount}</TableCell>
                      <TableCell className="text-right text-primary">Rs. {totalRevenue}</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tokens">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base text-foreground">
                Today's Tokens — <span className="font-urdu text-sm">آج کے ٹوکن</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-foreground">Token #</TableHead>
                    <TableHead className="text-foreground">Patient</TableHead>
                    <TableHead className="text-foreground">Type</TableHead>
                    <TableHead className="text-foreground">Doctor/Service</TableHead>
                    <TableHead className="text-foreground">Status</TableHead>
                    <TableHead className="text-foreground">Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tokens.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No tokens today</TableCell></TableRow>
                  ) : (
                    tokens.map((token) => (
                      <TableRow key={token.id}>
                        <TableCell className="font-bold text-foreground">{token.number}</TableCell>
                        <TableCell className="text-foreground">{token.patientName}</TableCell>
                        <TableCell><Badge variant="secondary">{token.type.toUpperCase()}</Badge></TableCell>
                        <TableCell className="text-foreground">{token.doctorOrService}</TableCell>
                        <TableCell>
                          <Badge variant={token.status === "completed" ? "default" : token.status === "cancelled" ? "destructive" : "secondary"}>
                            {token.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{new Date(token.createdAt).toLocaleTimeString("en-PK")}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stock">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base text-foreground">
                Stock Summary — <span className="font-urdu text-sm">اسٹاک خلاصہ</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {warehouses.map((wh) => {
                  const whMeds = medicines.filter((m) => m.warehouseId === wh.id);
                  return (
                    <div key={wh.id}>
                      <h3 className="text-sm font-semibold text-foreground mb-2">
                        {wh.name} — <span className="font-urdu text-xs">{wh.nameUrdu}</span>
                      </h3>
                      <div className="overflow-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="text-foreground">Medicine</TableHead>
                              <TableHead className="text-foreground">Batch</TableHead>
                              <TableHead className="text-foreground">Expiry</TableHead>
                              <TableHead className="text-right text-foreground">Stock</TableHead>
                              <TableHead className="text-foreground">Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {whMeds.map((med) => {
                              const isLow = med.stock <= med.reorderLevel;
                              return (
                                <TableRow key={med.id}>
                                  <TableCell className="font-medium text-foreground">{med.name}</TableCell>
                                  <TableCell className="text-muted-foreground">{med.batchNo}</TableCell>
                                  <TableCell className="text-muted-foreground">{new Date(med.expiryDate).toLocaleDateString()}</TableCell>
                                  <TableCell className={`text-right font-medium ${isLow ? "text-destructive" : "text-foreground"}`}>{med.stock}</TableCell>
                                  <TableCell>
                                    {isLow ? <Badge variant="destructive">Low</Badge> : <Badge variant="secondary">OK</Badge>}
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, sub }: { icon: any; label: string; value: string | number; sub: string }) {
  return (
    <Card className="border-border">
      <CardContent className="p-4 flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{sub}</p>
        </div>
      </CardContent>
    </Card>
  );
}
