import React, {useState, useEffect} from 'react'
import {Box, Button, FormControl, InputLabel, MenuItem, Select, TextField, Grid, CardContent, Typography, InputAdornment} from "@mui/material";
import {addActivity, updateActivity} from "../services/api.js";
import { ACTIVITY_CONFIG } from "../constants/activityConfig";
import { useToast } from "../context/ToastContext";
import { Slider } from "@mui/material";


const ActivityForm = ({onActivitiesAdded, mode = "create",
  initialData,
  onCancel}) => {
    const { showToast } = useToast();
    const [activity, setActivity] = useState({
        type: "RUNNING",
        duration: '',
        caloriesBurned: '',
        distance: "",
        intensity: 2,
        additionalMetric: {}
    });

    useEffect(() => {
    if (mode === "edit" && initialData) {
      setActivity({
        type: initialData.type,
        duration: initialData.duration,
        caloriesBurned: initialData.caloriesBurned,
        additionalMetric: initialData.additionalMetric || {},
      });
    }
  }, [mode, initialData]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // const handleSubmit = async (event) => {
    //     event.preventDefault();
    //     setError('');

    //     // Basic validation
    //     if (!activity.duration || !activity.caloriesBurned) {
    //         setError('Please fill in all fields');
    //         return;
    //     }

    //     try {
    //         setLoading(true);
    //         await addActivity(activity);
    //         onActivitiesAdded();
    //         setActivity({type: "RUNNING", duration: '', caloriesBurned: ''});
    //     } catch (e) {
    //         console.error(e);
    //         setError('Failed to add activity. Please try again.');
    //     } finally {
    //         setLoading(false);
    //     }
    // }

    const handleSubmit = async (event) => {
  event.preventDefault();
  setError("");

  if (!activity.duration || !activity.caloriesBurned) {
    setError("Please fill in all fields");
    return;
  }

  try {
    setLoading(true);

    if (mode === "edit") {
      await updateActivity(initialData.id, activity);
      showToast("Activity updated successfully! AI is regenerating recommendations.", "success");
    } else {
      await addActivity(activity);
      showToast("Activity logged successfully!", "success");
    }

    onActivitiesAdded?.();
    onCancel?.();

  } catch (e) {
    console.error(e);
    setError("Failed to save activity");
    showToast("Failed to save activity. Please try again.", "error");
  } finally {
    setLoading(false);
  }
};


    const config = ACTIVITY_CONFIG[activity.type] || ACTIVITY_CONFIG.OTHER;

    const calculatePace = () => {
        if (!activity.distance || !activity.duration) return null;
        return (activity.duration / activity.distance).toFixed(2);
    };

    return (
        <Box sx={{ pt: mode === "edit" ? 0 : 1 }}>
            <CardContent sx={{ p: mode === "edit" ? 3 : 1 }}>

                <Box component="form" onSubmit={handleSubmit}>
                    <Grid container spacing={3}>
                        {/*<Grid xs={12} md={4}>*/}
                        <Grid size={{ xs: 12, md: 4 }}>
                            <FormControl fullWidth>
                                <InputLabel>Activity Type</InputLabel>
                                <Select
                                    value={activity.type}
                                    label="Activity Type"
                                    onChange={(e) =>
                                        setActivity({ ...activity, type: e.target.value })
                                    }
                                    sx={{ borderRadius: 2 }}
                                    >
                                    {Object.entries(ACTIVITY_CONFIG).map(([key, cfg]) => (
                                        <MenuItem key={key} value={key}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <span>{cfg.icon}</span>
                                            {cfg.label}
                                        </Box>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        {/*<Grid xs={12} sm={6} md={4}>*/}
                            <TextField
                                fullWidth
                                label="Duration"
                                type="number"
                                value={activity.duration}
                                onChange={(e) => setActivity({...activity, duration: e.target.value})}
                                InputProps={{
                                    endAdornment: <InputAdornment position="end">minutes</InputAdornment>,
                                    inputProps: { min: 1 }
                                }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                    }
                                }}
                            />
                        </Grid>
                        {["RUNNING", "WALKING", "CYCLING"].includes(activity.type) && (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <TextField
                            fullWidth
                            label="Distance"
                            type="number"
                            value={activity.distance}
                            onChange={(e) =>
                                setActivity({ ...activity, distance: e.target.value })
                            }
                            InputProps={{
                                endAdornment: (
                                <InputAdornment position="end">km</InputAdornment>
                                )
                            }}
                            />
                        </Grid>
                        )}
                        {calculatePace() && (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <TextField
                            fullWidth
                            label="Pace"
                            value={calculatePace()}
                            InputProps={{
                                readOnly: true,
                                endAdornment: (
                                <InputAdornment position="end">min/km</InputAdornment>
                                )
                            }}
                            />
                        </Grid>
                        )}


                        {/*<Grid xs={12} sm={6} md={4}>*/}
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <TextField
                                fullWidth
                                label="Calories Burned"
                                type="number"
                                value={activity.caloriesBurned}
                                onChange={(e) => setActivity({...activity, caloriesBurned: e.target.value})}
                                InputProps={{
                                    endAdornment: <InputAdornment position="end">kcal</InputAdornment>,
                                    inputProps: { min: 1 }
                                }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                    }
                                }}
                            />
                        </Grid>
                        {activity.type === "SWIMMING" && (
                        <>
                            <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                fullWidth
                                label="Laps"
                                type="number"
                                onChange={(e) =>
                                setActivity({
                                    ...activity,
                                    additionalMetric: {
                                    ...activity.additionalMetric,
                                    laps: e.target.value
                                    }
                                })
                                }
                            />
                            </Grid>
                        </>
                        )}
                        {activity.type === "WEIGHT_TRAINING" && (
                    <>
                        <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField label="Sets" type="number" fullWidth />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField label="Reps" type="number" fullWidth />
                        </Grid>
                    </>
                    )}
                    {["YOGA", "STRETCHING"].includes(activity.type) && (
                    <Grid size={{ xs: 12 }}>
                        <FormControl fullWidth>
                        <InputLabel>Focus</InputLabel>
                        <Select
                            label="Focus"
                            onChange={(e) =>
                            setActivity({
                                ...activity,
                                additionalMetric: {
                                ...activity.additionalMetric,
                                focus: e.target.value
                                }
                            })
                            }
                        >
                            <MenuItem value="RECOVERY">Recovery</MenuItem>
                            <MenuItem value="FLEXIBILITY">Flexibility</MenuItem>
                            <MenuItem value="BALANCE">Balance</MenuItem>
                        </Select>
                        </FormControl>
                    </Grid>
                    )}


                    </Grid>

                    {error && (
                        <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                            {error}
                        </Typography>
                    )}

                    {/* <Box sx={{ mt: 3 }}>
                        <Typography gutterBottom fontWeight={500}>
                            Intensity
                        </Typography>

                        <Slider
                            value={activity.intensity}
                            min={1}
                            max={3}
                            step={1}
                            marks={[
                            { value: 1, label: "Low" },
                            { value: 2, label: "Moderate" },
                            { value: 3, label: "High" }
                            ]}
                            onChange={(_, value) =>
                            setActivity({ ...activity, intensity: value })
                            }
                            sx={{
                            color:
                                activity.intensity === 1
                                ? "#10b981"
                                : activity.intensity === 2
                                ? "#f59e0b"
                                : "#ef4444"
                            }}
                        />
                        </Box>
 */}

                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            variant="contained"
                            type="submit"
                            disabled={loading}
                            size="large"
                            sx={{
                                borderRadius: 2,
                                px: 4,
                                background: 'linear-gradient(45deg, #3b82f6 30%, #8b5cf6 90%)',
                                '&:hover': {
                                    background: 'linear-gradient(45deg, #2563eb 30%, #7c3aed 90%)',
                                }
                            }}
                        >
                            {loading
    ? "Saving..."
    : mode === "edit"
    ? "Save Changes"
    : "Add Activity"}
                        </Button>
                        {mode === "edit" && (
  <Button
    variant="text"
    onClick={onCancel}
    sx={{ ml: 2 }}
  >
    Cancel
  </Button>
)}

                    </Box>
                </Box>
            </CardContent>
        </Box>
    );
}

export default ActivityForm