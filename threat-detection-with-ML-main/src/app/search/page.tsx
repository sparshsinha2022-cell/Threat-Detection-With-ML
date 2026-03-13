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
import { Suspense } from "react";
import {
  Search as SearchIcon,
  Clock,
  Star,
  Trash2,
  Play,
  X,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";

type SavedSearch = { id: number; name: string; query: string; hits: number };
type RecentSearch = { query: string; time: string };
type SearchResult = { id: number; timestamp: string; source: string; message: string; highlight: string };

const allResults: SearchResult[] = [
  {
    id: 1,
    timestamp: "2024-01-15 14:32:18",
    source: "firewall-01",
    message: "Dropped connection from 45.33.32.156 - SSH brute force detected",
    highlight: "SSH brute force",
  },
  {
    id: 2,
    timestamp: "2024-01-15 14:28:45",
    source: "ids-sensor-01",
    message: "Alert: Potential SQL injection attempt on /api/users endpoint",
    highlight: "SQL injection",
  },
  {
    id: 3,
    timestamp: "2024-01-15 14:25:12",
    source: "mail-gateway",
    message: "Blocked phishing email from spoofed@bank.com targeting finance team",
    highlight: "phishing email",
  },
  {
    id: 4,
    timestamp: "2024-01-15 14:20:08",
    source: "endpoint-042",
    message: "Malware quarantined: Trojan.GenericKD detected in temp folder",
    highlight: "Malware",
  },
  {
    id: 5,
    timestamp: "2024-01-15 14:15:33",
    source: "web-server-03",
    message: "Blocked XSS attempt: <script>alert(1)</script> in form field",
    highlight: "XSS",
  },
];

const initialSavedSearches: SavedSearch[] = [
  { id: 1, name: "Failed SSH Logins", query: "level:ERROR AND service:ssh", hits: 234 },
  { id: 2, name: "Malware Detections", query: "type:malware AND severity:critical", hits: 56 },
  { id: 3, name: "SQL Injection Attempts", query: "message:*SQL*injection*", hits: 89 },
  { id: 4, name: "Phishing Emails", query: "service:mail AND level:WARN", hits: 143 },
];

const initialRecentSearches: RecentSearch[] = [
  { query: "source:firewall-01 AND action:DROP", time: "5 min ago" },
  { query: "level:ERROR", time: "15 min ago" },
  { query: "service:nginx AND status:500", time: "1 hour ago" },
  { query: "user:admin AND action:login", time: "2 hours ago" },
];

function highlightText(message: string, term: string) {
  if (!term) return <span>{message}</span>;
  const parts = message.split(new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === term.toLowerCase() ? (
          <mark key={i} className="bg-[#d29922]/30 text-[#d29922] px-1 rounded">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function SearchContent() {
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") ?? "");
  const [timeRange, setTimeRange] = useState("24h");
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>(initialSavedSearches);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>(initialRecentSearches);

  const runSearch = useCallback((q: string) => {
    if (!q.trim()) return;
    const lower = q.toLowerCase();
    const filtered = allResults.filter(
      (r) =>
        r.message.toLowerCase().includes(lower) ||
        r.source.toLowerCase().includes(lower) ||
        r.highlight.toLowerCase().includes(lower)
    );
    setResults(filtered.length > 0 ? filtered : allResults);
    setHasSearched(true);
    // Add to recent
    setRecentSearches((prev) => {
      const without = prev.filter((s) => s.query !== q);
      return [{ query: q, time: "just now" }, ...without].slice(0, 6);
    });
  }, []);

  // Auto-run if query param provided (from header search)
  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setSearchQuery(q);
      runSearch(q);
    }
  }, [searchParams, runSearch]);

  const handleSearch = () => runSearch(searchQuery);

  const loadQuery = (q: string) => {
    setSearchQuery(q);
    runSearch(q);
  };

  const deleteSaved = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedSearches((prev) => prev.filter((s) => s.id !== id));
  };

  const deleteRecent = (query: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches((prev) => prev.filter((s) => s.query !== query));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Search</h1>
          <p className="text-muted-foreground">
            Search across all security events and logs
          </p>
        </div>

        {/* Search Bar */}
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Enter search query (e.g., level:ERROR AND source:firewall-01)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="pl-12 h-12 text-lg bg-input border-border font-mono"
                />
                {searchQuery && (
                  <button
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => { setSearchQuery(""); setHasSearched(false); }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-[140px] h-12 bg-input border-border">
                  <Clock className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15m">Last 15 min</SelectItem>
                  <SelectItem value="1h">Last 1 hour</SelectItem>
                  <SelectItem value="24h">Last 24 hours</SelectItem>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={handleSearch}
                className="h-12 px-6 bg-primary text-primary-foreground"
              >
                <Play className="w-4 h-4 mr-2" />
                Search
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Sidebar - Saved & Recent */}
          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <Star className="w-4 h-4 text-[#d29922]" />
                  Saved Searches
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {savedSearches.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-2">No saved searches</p>
                )}
                {savedSearches.map((search) => (
                  <div
                    key={search.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer group"
                    onClick={() => loadQuery(search.query)}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {search.name}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono truncate max-w-[160px]">
                        {search.query}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Badge variant="outline" className="text-xs">
                        {search.hits}
                      </Badge>
                      <button
                        className="opacity-0 group-hover:opacity-100 transition-opacity ml-1 text-muted-foreground hover:text-destructive"
                        onClick={(e) => deleteSaved(search.id, e)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Recent Searches
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentSearches.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-2">No recent searches</p>
                )}
                {recentSearches.map((search, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer group"
                    onClick={() => loadQuery(search.query)}
                  >
                    <p className="text-sm text-foreground font-mono truncate max-w-[180px]">
                      {search.query}
                    </p>
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-muted-foreground">{search.time}</span>
                      <button
                        className="opacity-0 group-hover:opacity-100 transition-opacity ml-1 text-muted-foreground hover:text-destructive"
                        onClick={(e) => deleteRecent(search.query, e)}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Search Results */}
          <Card className="lg:col-span-2 bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">
                {hasSearched
                  ? `Search Results (${results.length})`
                  : "Enter a query to search"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {hasSearched ? (
                <ScrollArea className="h-[500px]">
                  <div className="space-y-3">
                    {results.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
                        <SearchIcon className="w-12 h-12 mb-3 opacity-20" />
                        <p>No results found for &ldquo;{searchQuery}&rdquo;</p>
                      </div>
                    ) : (
                      results.map((result) => (
                        <div
                          key={result.id}
                          className="p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-xs text-muted-foreground font-mono">
                              {result.timestamp}
                            </span>
                            <Badge
                              variant="outline"
                              className="text-xs border-border"
                            >
                              {result.source}
                            </Badge>
                          </div>
                          <p className="text-sm text-foreground font-mono">
                            {highlightText(result.message, searchQuery)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              ) : (
                <div className="flex flex-col items-center justify-center h-[400px] text-muted-foreground">
                  <SearchIcon className="w-16 h-16 mb-4 opacity-20" />
                  <p className="text-lg">Start searching your security data</p>
                  <p className="text-sm mt-2">
                    Use query syntax like: level:ERROR AND source:firewall-01
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center text-muted-foreground">Loading...</div>}>
      <SearchContent />
    </Suspense>
  );
}
