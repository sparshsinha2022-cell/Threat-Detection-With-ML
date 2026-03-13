"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { detectionApi } from "@/lib/api";
import { useState } from "react";
import {
  Brain,
  Activity,
  Target,
  Zap,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertTriangle,
  Upload,
  Play,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";

const modelMetrics = {
  accuracy: 94.7,
  precision: 92.3,
  recall: 96.1,
  f1Score: 94.2,
  lastTrained: "2024-01-14 08:30:00",
  status: "active",
  model: "Random Forest + LSTM Ensemble",
};

const detectionResults = [
  {
    id: 1,
    input: "Network traffic from 45.33.32.156",
    prediction: "Malware",
    confidence: 98.2,
    timestamp: "2024-01-15 14:32:18",
    features: { packets: 1247, bytes: 524288, duration: "5m 23s" },
  },
  {
    id: 2,
    input: "Email attachment scan",
    prediction: "Phishing",
    confidence: 87.5,
    timestamp: "2024-01-15 14:28:45",
    features: { sender: "suspicious.com", links: 3, attachments: 1 },
  },
  {
    id: 3,
    input: "System call sequence analysis",
    prediction: "Normal",
    confidence: 99.1,
    timestamp: "2024-01-15 14:25:12",
    features: { calls: 342, unique: 45, anomaly_score: 0.02 },
  },
  {
    id: 4,
    input: "DNS query pattern",
    prediction: "Botnet C2",
    confidence: 76.8,
    timestamp: "2024-01-15 14:22:33",
    features: { queries: 89, unique_domains: 67, entropy: 4.2 },
  },
  {
    id: 5,
    input: "HTTP request analysis",
    prediction: "SQL Injection",
    confidence: 95.4,
    timestamp: "2024-01-15 14:18:55",
    features: { method: "POST", payload_size: 1024, patterns: 3 },
  },
];

const threatDistribution = [
  { name: "Malware", value: 35, color: "#f85149" },
  { name: "Intrusion", value: 25, color: "#d29922" },
  { name: "Phishing", value: 20, color: "#388bfd" },
  { name: "Anomaly", value: 12, color: "#a371f7" },
  { name: "Normal", value: 8, color: "#3fb950" },
];

const modelPerformance = [
  { metric: "Accuracy", value: 94.7, fullMark: 100 },
  { metric: "Precision", value: 92.3, fullMark: 100 },
  { metric: "Recall", value: 96.1, fullMark: 100 },
  { metric: "F1 Score", value: 94.2, fullMark: 100 },
  { metric: "AUC-ROC", value: 97.8, fullMark: 100 },
  { metric: "Speed", value: 89.5, fullMark: 100 },
];

const predictionColors = {
  Malware: "bg-destructive text-destructive-foreground",
  Phishing: "bg-[#d29922] text-[#0d1117]",
  "SQL Injection": "bg-[#d29922] text-[#0d1117]",
  "Botnet C2": "bg-[#a371f7] text-white",
  Intrusion: "bg-[#f85149] text-white",
  Normal: "bg-[#3fb950] text-[#0d1117]",
  Anomaly: "bg-accent text-accent-foreground",
};

export default function DetectionPage() {
  const [result, setResult] = useState<any>(null);

  const runDetection = async () => {
    const data = { 
      packet_size: 1500, 
      frequency: 80, 
      cpu_usage: 0.9, 
      file_signature: 1 
    };
    try {
      const res = await detectionApi.runDetection(data);
      setResult(res);
    } catch (e) {
      console.error('Detection error:', e);
      setResult({ prediction: 'Error', confidence: 0, error: 'Detection failed' });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              ML Threat Detection
            </h1>
            <p className="text-muted-foreground">
              Machine learning powered threat analysis and classification
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Upload className="w-4 h-4 mr-2" />
              Upload Data
            </Button>
            <Button size="sm" className="bg-primary text-primary-foreground" onClick={runDetection}>
              <Play className="w-4 h-4 mr-2" />
              Run Detection
            </Button>
          </div>
          {result && (
            <Card className="mt-4">
              <CardHeader>
                <CardTitle>Detection Result</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-secondary p-4 rounded-lg font-mono text-sm overflow-auto">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Model Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Model Status</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className="bg-[#3fb950] text-[#0d1117]">
                      <span className="w-2 h-2 bg-[#0d1117]/30 rounded-full mr-1 animate-pulse" />
                      Active
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {modelMetrics.model}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-secondary text-primary">
                  <Brain className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Accuracy</p>
                  <p className="text-3xl font-bold text-foreground mt-1">
                    {modelMetrics.accuracy}%
                  </p>
                  <Progress
                    value={modelMetrics.accuracy}
                    className="mt-2 h-1.5"
                  />
                </div>
                <div className="p-3 rounded-lg bg-secondary text-primary">
                  <Target className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">F1 Score</p>
                  <p className="text-3xl font-bold text-foreground mt-1">
                    {modelMetrics.f1Score}%
                  </p>
                  <Progress value={modelMetrics.f1Score} className="mt-2 h-1.5" />
                </div>
                <div className="p-3 rounded-lg bg-secondary text-[#d29922]">
                  <Zap className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Last Trained</p>
                  <p className="text-lg font-medium text-foreground mt-1">
                    Jan 14, 2024
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    08:30:00 UTC
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-secondary text-accent">
                  <Clock className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">
                Threat Classification Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] flex items-center">
<ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={threatDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {threatDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#161b22",
                        border: "1px solid #30363d",
                        borderRadius: "8px",
                        color: "#e6edf3",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-3">
                  {threatDistribution.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm text-foreground">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-foreground">
                        {item.value}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">
                Model Performance Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
<ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={modelPerformance}>
                    <PolarGrid stroke="#30363d" />
                    <PolarAngleAxis
                      dataKey="metric"
                      tick={{ fill: "#8b949e", fontSize: 12 }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 100]}
                      tick={{ fill: "#8b949e", fontSize: 10 }}
                    />
                    <Radar
                      name="Performance"
                      dataKey="value"
                      stroke="#65d9a5"
                      fill="#65d9a5"
                      fillOpacity={0.3}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#161b22",
                        border: "1px solid #30363d",
                        borderRadius: "8px",
                        color: "#e6edf3",
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detection Results */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Recent Detection Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="results" className="space-y-4">
              <TabsList className="bg-secondary">
                <TabsTrigger value="results">Results</TabsTrigger>
                <TabsTrigger value="features">Feature Analysis</TabsTrigger>
              </TabsList>
              <TabsContent value="results">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-muted-foreground">
                        Input
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Prediction
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Confidence
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Timestamp
                      </TableHead>
                      <TableHead className="text-muted-foreground">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detectionResults.map((result) => (
                      <TableRow
                        key={result.id}
                        className="border-border hover:bg-secondary/50"
                      >
                        <TableCell className="font-medium text-foreground">
                          {result.input}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={cn(
                              predictionColors[
                                result.prediction as keyof typeof predictionColors
                              ]
                            )}
                          >
                            {result.prediction}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress
                              value={result.confidence}
                              className="w-20 h-2"
                            />
                            <span className="text-sm text-muted-foreground">
                              {result.confidence}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {result.timestamp}
                        </TableCell>
                        <TableCell>
                          {result.prediction === "Normal" ? (
                            <CheckCircle className="w-5 h-5 text-[#3fb950]" />
                          ) : (
                            <AlertTriangle className="w-5 h-5 text-[#d29922]" />
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TabsContent>
              <TabsContent value="features">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {detectionResults.map((result) => (
                    <Card
                      key={result.id}
                      className="bg-secondary/30 border-border"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <Badge
                            className={cn(
                              "text-xs",
                              predictionColors[
                                result.prediction as keyof typeof predictionColors
                              ]
                            )}
                          >
                            {result.prediction}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {result.confidence}%
                          </span>
                        </div>
                        <p className="text-sm text-foreground mb-2">
                          {result.input}
                        </p>
                        <div className="space-y-1">
                          {Object.entries(result.features).map(
                            ([key, value]) => (
                              <div
                                key={key}
                                className="flex justify-between text-xs"
                              >
                                <span className="text-muted-foreground">
                                  {key}:
                                </span>
                                <span className="text-foreground font-mono">
                                  {String(value)}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
