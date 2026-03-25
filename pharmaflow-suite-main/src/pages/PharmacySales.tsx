import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getMedicines, createSale, getTodaySales, type SaleItem, type Sale } from "@/lib/store";
import { ShoppingCart, Search, Plus, Minus, Trash2, Receipt, X } from "lucide-react";
import { toast } from "sonner";

export default function PharmacySales() {
  const [counter, setCounter] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [patientName, setPatientName] = useState("");
  const [discount, setDiscount] = useState(0);
  const [todaySales, setTodaySales] = useState<Sale[]>(getTodaySales());
  const [showReceipt, setShowReceipt] = useState<Sale | null>(null);

  const medicines = getMedicines();

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return medicines.filter(
      (m) =>
        m.stock > 0 &&
        (m.name.toLowerCase().includes(q) || m.genericName.toLowerCase().includes(q) || m.category.toLowerCase().includes(q))
    ).slice(0, 10);
  }, [searchQuery, medicines]);

  const addToCart = (med: typeof medicines[0]) => {
    const existing = cart.find((c) => c.medicineId === med.id);
    if (existing) {
      if (existing.quantity >= med.stock) {
        toast.error("Not enough stock");
        return;
      }
      setCart(cart.map((c) => c.medicineId === med.id ? { ...c, quantity: c.quantity + 1, total: (c.quantity + 1) * c.unitPrice } : c));
    } else {
      setCart([...cart, { medicineId: med.id, medicineName: med.name, quantity: 1, unitPrice: med.unitPrice, total: med.unitPrice }]);
    }
    setSearchQuery("");
  };

  const updateQty = (medId: string, delta: number) => {
    const med = medicines.find((m) => m.id === medId);
    setCart(cart.map((c) => {
      if (c.medicineId !== medId) return c;
      const newQty = Math.max(1, Math.min(c.quantity + delta, med?.stock ?? 999));
      return { ...c, quantity: newQty, total: newQty * c.unitPrice };
    }));
  };

  const removeFromCart = (medId: string) => setCart(cart.filter((c) => c.medicineId !== medId));

  const subtotal = cart.reduce((s, c) => s + c.total, 0);
  const netTotal = Math.max(0, subtotal - discount);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const sale = createSale({
      counter,
      items: cart,
      total: subtotal,
      discount,
      netTotal,
      patientName: patientName || undefined,
    });
    toast.success(`Sale completed — Rs. ${netTotal}`);
    setShowReceipt(sale);
    setCart([]);
    setDiscount(0);
    setPatientName("");
    setTodaySales(getTodaySales());
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pharmacy Sales</h1>
          <p className="text-sm text-muted-foreground font-urdu">فارمیسی سیلز — دوائی فروخت</p>
        </div>
        <Select value={String(counter)} onValueChange={(v) => setCounter(Number(v))}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Counter 1</SelectItem>
            <SelectItem value="2">Counter 2</SelectItem>
            <SelectItem value="3">Counter 3</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Search & Cart */}
        <div className="lg:col-span-3 space-y-4">
          {/* Medicine Search */}
          <Card className="border-border">
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search medicine / دوائی تلاش کریں..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              {filtered.length > 0 && (
                <div className="mt-2 border border-border rounded-lg overflow-hidden">
                  {filtered.map((med) => (
                    <button
                      key={med.id}
                      onClick={() => addToCart(med)}
                      className="flex w-full items-center justify-between p-3 text-left hover:bg-muted transition-colors border-b border-border last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">{med.name}</p>
                        <p className="text-xs text-muted-foreground">{med.genericName} · {med.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground">Rs. {med.unitPrice}</p>
                        <p className="text-xs text-muted-foreground">Stock: {med.stock}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cart */}
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-foreground flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-primary" />
                Cart ({cart.length} items)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {cart.length === 0 ? (
                <p className="text-center text-muted-foreground py-6 text-sm">Search and add medicines to cart</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-foreground">Medicine</TableHead>
                      <TableHead className="text-center text-foreground">Qty</TableHead>
                      <TableHead className="text-right text-foreground">Price</TableHead>
                      <TableHead className="text-right text-foreground">Total</TableHead>
                      <TableHead className="w-10" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cart.map((item) => (
                      <TableRow key={item.medicineId}>
                        <TableCell className="text-sm text-foreground">{item.medicineName}</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-1">
                            <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => updateQty(item.medicineId, -1)}>
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center text-sm font-medium text-foreground">{item.quantity}</span>
                            <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => updateQty(item.medicineId, 1)}>
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-right text-sm text-foreground">Rs. {item.unitPrice}</TableCell>
                        <TableCell className="text-right text-sm font-medium text-foreground">Rs. {item.total}</TableCell>
                        <TableCell>
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => removeFromCart(item.medicineId)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Checkout Panel */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-foreground">Checkout — <span className="font-urdu text-sm">بل</span></CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input placeholder="Patient Name (optional)" value={patientName} onChange={(e) => setPatientName(e.target.value)} />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-foreground">
                  <span>Subtotal</span>
                  <span className="font-medium">Rs. {subtotal}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-foreground">Discount</span>
                  <Input
                    type="number"
                    min={0}
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    className="w-28 text-right"
                  />
                </div>
                <div className="border-t border-border pt-2 flex justify-between text-foreground">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-bold text-lg text-primary">Rs. {netTotal}</span>
                </div>
              </div>
              <Button className="w-full" size="lg" disabled={cart.length === 0} onClick={handleCheckout}>
                <Receipt className="h-4 w-4 mr-2" /> Complete Sale
              </Button>
            </CardContent>
          </Card>

          {/* Today's Sales */}
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-foreground">Today's Sales ({todaySales.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-60 overflow-auto">
                {todaySales.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No sales today</p>
                ) : (
                  todaySales.slice().reverse().map((sale) => (
                    <button
                      key={sale.id}
                      onClick={() => setShowReceipt(sale)}
                      className="flex w-full items-center justify-between rounded-lg border border-border p-3 text-left hover:bg-muted transition-colors"
                    >
                      <div>
                        <p className="text-xs font-medium text-foreground">Counter {sale.counter}{sale.patientName ? ` · ${sale.patientName}` : ""}</p>
                        <p className="text-[10px] text-muted-foreground">{new Date(sale.createdAt).toLocaleTimeString("en-PK")}</p>
                      </div>
                      <Badge variant="secondary">Rs. {sale.netTotal}</Badge>
                    </button>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50" onClick={() => setShowReceipt(null)}>
          <div className="bg-card rounded-xl shadow-xl w-full max-w-md mx-4 p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-foreground">Receipt — <span className="font-urdu text-sm">رسید</span></h3>
              <Button size="icon" variant="ghost" onClick={() => setShowReceipt(null)}><X className="h-4 w-4" /></Button>
            </div>
            <div className="text-center mb-4 border-b border-border pb-3">
              <p className="font-bold text-foreground">MedFlow Hospital</p>
              <p className="text-xs text-muted-foreground">Counter {showReceipt.counter} · {new Date(showReceipt.createdAt).toLocaleString("en-PK")}</p>
              {showReceipt.patientName && <p className="text-xs text-muted-foreground">Patient: {showReceipt.patientName}</p>}
            </div>
            <table className="w-full text-sm mb-4">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-1 text-foreground">Item</th>
                  <th className="text-center text-foreground">Qty</th>
                  <th className="text-right text-foreground">Total</th>
                </tr>
              </thead>
              <tbody>
                {showReceipt.items.map((item, i) => (
                  <tr key={i} className="border-b border-border/50">
                    <td className="py-1 text-foreground">{item.medicineName}</td>
                    <td className="text-center text-foreground">{item.quantity}</td>
                    <td className="text-right text-foreground">Rs. {item.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-foreground"><span>Subtotal</span><span>Rs. {showReceipt.total}</span></div>
              {showReceipt.discount > 0 && <div className="flex justify-between text-muted-foreground"><span>Discount</span><span>-Rs. {showReceipt.discount}</span></div>}
              <div className="flex justify-between font-bold text-lg border-t border-border pt-2 text-foreground"><span>Total</span><span className="text-primary">Rs. {showReceipt.netTotal}</span></div>
            </div>
            <Button className="w-full mt-4" variant="outline" onClick={() => window.print()}>Print Receipt</Button>
          </div>
        </div>
      )}
    </div>
  );
}
