import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Paper, Typography, Box, Chip } from "@mui/material";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";

const aggregateActivitiesByDate = (activities) => {
  const map = {};

  activities.forEach((a) => {
    const date = new Date(a.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    if (!map[date]) {
      map[date] = {
        date,
        calories: 0,
        duration: 0,
        count: 0,
      };
    }

    map[date].calories += a.caloriesBurned || 0;
    map[date].duration += a.duration || 0;
    map[date].count += 1;
  });

  return Object.values(map);
};

/* ---------- Custom Tooltip ---------- */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const { calories, duration, count } = payload[0].payload;
  const pace = duration > 0 ? (calories / duration).toFixed(1) : 0;

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2.5,
        background: "rgba(15,23,42,0.95)",
        color: "white",
        boxShadow: "0 12px 30px rgba(0,0,0,0.4)",
        backdropFilter: "blur(10px)",
        minWidth: 160,
      }}
    >
      <Typography fontWeight={700} sx={{ mb: 1, borderBottom: "1px solid rgba(255,255,255,0.15)", pb: 1 }}>
        {label}
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#60a5fa" }} />
        <Typography variant="body2">{calories.toLocaleString()} kcal</Typography>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#a78bfa" }} />
        <Typography variant="body2">{duration} min</Typography>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#34d399" }} />
        <Typography variant="body2">{pace} kcal/min</Typography>
      </Box>
      <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.6)", mt: 0.5, display: "block" }}>
        {count} {count === 1 ? "activity" : "activities"}
      </Typography>
    </Box>
  );
};

/* ---------- Custom Legend ---------- */
const CustomLegend = () => (
  <Box sx={{ display: "flex", justifyContent: "center", gap: 3, mt: 1 }}>
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
      <Box sx={{ width: 12, height: 3, borderRadius: 1, bgcolor: "#60a5fa" }} />
      <Typography variant="caption" sx={{ color: "#94a3b8" }}>Calories (kcal)</Typography>
    </Box>
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
      <Box sx={{ width: 12, height: 3, borderRadius: 1, bgcolor: "#a78bfa" }} />
      <Typography variant="caption" sx={{ color: "#94a3b8" }}>Duration (min)</Typography>
    </Box>
  </Box>
);

