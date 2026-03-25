import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  createToken,
  getTodayTokens,
  updateTokenStatus,
  getDoctors,
  getServices,
  type Token,
} from "@/lib/store";
import { Ticket, UserCheck, Clock, CheckCircle, XCircle, Plus } from "lucide-react";

const statusColors: Record<Token["status"], string> = {
  waiting: "bg-warning text-warning-foreground",
  "in-progress": "bg-info text-info-foreground",
  completed: "bg-success text-success-foreground",
  cancelled: "bg-destructive text-destructive-foreground",
};

const statusLabelsUrdu: Record<Token["status"], string> = {
  waiting: "انتظار",
  "in-progress": "جاری",
  completed: "مکمل",
  cancelled: "منسوخ",
};

export default function TokenSystem() {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [patientName, setPatientName] = useState("");
  const [type, setType] = useState<"opd" | "service">("opd");
  const [selectedTarget, setSelectedTarget] = useState("");

  const refresh = () => setTokens(getTodayTokens());

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleCreate = () => {
    if (!patientName.trim() || !selectedTarget) return;
    createToken(patientName.trim(), type, selectedTarget);
    setPatientName("");
    setSelectedTarget("");
    refresh();
  };

  const handleStatusChange = (id: string, status: Token["status"]) => {
    updateTokenStatus(id, status);
    refresh();
  };

  const doctors = getDoctors();
  const services = getServices();
  const targets = type === "opd" ? doctors : services;

  const waiting = tokens.filter((t) => t.status === "waiting");
  const inProgress = tokens.filter((t) => t.status === "in-progress");
  const completed = tokens.filter((t) => t.status === "completed" || t.status === "cancelled");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Token System</h1>
        <p className="text-sm text-muted-foreground font-urdu">ٹوکن سسٹم — مریضوں کی باری</p>
      </div>

      {/* Create Token */}
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="text-base text-foreground flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary" />
            New Token — <span className="font-urdu text-sm">نیا ٹوکن</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Patient Name / مریض کا نام"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="flex-1"
            />
            <Select value={type} onValueChange={(v) => { setType(v as "opd" | "service"); setSelectedTarget(""); }}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="opd">OPD Doctor</SelectItem>
                <SelectItem value="service">Service</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedTarget} onValueChange={setSelectedTarget}>
              <SelectTrigger className="w-52">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                {targets.map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleCreate} disabled={!patientName.trim() || !selectedTarget}>
              <Ticket className="h-4 w-4 mr-1" /> Issue Token
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Token Queue Display */}
      <Tabs defaultValue="waiting" className="space-y-4">
        <TabsList>
          <TabsTrigger value="waiting" className="gap-1">
            <Clock className="h-3.5 w-3.5" /> Waiting ({waiting.length})
          </TabsTrigger>
          <TabsTrigger value="in-progress" className="gap-1">
            <UserCheck className="h-3.5 w-3.5" /> In Progress ({inProgress.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="gap-1">
            <CheckCircle className="h-3.5 w-3.5" /> Done ({completed.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="waiting">
          <TokenGrid tokens={waiting} onStatusChange={handleStatusChange} showActions={["in-progress", "cancelled"]} />
        </TabsContent>
        <TabsContent value="in-progress">
          <TokenGrid tokens={inProgress} onStatusChange={handleStatusChange} showActions={["completed", "cancelled"]} />
        </TabsContent>
        <TabsContent value="completed">
          <TokenGrid tokens={completed} onStatusChange={handleStatusChange} showActions={[]} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TokenGrid({
  tokens,
  onStatusChange,
  showActions,
}: {
  tokens: Token[];
  onStatusChange: (id: string, status: Token["status"]) => void;
  showActions: Token["status"][];
}) {
  if (tokens.length === 0) {
    return <p className="text-center text-muted-foreground py-8">No tokens in this queue</p>;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {tokens.map((token) => (
        <Card key={token.id} className="border-border">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-xl">
                {token.number}
              </div>
              <Badge className={statusColors[token.status]}>
                {statusLabelsUrdu[token.status]}
              </Badge>
            </div>
            <p className="font-semibold text-foreground">{token.patientName}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {token.type === "opd" ? "🩺" : "🔬"} {token.doctorOrService}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">
              {new Date(token.createdAt).toLocaleTimeString("en-PK")}
            </p>
            {showActions.length > 0 && (
              <div className="flex gap-2 mt-3">
                {showActions.includes("in-progress") && (
                  <Button size="sm" onClick={() => onStatusChange(token.id, "in-progress")} className="flex-1 text-xs">
                    <UserCheck className="h-3 w-3 mr-1" /> Call
                  </Button>
                )}
                {showActions.includes("completed") && (
                  <Button size="sm" onClick={() => onStatusChange(token.id, "completed")} className="flex-1 text-xs">
                    <CheckCircle className="h-3 w-3 mr-1" /> Done
                  </Button>
                )}
                {showActions.includes("cancelled") && (
                  <Button size="sm" variant="outline" onClick={() => onStatusChange(token.id, "cancelled")} className="text-xs">
                    <XCircle className="h-3 w-3" />
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
