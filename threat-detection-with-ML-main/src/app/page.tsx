import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  Shield,
  Activity,
  Server,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import ThreatChart from "@/components/dashboard/ThreatChart";
import AlertsTimeline from "@/components/dashboard/AlertsTimeline";
import ThreatMap from "@/components/dashboard/ThreatMap";
import RecentAlerts from "@/components/dashboard/RecentAlerts";

const stats = [
  {
    title: "Total Threats Detected",
    value: "1,247",
    change: "+12.5%",
    trend: "up",
    icon: Shield,
    color: "text-destructive",
  },
  {
    title: "Active Alerts",
    value: "23",
    change: "-8.2%",
    trend: "down",
    icon: AlertTriangle,
    color: "text-[#d29922]",
  },
  {
    title: "Events Processed",
    value: "2.4M",
    change: "+24.1%",
    trend: "up",
    icon: Activity,
    color: "text-primary",
  },
  {
    title: "Monitored Endpoints",
    value: "156",
    change: "+3",
    trend: "up",
    icon: Server,
    color: "text-accent",
  },
];

export default function Home() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Security Dashboard
            </h1>
            <p className="text-muted-foreground">
              Real-time threat monitoring and analysis
            </p>
          </div>
          <Badge variant="outline" className="text-primary border-primary">
            <span className="w-2 h-2 bg-primary rounded-full mr-2 animate-pulse" />
            Live Monitoring
          </Badge>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.title} className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-3xl font-bold text-foreground">
                      {stat.value}
                    </p>
                    <div className="flex items-center gap-1">
                      {stat.trend === "up" ? (
                        <ArrowUpRight className="w-4 h-4 text-primary" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-destructive" />
                      )}
                      <span
                        className={
                          stat.trend === "up"
                            ? "text-primary text-sm"
                            : "text-destructive text-sm"
                        }
                      >
                        {stat.change}
                      </span>
                      <span className="text-muted-foreground text-sm">
                        vs last week
                      </span>
                    </div>
                  </div>
                  <div
                    className={`p-3 rounded-lg bg-secondary ${stat.color}`}
                  >
                    <stat.icon className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">
                Threat Detection Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ThreatChart />
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">
                Alert Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AlertsTimeline />
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">
                Threat Origin Map
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ThreatMap />
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Recent Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <RecentAlerts />
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
