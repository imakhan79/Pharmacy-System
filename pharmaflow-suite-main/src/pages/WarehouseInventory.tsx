import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getMedicines,
  getWarehouses,
  addMedicine,
  createStockTransfer,
  getStockTransfers,
  type Medicine,
} from "@/lib/store";
import { Warehouse, ArrowRightLeft, Plus, Search, Package, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function WarehouseInventory() {
  const [activeTab, setActiveTab] = useState("stock");
  const [selectedWarehouse, setSelectedWarehouse] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [medicines, setMedicines] = useState(getMedicines());
  const warehouses = getWarehouses();
  const [transfers, setTransfers] = useState(getStockTransfers());

  // Transfer form
  const [transferFrom, setTransferFrom] = useState("");
  const [transferTo, setTransferTo] = useState("");
  const [transferMed, setTransferMed] = useState("");
  const [transferQty, setTransferQty] = useState(1);

  // Add medicine form
  const [showAdd, setShowAdd] = useState(false);
  const [newMed, setNewMed] = useState({ name: "", genericName: "", category: "", batchNo: "", expiryDate: "", unitPrice: 0, stock: 0, warehouseId: "wh-main", reorderLevel: 20 });

  const filtered = useMemo(() => {
    let list = medicines;
    if (selectedWarehouse !== "all") list = list.filter((m) => m.warehouseId === selectedWarehouse);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((m) => m.name.toLowerCase().includes(q) || m.genericName.toLowerCase().includes(q) || m.batchNo.toLowerCase().includes(q));
    }
    return list;
  }, [medicines, selectedWarehouse, searchQuery]);

  const handleTransfer = () => {
    if (!transferFrom || !transferTo || !transferMed || transferQty < 1 || transferFrom === transferTo) {
      toast.error("Please fill all transfer fields correctly");
      return;
    }
    const med = medicines.find((m) => m.id === transferMed);
    if (!med || med.stock < transferQty) {
      toast.error("Insufficient stock for transfer");
      return;
    }
    createStockTransfer({ fromWarehouseId: transferFrom, toWarehouseId: transferTo, medicineId: transferMed, medicineName: med.name, quantity: transferQty });
    toast.success(`Transferred ${transferQty}× ${med.name}`);
    setMedicines(getMedicines());
    setTransfers(getStockTransfers());
    setTransferMed("");
    setTransferQty(1);
  };

  const handleAddMedicine = () => {
    if (!newMed.name || !newMed.genericName || !newMed.batchNo || !newMed.expiryDate) {
      toast.error("Please fill required fields");
      return;
    }
    addMedicine(newMed);
    toast.success(`Added ${newMed.name}`);
    setMedicines(getMedicines());
    setShowAdd(false);
    setNewMed({ name: "", genericName: "", category: "", batchNo: "", expiryDate: "", unitPrice: 0, stock: 0, warehouseId: "wh-main", reorderLevel: 20 });
  };

  const transferableMeds = useMemo(() => {
    if (!transferFrom) return [];
    return medicines.filter((m) => m.warehouseId === transferFrom && m.stock > 0);
  }, [medicines, transferFrom]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Warehouse & Inventory</h1>
          <p className="text-sm text-muted-foreground font-urdu">گودام اور اسٹاک مینجمنٹ</p>
        </div>
        <Button onClick={() => setShowAdd(!showAdd)}>
          <Plus className="h-4 w-4 mr-1" /> Add Medicine
        </Button>
      </div>

      {/* Warehouse Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {warehouses.map((wh) => {
          const whMeds = medicines.filter((m) => m.warehouseId === wh.id);
          const totalItems = whMeds.reduce((s, m) => s + m.stock, 0);
          const lowStock = whMeds.filter((m) => m.stock <= m.reorderLevel).length;
          return (
            <Card
              key={wh.id}
              className={`cursor-pointer transition-colors border-border ${selectedWarehouse === wh.id ? "ring-2 ring-primary" : ""}`}
              onClick={() => setSelectedWarehouse(selectedWarehouse === wh.id ? "all" : wh.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-foreground">{wh.name}</span>
                </div>
                <p className="text-[10px] text-muted-foreground font-urdu mb-2">{wh.nameUrdu}</p>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">{whMeds.length} types · {totalItems} units</span>
                  {lowStock > 0 && <Badge variant="destructive" className="text-[10px]">{lowStock} low</Badge>}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="stock">Stock List</TabsTrigger>
          <TabsTrigger value="transfer">Transfer Stock</TabsTrigger>
          <TabsTrigger value="history">Transfer History</TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="space-y-4">
          {/* Add Medicine Form */}
          {showAdd && (
            <Card className="border-primary/20">
              <CardHeader className="pb-2"><CardTitle className="text-sm text-foreground">Add New Medicine</CardTitle></CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Input placeholder="Name *" value={newMed.name} onChange={(e) => setNewMed({ ...newMed, name: e.target.value })} />
                  <Input placeholder="Generic Name *" value={newMed.genericName} onChange={(e) => setNewMed({ ...newMed, genericName: e.target.value })} />
                  <Input placeholder="Category" value={newMed.category} onChange={(e) => setNewMed({ ...newMed, category: e.target.value })} />
                  <Input placeholder="Batch No *" value={newMed.batchNo} onChange={(e) => setNewMed({ ...newMed, batchNo: e.target.value })} />
                  <Input type="date" placeholder="Expiry *" value={newMed.expiryDate} onChange={(e) => setNewMed({ ...newMed, expiryDate: e.target.value })} />
                  <Input type="number" placeholder="Unit Price" value={newMed.unitPrice || ""} onChange={(e) => setNewMed({ ...newMed, unitPrice: Number(e.target.value) })} />
                  <Input type="number" placeholder="Stock Qty" value={newMed.stock || ""} onChange={(e) => setNewMed({ ...newMed, stock: Number(e.target.value) })} />
                  <Select value={newMed.warehouseId} onValueChange={(v) => setNewMed({ ...newMed, warehouseId: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {warehouses.map((wh) => <SelectItem key={wh.id} value={wh.id}>{wh.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button className="mt-3" onClick={handleAddMedicine}>Save Medicine</Button>
              </CardContent>
            </Card>
          )}

          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search medicine..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>

          {/* Stock Table */}
          <Card className="border-border">
            <CardContent className="p-0">
              <div className="overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-foreground">Medicine</TableHead>
                      <TableHead className="text-foreground">Generic</TableHead>
                      <TableHead className="text-foreground">Category</TableHead>
                      <TableHead className="text-foreground">Batch</TableHead>
                      <TableHead className="text-foreground">Expiry</TableHead>
                      <TableHead className="text-right text-foreground">Price</TableHead>
                      <TableHead className="text-right text-foreground">Stock</TableHead>
                      <TableHead className="text-foreground">Warehouse</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((med) => {
                      const wh = warehouses.find((w) => w.id === med.warehouseId);
                      const isLow = med.stock <= med.reorderLevel;
                      const isExpiring = new Date(med.expiryDate) <= new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
                      return (
                        <TableRow key={med.id + med.warehouseId}>
                          <TableCell className="font-medium text-foreground">{med.name}</TableCell>
                          <TableCell className="text-muted-foreground">{med.genericName}</TableCell>
                          <TableCell><Badge variant="secondary">{med.category}</Badge></TableCell>
                          <TableCell className="text-muted-foreground">{med.batchNo}</TableCell>
                          <TableCell>
                            <span className={isExpiring ? "text-destructive font-medium" : "text-muted-foreground"}>
                              {new Date(med.expiryDate).toLocaleDateString()}
                            </span>
                          </TableCell>
                          <TableCell className="text-right text-foreground">Rs. {med.unitPrice}</TableCell>
                          <TableCell className="text-right">
                            <span className={isLow ? "text-destructive font-bold" : "text-foreground font-medium"}>
                              {med.stock}
                            </span>
                            {isLow && <AlertTriangle className="inline h-3 w-3 ml-1 text-warning" />}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-xs">{wh?.name}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transfer">
          <Card className="border-border max-w-2xl">
            <CardHeader>
              <CardTitle className="text-base text-foreground flex items-center gap-2">
                <ArrowRightLeft className="h-4 w-4 text-primary" />
                Stock Transfer — <span className="font-urdu text-sm">اسٹاک ٹرانسفر</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm text-foreground mb-1 block">From Warehouse</label>
                  <Select value={transferFrom} onValueChange={(v) => { setTransferFrom(v); setTransferMed(""); }}>
                    <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                    <SelectContent>
                      {warehouses.map((wh) => <SelectItem key={wh.id} value={wh.id}>{wh.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm text-foreground mb-1 block">To Warehouse</label>
                  <Select value={transferTo} onValueChange={setTransferTo}>
                    <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                    <SelectContent>
                      {warehouses.filter((w) => w.id !== transferFrom).map((wh) => <SelectItem key={wh.id} value={wh.id}>{wh.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-sm text-foreground mb-1 block">Medicine</label>
                <Select value={transferMed} onValueChange={setTransferMed}>
                  <SelectTrigger><SelectValue placeholder="Select medicine..." /></SelectTrigger>
                  <SelectContent>
                    {transferableMeds.map((m) => <SelectItem key={m.id} value={m.id}>{m.name} (Stock: {m.stock})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-foreground mb-1 block">Quantity</label>
                <Input type="number" min={1} value={transferQty} onChange={(e) => setTransferQty(Number(e.target.value))} className="max-w-xs" />
              </div>
              <Button onClick={handleTransfer} disabled={!transferFrom || !transferTo || !transferMed || transferQty < 1}>
                <ArrowRightLeft className="h-4 w-4 mr-1" /> Transfer Stock
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card className="border-border">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-foreground">Date</TableHead>
                    <TableHead className="text-foreground">Medicine</TableHead>
                    <TableHead className="text-foreground">From</TableHead>
                    <TableHead className="text-foreground">To</TableHead>
                    <TableHead className="text-right text-foreground">Qty</TableHead>
                    <TableHead className="text-foreground">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transfers.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No transfers yet</TableCell></TableRow>
                  ) : (
                    transfers.slice().reverse().map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="text-muted-foreground text-xs">{new Date(t.createdAt).toLocaleString("en-PK")}</TableCell>
                        <TableCell className="font-medium text-foreground">{t.medicineName}</TableCell>
                        <TableCell className="text-muted-foreground">{warehouses.find((w) => w.id === t.fromWarehouseId)?.name}</TableCell>
                        <TableCell className="text-muted-foreground">{warehouses.find((w) => w.id === t.toWarehouseId)?.name}</TableCell>
                        <TableCell className="text-right text-foreground">{t.quantity}</TableCell>
                        <TableCell><Badge variant="secondary" className="bg-success/10 text-success">Completed</Badge></TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
