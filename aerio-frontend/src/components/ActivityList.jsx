import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  Grid,
  Typography,
  Box,
  Chip,
  CircularProgress,
  Alert,
  Paper,
} from "@mui/material";
import { useNavigate } from "react-router";
import { getActivities } from "../services/api.js";
import { ACTIVITY_CONFIG } from "../constants/activityConfig";
import ActivityChart from "./ActivityChart.jsx";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CategoryIcon from "@mui/icons-material/Category";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

const StatCard = ({ icon, label, value, unit, color, bgColor }) => (
  <Paper
    sx={{
      p: 2.5,
      borderRadius: 3,
      border: "1px solid",
      borderColor: `${color}.200`,
      transition: "transform 0.25s ease, box-shadow 0.25s ease",
      "&:hover": { transform: "translateY(-4px)", boxShadow: 3 },
    }}
  >
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: `${color}.50`,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h5" fontWeight={700} color={`${color}.main`}>
          {value}
          <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
            {unit}
          </Typography>
        </Typography>
      </Box>
    </Box>
  </Paper>
);

const ActivityList = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        const response = await getActivities();
        setActivities(response.data);
        setError(null);
      } catch (e) {
        console.error(e);
        setError("Failed to load activities");
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  /* SORT: old → new for PB calc, new → old for display */
  const sortedOldFirst = [...activities].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );
  const sortedNewFirst = [...activities].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  /* PB STATS */
  const activityStats = {};
  sortedOldFirst.forEach((activity) => {
    const type = activity.type;
    if (!activityStats[type]) {
      activityStats[type] = {
        maxCalories: activity.caloriesBurned,
        maxDuration: activity.duration,
        caloriesPBIds: new Set(),
        durationPBIds: new Set(),
        count: 1,
      };
      return;
    }
    const stats = activityStats[type];
    stats.count += 1;
    if (activity.caloriesBurned > stats.maxCalories) {
      stats.maxCalories = activity.caloriesBurned;
      stats.caloriesPBIds.add(activity.id);
    }
    if (activity.duration > stats.maxDuration) {
      stats.maxDuration = activity.duration;
      stats.durationPBIds.add(activity.id);
    }
  });

  /* DASHBOARD STATS */
  const totalCalories = activities.reduce((sum, a) => sum + (a.caloriesBurned || 0), 0);
  const totalDuration = activities.reduce((sum, a) => sum + (a.duration || 0), 0);
  const uniqueTypes = new Set(activities.map((a) => a.type)).size;
  const avgDuration = activities.length ? Math.round(totalDuration / activities.length) : 0;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";

    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  /* LOADING / ERROR STATES */
  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  if (activities.length === 0) {
    return (
      <Card sx={{ textAlign: "center", p: 6, borderRadius: 3 }}>
        <FitnessCenterIcon sx={{ fontSize: 64, color: "text.disabled", mb: 2 }} />
        <Typography variant="h6" color="text.secondary" gutterBottom>
          No activities yet
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Click "Log Activity" to start tracking your fitness journey!
        </Typography>
      </Card>
    );
  }

  /* MAIN RENDER */
  return (
    <Box>
      {/* STATS STRIP */}
      <Paper
        sx={{
          mb: 4,
          p: 3,
          borderRadius: 3,
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          background: "linear-gradient(135deg, #1e3a5f 0%, #312e81 100%)",
          color: "white",
        }}
      >
        {[
          { icon: <FitnessCenterIcon sx={{ fontSize: 22 }} />, value: activities.length, label: "Activities", color: "#60a5fa" },
          { icon: <LocalFireDepartmentIcon sx={{ fontSize: 22 }} />, value: `${totalCalories.toLocaleString()}`, label: "Calories Burned", color: "#f87171" },
          { icon: <AccessTimeIcon sx={{ fontSize: 22 }} />, value: `${avgDuration} min`, label: "Avg Duration", color: "#34d399" },
          { icon: <CategoryIcon sx={{ fontSize: 22 }} />, value: uniqueTypes, label: "Activity Types", color: "#a78bfa" },
        ].map((stat, i, arr) => (
          <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: `${stat.color}22`,
                color: stat.color,
              }}
            >
              {stat.icon}
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                {stat.value}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.7 }}>
                {stat.label}
              </Typography>
            </Box>
            {i < arr.length - 1 && (
              <Box
                sx={{
                  width: "1px",
                  height: 36,
                  bgcolor: "rgba(255,255,255,0.15)",
                  ml: 2,
                  display: { xs: "none", md: "block" },
                }}
              />
            )}
          </Box>
        ))}
      </Paper>

      {/* RECENT ACTIVITIES */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h6" fontWeight={600}>
          Recent Activities
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {activities.length} total
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {sortedNewFirst.map((activity) => {
          const config = ACTIVITY_CONFIG[activity.type] || ACTIVITY_CONFIG.OTHER;
          const stats = activityStats[activity.type];
          const isCaloriesPB = stats?.caloriesPBIds?.has(activity.id) && stats.count > 1;
          const isDurationPB = stats?.durationPBIds?.has(activity.id) && stats.count > 1;

          return (
            <Grid key={activity.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{
                  cursor: "pointer",
                  borderRadius: 3,
                  transition: "all 0.3s ease",
                  borderLeft: `4px solid ${config.color}`,
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: 4,
                  },
                }}
                onClick={() => navigate(`/activities/${activity.id}`)}
              >
                <CardContent sx={{ p: 2.5 }}>
                  {/* HEADER */}
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 22,
                        backgroundColor: config.bgColor,
                      }}
                    >
                      {config.icon}
                    </Box>
                    <Chip
                      label={formatDate(activity.createdAt)}
                      size="small"
                      sx={{
                        bgcolor: "#f3f4f6",
                        color: "#6b7280",
                        fontWeight: 500,
                        fontSize: "0.7rem",
                      }}
                    />
                  </Box>

                  {/* TITLE + PB */}
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 1, flexWrap: "wrap" }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {config.label}
                    </Typography>
                    {isCaloriesPB && (
                      <Chip
                        label="Calories PB"
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: "0.65rem",
                          fontWeight: 600,
                          bgcolor: "error.100",
                          color: "error.main",
                        }}
                      />
                    )}
                    {isDurationPB && (
                      <Chip
                        label="Duration PB"
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: "0.65rem",
                          fontWeight: 600,
                          bgcolor: "primary.100",
                          color: "primary.main",
                        }}
                      />
                    )}
                  </Box>

                  {/* STATS */}
                  <Box sx={{ display: "flex", gap: 3 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Duration
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {activity.duration} min
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Calories
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {activity.caloriesBurned} kcal
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Pace
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {(activity.caloriesBurned / activity.duration).toFixed(1)} kcal/min
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* WEEKLY CHART */}
      <Card
        sx={{
          mt: 4,
          p: 3,
          borderRadius: 4,
          transition: "all 0.3s ease",
          "&:hover": { transform: "translateY(-4px)", boxShadow: 4 },
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <TrendingUpIcon sx={{ color: "primary.main" }} />
            <Typography variant="h6" fontWeight={600}>
              Weekly Activity
            </Typography>
          </Box>
          <Chip
            label={`${activities.length} logs`}
            color="primary"
            size="small"
            sx={{ fontWeight: 500 }}
          />
        </Box>
        <ActivityChart activities={activities} />
      </Card>
    </Box>
  );
};

export default ActivityList;
