"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
  Search,
  Filter,
  Download,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Clock,
  Server,
} from "lucide-react";
import { useState } from "react";

type LogEntry = {
  id: number;
  timestamp: string;
  level: string;
  source: string;
  service: string;
  message: string;
  details: Record<string, unknown>;
};

const baseLogs: LogEntry[] = [
  {
    id: 1,
    timestamp: "2024-01-15 14:32:18.452",
    level: "ERROR",
    source: "firewall-01",
    service: "iptables",
    message: "Dropped incoming connection from 45.33.32.156:22 - rate limit exceeded",
    details: {
      protocol: "TCP",
      src_port: 54231,
      dst_port: 22,
      action: "DROP",
      rule: "SSH_BRUTEFORCE",
    },
  },
  {
    id: 2,
    timestamp: "2024-01-15 14:32:17.891",
    level: "WARN",
    source: "endpoint-042",
    service: "defender",
    message: "Suspicious file quarantined: C:\\Windows\\Temp\\update.exe",
    details: {
      file_hash: "a3c2f1d4e5b6c7d8e9f0a1b2c3d4e5f6",
      detection: "Trojan.GenericKD.46584215",
      action: "QUARANTINE",
    },
  },
  {
    id: 3,
    timestamp: "2024-01-15 14:32:16.234",
    level: "INFO",
    source: "auth-server",
    service: "ldap",
    message: "User authentication successful: admin@company.com from 10.0.1.45",
    details: {
      method: "KERBEROS",
      session_id: "sess_abc123",
      mfa_used: true,
    },
  },
  {
    id: 4,
    timestamp: "2024-01-15 14:32:15.678",
    level: "ERROR",
    source: "web-server-03",
    service: "nginx",
    message: "SQL injection attempt blocked: SELECT * FROM users WHERE id=1 OR 1=1",
    details: {
      client_ip: "103.25.67.89",
      uri: "/api/users",
      method: "POST",
      waf_rule: "SQL_INJECTION_001",
    },
  },
  {
    id: 5,
    timestamp: "2024-01-15 14:32:14.123",
    level: "DEBUG",
    source: "database-02",
    service: "postgresql",
    message: "Query executed in 234ms: SELECT COUNT(*) FROM events WHERE timestamp > NOW() - INTERVAL '1 hour'",
    details: {
      query_id: "q_789xyz",
      rows_returned: 15847,
      cache_hit: false,
    },
  },
  {
    id: 6,
    timestamp: "2024-01-15 14:32:13.567",
    level: "WARN",
    source: "mail-gateway",
    service: "postfix",
    message: "Phishing email blocked from: noreply@suspicious-bank.com",
    details: {
      subject: "Urgent: Verify your account",
      recipients: 5,
      spam_score: 9.8,
      action: "REJECT",
    },
  },
  {
    id: 7,
    timestamp: "2024-01-15 14:32:12.901",
    level: "INFO",
    source: "vpn-gateway",
    service: "openvpn",
    message: "VPN connection established: user.remote@company.com",
    details: {
      client_ip: "73.45.123.89",
      assigned_ip: "10.8.0.45",
      cipher: "AES-256-GCM",
    },
  },
  {
    id: 8,
    timestamp: "2024-01-15 14:32:11.345",
    level: "ERROR",
    source: "ids-sensor-01",
    service: "suricata",
    message: "Alert: ET SCAN Potential SSH Scan detected from 185.220.101.45",
    details: {
      signature_id: 2001219,
      category: "Attempted Information Leak",
      severity: 2,
    },
  },
];

const levelColors = {
  ERROR: "bg-destructive text-destructive-foreground",
  WARN: "bg-[#d29922] text-[#0d1117]",
  INFO: "bg-accent text-accent-foreground",
  DEBUG: "bg-muted text-muted-foreground",
};

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>(baseLogs);
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [expandedLogs, setExpandedLogs] = useState<number[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const toggleExpand = (id: number) => {
    setExpandedLogs((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.service.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = levelFilter === "all" || log.level === levelFilter;
    const matchesSource = sourceFilter === "all" || log.source === sourceFilter;
    return matchesSearch && matchesLevel && matchesSource;
  });

  const sources = [...new Set(logs.map((log) => log.source))];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      const ts = `2024-01-15 ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${String(now.getMilliseconds()).padStart(3, "0")}`;
      const newLog: LogEntry = {
        id: logs.length + 1,
        timestamp: ts,
        level: ["INFO", "WARN", "ERROR"][Math.floor(Math.random() * 3)],
        source: sources[Math.floor(Math.random() * sources.length)],
        service: "monitor",
        message: "Log stream refreshed — connection heartbeat OK",
        details: { action: "REFRESH", triggered_by: "user" },
      };
      setLogs((prev) => [newLog, ...prev]);
      setIsRefreshing(false);
    }, 900);
  };

  const handleExport = () => {
    const lines = filteredLogs.map(
      (l) => `[${l.timestamp}] [${l.level}] [${l.source}/${l.service}] ${l.message}`
    );
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "security-logs.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">System Logs</h1>
            <p className="text-muted-foreground">
              Search and analyze security event logs
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-[300px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search logs by message, source, or service..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-input border-border font-mono"
                  />
                </div>
              </div>
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger className="w-[130px] bg-input border-border">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="ERROR">Error</SelectItem>
                  <SelectItem value="WARN">Warning</SelectItem>
                  <SelectItem value="INFO">Info</SelectItem>
                  <SelectItem value="DEBUG">Debug</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                <SelectTrigger className="w-[160px] bg-input border-border">
                  <Server className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  {sources.map((source) => (
                    <SelectItem key={source} value={source}>
                      {source}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Logs List */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-foreground flex items-center justify-between">
              <span>Log Events ({filteredLogs.length})</span>
              <Badge variant="outline" className="text-primary border-primary">
                <Clock className="w-3 h-3 mr-1" />
                Real-time
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[600px]">
              <div className="divide-y divide-border">
                {filteredLogs.map((log) => (
                  <div
                    key={log.id}
                    className="hover:bg-secondary/30 transition-colors"
                  >
                    <div
                      className="flex items-start gap-3 p-4 cursor-pointer"
                      onClick={() => toggleExpand(log.id)}
                    >
                      <button className="mt-1">
                        {expandedLogs.includes(log.id) ? (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-mono text-xs text-muted-foreground">
                            {log.timestamp}
                          </span>
                          <Badge
                            className={cn(
                              "text-xs",
                              levelColors[log.level as keyof typeof levelColors]
                            )}
                          >
                            {log.level}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="text-xs border-border text-muted-foreground"
                          >
                            {log.source}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="text-xs border-border text-muted-foreground"
                          >
                            {log.service}
                          </Badge>
                        </div>
                        <p className="font-mono text-sm text-foreground">
                          {log.message}
                        </p>
                      </div>
                    </div>
                    {expandedLogs.includes(log.id) && (
                      <div className="px-11 pb-4">
                        <div className="bg-secondary/50 rounded-lg p-4 font-mono text-sm">
                          <pre className="text-muted-foreground whitespace-pre-wrap">
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