const ActivityChart = ({ activities }) => {
  const data = aggregateActivitiesByDate(activities);

  /* Weekly comparison stats */
  const now = new Date();
  const thisWeekStart = new Date(now);
  thisWeekStart.setDate(now.getDate() - now.getDay());
  thisWeekStart.setHours(0, 0, 0, 0);

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  const thisWeek = activities.filter((a) => new Date(a.createdAt) >= thisWeekStart);
  const lastWeek = activities.filter(
    (a) => new Date(a.createdAt) >= lastWeekStart && new Date(a.createdAt) < thisWeekStart
  );

  const thisWeekCals = thisWeek.reduce((s, a) => s + (a.caloriesBurned || 0), 0);
  const lastWeekCals = lastWeek.reduce((s, a) => s + (a.caloriesBurned || 0), 0);
  const thisWeekDur = thisWeek.reduce((s, a) => s + (a.duration || 0), 0);
  const lastWeekDur = lastWeek.reduce((s, a) => s + (a.duration || 0), 0);

  const calChange = lastWeekCals > 0
    ? Math.round(((thisWeekCals - lastWeekCals) / lastWeekCals) * 100)
    : thisWeekCals > 0 ? 100 : 0;
  const durChange = lastWeekDur > 0
    ? Math.round(((thisWeekDur - lastWeekDur) / lastWeekDur) * 100)
    : thisWeekDur > 0 ? 100 : 0;

  /* Peak day */
  const peakDay = data.reduce((max, d) => (d.calories > (max?.calories || 0) ? d : max), data[0]);

  return (
    <Paper
      sx={{
        p: 4,
        borderRadius: 5,
        background:
          "linear-gradient(180deg, rgba(15,23,42,0.97), rgba(2,6,23,0.97))",
      }}
    >
      {/* ---------- Stats Summary ---------- */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
        {/* This Week Calories */}
        <Box
          sx={{
            flex: "1 1 140px",
            p: 2,
            borderRadius: 2.5,
            bgcolor: "rgba(96,165,250,0.1)",
            border: "1px solid rgba(96,165,250,0.2)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.5 }}>
            <LocalFireDepartmentIcon sx={{ fontSize: 16, color: "#60a5fa" }} />
            <Typography variant="caption" sx={{ color: "#94a3b8" }}>
              This Week
            </Typography>
          </Box>
          <Typography variant="h6" fontWeight={700} sx={{ color: "#60a5fa" }}>
            {thisWeekCals.toLocaleString()}
            <Typography component="span" variant="caption" sx={{ color: "#94a3b8", ml: 0.5 }}>
              kcal
            </Typography>
          </Typography>
          {lastWeekCals > 0 && (
            <Chip
              icon={calChange >= 0
                ? <TrendingUpIcon sx={{ fontSize: 14, color: "#34d399 !important" }} />
                : <TrendingDownIcon sx={{ fontSize: 14, color: "#f87171 !important" }} />
              }
              label={`${calChange >= 0 ? "+" : ""}${calChange}% vs last week`}
              size="small"
              sx={{
                mt: 0.5,
                height: 22,
                fontSize: "0.65rem",
                bgcolor: calChange >= 0 ? "rgba(52,211,153,0.15)" : "rgba(248,113,113,0.15)",
                color: calChange >= 0 ? "#34d399" : "#f87171",
                fontWeight: 600,
                "& .MuiChip-icon": { ml: 0.5 },
              }}
            />
          )}
        </Box>

        {/* This Week Duration */}
        <Box
          sx={{
            flex: "1 1 140px",
            p: 2,
            borderRadius: 2.5,
            bgcolor: "rgba(167,139,250,0.1)",
            border: "1px solid rgba(167,139,250,0.2)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.5 }}>
            <AccessTimeIcon sx={{ fontSize: 16, color: "#a78bfa" }} />
            <Typography variant="caption" sx={{ color: "#94a3b8" }}>
              This Week
            </Typography>
          </Box>
          <Typography variant="h6" fontWeight={700} sx={{ color: "#a78bfa" }}>
            {thisWeekDur}
            <Typography component="span" variant="caption" sx={{ color: "#94a3b8", ml: 0.5 }}>
              min
            </Typography>
          </Typography>
          {lastWeekDur > 0 && (
            <Chip
              icon={durChange >= 0
                ? <TrendingUpIcon sx={{ fontSize: 14, color: "#34d399 !important" }} />
                : <TrendingDownIcon sx={{ fontSize: 14, color: "#f87171 !important" }} />
              }
              label={`${durChange >= 0 ? "+" : ""}${durChange}% vs last week`}
              size="small"
              sx={{
                mt: 0.5,
                height: 22,
                fontSize: "0.65rem",
                bgcolor: durChange >= 0 ? "rgba(52,211,153,0.15)" : "rgba(248,113,113,0.15)",
                color: durChange >= 0 ? "#34d399" : "#f87171",
                fontWeight: 600,
                "& .MuiChip-icon": { ml: 0.5 },
              }}
            />
          )}
        </Box>

        {/* Peak Day */}
        <Box
          sx={{
            flex: "1 1 140px",
            p: 2,
            borderRadius: 2.5,
            bgcolor: "rgba(52,211,153,0.1)",
            border: "1px solid rgba(52,211,153,0.2)",
          }}
        >
          <Typography variant="caption" sx={{ color: "#94a3b8" }}>
            Peak Day
          </Typography>
          <Typography variant="h6" fontWeight={700} sx={{ color: "#34d399" }}>
            {peakDay?.date || "—"}
          </Typography>
          <Typography variant="caption" sx={{ color: "#94a3b8" }}>
            {peakDay ? `${peakDay.calories} kcal · ${peakDay.duration} min` : ""}
          </Typography>
        </Box>

        {/* Activities This Week */}
        <Box
          sx={{
            flex: "1 1 140px",
            p: 2,
            borderRadius: 2.5,
            bgcolor: "rgba(251,191,36,0.1)",
            border: "1px solid rgba(251,191,36,0.2)",
          }}
        >
          <Typography variant="caption" sx={{ color: "#94a3b8" }}>
            Workouts This Week
          </Typography>
          <Typography variant="h6" fontWeight={700} sx={{ color: "#fbbf24" }}>
            {thisWeek.length}
          </Typography>
          <Typography variant="caption" sx={{ color: "#94a3b8" }}>
            {thisWeek.length > 0
              ? `Avg ${Math.round(thisWeekCals / thisWeek.length)} kcal/session`
              : "No workouts yet"}
          </Typography>
        </Box>
      </Box>

      {/* ---------- Chart ---------- */}
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="calAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="durAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="calStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>
            <linearGradient id="durStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#a78bfa" />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 6"
            stroke="rgba(148,163,184,0.1)"
            vertical={false}
          />

          <XAxis
            dataKey="date"
            stroke="#64748b"
            tickLine={false}
            axisLine={false}
            fontSize={12}
            dy={10}
          />

          <YAxis
            stroke="#64748b"
            tickLine={false}
            axisLine={false}
            width={45}
            fontSize={12}
          />

          <Tooltip
            content={<CustomTooltip />}
            cursor={{ stroke: "rgba(148,163,184,0.2)", strokeWidth: 1 }}
          />

          {/* Calories Area */}
          <Area
            type="monotone"
            dataKey="calories"
            stroke="url(#calStroke)"
            strokeWidth={2.5}
            fill="url(#calAreaGradient)"
            dot={{ r: 4, fill: "#60a5fa", stroke: "#1e3a5f", strokeWidth: 2 }}
            activeDot={{
              r: 7,
              fill: "#60a5fa",
              stroke: "rgba(96,165,250,0.3)",
              strokeWidth: 4,
            }}
          />

          {/* Duration Area */}
          <Area
            type="monotone"
            dataKey="duration"
            stroke="url(#durStroke)"
            strokeWidth={2}
            fill="url(#durAreaGradient)"
            dot={{ r: 3, fill: "#a78bfa", stroke: "#3b1f6e", strokeWidth: 2 }}
            activeDot={{
              r: 6,
              fill: "#a78bfa",
              stroke: "rgba(167,139,250,0.3)",
              strokeWidth: 4,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* ---------- Legend ---------- */}
      <CustomLegend />
    </Paper>
  );
};

export default ActivityChart;
