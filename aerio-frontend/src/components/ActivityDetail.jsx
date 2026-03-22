import React, {useEffect, useState} from 'react'
import {useParams, useNavigate} from 'react-router'
import {getActivityDetail, getActivities, deleteActivity} from '../services/api';
import {
    Box,
    Card,
    CardContent,
    Divider,
    Typography,
    Container,
    CircularProgress,
    Alert,
    Chip,
    Paper,
    IconButton,
    Grid, Button, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import SecurityIcon from '@mui/icons-material/Security';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import StraightenIcon from '@mui/icons-material/Straighten';
import PoolIcon from '@mui/icons-material/Pool';
import SelfImprovementIcon from '@mui/icons-material/SelfImprovement';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import HomeIcon from '@mui/icons-material/Home';
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ActivityForm from './ActivityForm.jsx';
import { ACTIVITY_CONFIG } from '../constants/activityConfig';
import { useToast } from '../context/ToastContext';

const ActivityDetail = () => {
    const {id} = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [activity, setActivity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [aiPollCount, setAiPollCount] = useState(0);
    const [aiTimedOut, setAiTimedOut] = useState(false);
    const [allActivities, setAllActivities] = useState([]);

    const MAX_AI_POLLS = 12; // 12 polls × 5s = 60 seconds

    // Fetch all activities for prev/next navigation
    useEffect(() => {
        const fetchAll = async () => {
            try {
                const res = await getActivities();
                // Sort newest first (same as dashboard)
                const sorted = [...res.data].sort(
                    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                );
                setAllActivities(sorted);
            } catch (e) {
                console.error('Failed to fetch activities for navigation:', e);
            }
        };
        fetchAll();
    }, []);

    const currentIndex = allActivities.findIndex((a) => a.id === id);
    const prevActivity = currentIndex > 0 ? allActivities[currentIndex - 1] : null;
    const nextActivity = currentIndex < allActivities.length - 1 ? allActivities[currentIndex + 1] : null;

    const isAiPending =
  !aiTimedOut &&
  activity &&
  (
    !activity.recommendation ||
    activity.recommendation === "Unable to generate detailed analysis"
  );


    useEffect(() => {
        if (!isAiPending) return;

        const interval = setInterval(async () => {
            setAiPollCount(prev => {
                if (prev + 1 >= MAX_AI_POLLS) {
                    setAiTimedOut(true);
                    showToast('AI recommendation timed out. You can retry later.', 'warning');
                    return prev + 1;
                }
                return prev + 1;
            });
            try {
                const response = await getActivityDetail(id);
                setActivity(response.data);
                if (response.data.recommendation && response.data.recommendation !== "Unable to generate detailed analysis") {
                    showToast('AI recommendation is ready!', 'success');
                }
            } catch (err) {
                console.error('Failed to poll recommendation:', err);
            }
        }, 5000);

        return () => clearInterval(interval);
    }, [id, isAiPending]);

    useEffect(() => {
        const fetchActivity = async () => {
            try {
                setLoading(true);
                const response = await getActivityDetail(id);
                setActivity(response.data);
                setError(null);
            } catch (error) {
                console.error(error);
                setError('Failed to load activity details');
            } finally {
                setLoading(false);
            }
        }

        fetchActivity();
    }, [id]);

    if (loading) {
        return (
            <Container maxWidth="md" sx={{py: 4}}>
                <Box sx={{display: 'flex', justifyContent: 'center', p: 4}}>
                    <CircularProgress/>
                </Box>
            </Container>
        );
    }

    if (error) {
        return (
            <Container maxWidth="md" sx={{py: 4}}>
                <Alert severity="error">{error}</Alert>
            </Container>
        );
    }

    if (!activity) {
        return (
            <Container maxWidth="md" sx={{py: 4}}>
                <Alert severity="info">Activity not found</Alert>
            </Container>
        );
    }

    const handleDelete = async () => {
        try {
            setDeleting(true);
            await deleteActivity(id);
            showToast('Activity deleted successfully', 'success');
            navigate('/activities');
        } catch (err) {
            console.error('Failed to delete activity:', err);
            setError('Failed to delete activity');
            showToast('Failed to delete activity', 'error');
        } finally {
            setDeleting(false);
            setDeleteDialogOpen(false);
        }
    };

    const config = ACTIVITY_CONFIG[activity.type] || ACTIVITY_CONFIG.OTHER;

    return (
        <Container maxWidth="md" sx={{py: 4}}>
            {/* Header */}
            <Box sx={{mb: 4, display: 'flex', alignItems: 'center', gap: 2}}>
                <IconButton
                    onClick={() => navigate('/activities')}
                    sx={{
                        bgcolor: 'background.paper',
                        boxShadow: 1,
                        '&:hover': {boxShadow: 2}
                    }}
                >
                    <ArrowBackIcon/>
                </IconButton>
                <Typography variant="h4" sx={{fontWeight: 600, flex: 1}}>
                    Activity Details
                </Typography>
                <Button
  variant="outlined"
  size="small"
  startIcon={<EditOutlinedIcon />}
  onClick={() => setEditDialogOpen(true)}
>
  Edit
</Button>
                <Button
  variant="outlined"
  size="small"
  color="error"
  startIcon={<DeleteOutlineIcon />}
  onClick={() => setDeleteDialogOpen(true)}
>
  Delete
</Button>
            </Box>

            {/* Activity Summary Card */}
           {isEditing ? (
  <Card sx={{
    mb: 4,
    borderRadius: 4,
    background: "linear-gradient(white, white) padding-box, linear-gradient(135deg, #3b82f6, #8b5cf6) border-box",
    border: "2px solid transparent",
  }}>
    <CardContent sx={{ p: 3 }}>
      <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Edit Activity</Typography>
      <ActivityForm
        mode="edit"
        initialData={activity}
        onCancel={() => setIsEditing(false)}
        onActivitiesAdded={async () => {
          setIsEditing(false);
          setLoading(true);
          try {
            const response = await getActivityDetail(id);
            setActivity(response.data);
            setAiPollCount(0);
            setAiTimedOut(false);
          } catch (err) {
            setError('Failed to reload activity');
          } finally {
            setLoading(false);
          }
        }}
      />
    </CardContent>
  </Card>
) : (
  /* existing summary card JSX */


            <Card
                sx={{
                    mb: 4,
                    borderRadius: 4,
                    background:
                    "linear-gradient(white, white) padding-box, linear-gradient(135deg, #3b82f6, #8b5cf6) border-box",
                    border: "2px solid transparent",
                }}
                >

                <CardContent sx={{p: 4}}>
                    <Box sx={{display: 'flex', alignItems: 'center', gap: 3, mb: 3}}>
                        <Box sx={{
                            width: 64,
                            height: 64,
                            borderRadius: 3,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '32px',
                            backgroundColor: config.bgColor,
                            boxShadow: 2
                        }}>
                            {config.icon}
                        </Box>
                        <Box sx={{flex: 1}}>
                            <Typography variant="h5" sx={{fontWeight: 600, textTransform: 'capitalize', mb: 1}}>
                                {activity.type.toLowerCase()}
                            </Typography>
                            <Box sx={{display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary'}}>
                                <CalendarTodayIcon fontSize="small"/>
                                <Typography variant="body2">
                                    {new Date(activity.createdAt).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                    
                     

                    <Grid container spacing={3}>
                        {/*<Grid xs={12} sm={4}>*/}
                        <Grid size={{xs: 12, sm: 4}}>
                            <Paper sx={{
                                p: 3,
                                borderRadius: 2,
                                bgcolor: 'primary.50',
                                border: '1px solid',
                                borderColor: 'primary.200',
                                transition: "transform 0.25s ease, box-shadow 0.25s ease",
                                "&:hover": {
                                    transform: "translateY(-4px)",
                                    boxShadow: 3,
                                },
                            }}>
                                <Box sx={{display: 'flex', alignItems: 'center', gap: 1, mb: 1}}>
                                    <AccessTimeIcon sx={{color: 'primary.main'}}/>
                                    <Typography variant="body2" color="text.secondary">Duration</Typography>
                                </Box>
                                <Typography variant="h4" sx={{fontWeight: 600, color: 'primary.main'}}>
                                    {activity.duration}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">minutes</Typography>
                            </Paper>
                        </Grid>
                        {/*<Grid xs={12} sm={4}>*/}
                        <Grid size={{xs: 12, sm: 4}}>
                            <Paper sx={{
                                p: 3,
                                borderRadius: 2,
                                bgcolor: 'error.50',
                                border: '1px solid',
                                borderColor: 'error.200',
                                transition: "transform 0.25s ease, box-shadow 0.25s ease",
                                "&:hover": {
                                    transform: "translateY(-4px)",
                                    boxShadow: 3,
                                },
                            }}>
                                <Box sx={{display: 'flex', alignItems: 'center', gap: 1, mb: 1}}>
                                    <LocalFireDepartmentIcon sx={{color: 'error.main'}}/>
                                    <Typography variant="body2" color="text.secondary">Calories</Typography>
                                </Box>
                                <Typography variant="h4" sx={{fontWeight: 600, color: 'error.main'}}>
                                    {activity.caloriesBurned}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">kcal burned</Typography>
                            </Paper>
                        </Grid>
                        {/*<Grid xs={12} sm={4}>*/}
                        <Grid size={{xs: 12, sm: 4}}>
                            <Paper sx={{
                                p: 3,
                                borderRadius: 2,
                                bgcolor: 'success.50',
                                border: '1px solid',
                                borderColor: 'success.200',
                                transition: "transform 0.25s ease, box-shadow 0.25s ease",
                                "&:hover": {
                                    transform: "translateY(-4px)",
                                    boxShadow: 3,
                                },
                            }}>
                                <Box sx={{display: 'flex', alignItems: 'center', gap: 1, mb: 1}}>
                                    <TrendingUpIcon sx={{color: 'success.main'}}/>
                                    <Typography variant="body2" color="text.secondary">Pace</Typography>
                                </Box>
                                <Typography variant="h4" sx={{fontWeight: 600, color: 'success.main'}}>
                                    {(activity.caloriesBurned / activity.duration).toFixed(1)}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">kcal/min</Typography>
                            </Paper>
                        </Grid>

                        {/* Additional Metrics */}
                        {activity.distance && (
                            <Grid size={{xs: 12, sm: 4}}>
                                <Paper sx={{
                                    p: 3,
                                    borderRadius: 2,
                                    bgcolor: 'info.50',
                                    border: '1px solid',
                                    borderColor: 'info.200',
                                    transition: "transform 0.25s ease, box-shadow 0.25s ease",
                                    "&:hover": { transform: "translateY(-4px)", boxShadow: 3 },
                                }}>
                                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1, mb: 1}}>
                                        <StraightenIcon sx={{color: 'info.main'}}/>
                                        <Typography variant="body2" color="text.secondary">Distance</Typography>
                                    </Box>
                                    <Typography variant="h4" sx={{fontWeight: 600, color: 'info.main'}}>
                                        {activity.distance}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">km</Typography>
                                </Paper>
                            </Grid>
                        )}

                        {activity.additionalMetric?.laps && (
                            <Grid size={{xs: 12, sm: 4}}>
                                <Paper sx={{
                                    p: 3,
                                    borderRadius: 2,
                                    bgcolor: 'info.50',
                                    border: '1px solid',
                                    borderColor: 'info.200',
                                    transition: "transform 0.25s ease, box-shadow 0.25s ease",
                                    "&:hover": { transform: "translateY(-4px)", boxShadow: 3 },
                                }}>
                                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1, mb: 1}}>
                                        <PoolIcon sx={{color: 'info.main'}}/>
                                        <Typography variant="body2" color="text.secondary">Laps</Typography>
                                    </Box>
                                    <Typography variant="h4" sx={{fontWeight: 600, color: 'info.main'}}>
                                        {activity.additionalMetric.laps}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">laps completed</Typography>
                                </Paper>
                            </Grid>
                        )}

                        {activity.additionalMetric?.focus && (
                            <Grid size={{xs: 12, sm: 4}}>
                                <Paper sx={{
                                    p: 3,
                                    borderRadius: 2,
                                    bgcolor: 'warning.50',
                                    border: '1px solid',
                                    borderColor: 'warning.200',
                                    transition: "transform 0.25s ease, box-shadow 0.25s ease",
                                    "&:hover": { transform: "translateY(-4px)", boxShadow: 3 },
                                }}>
                                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1, mb: 1}}>
                                        <SelfImprovementIcon sx={{color: 'warning.main'}}/>
                                        <Typography variant="body2" color="text.secondary">Focus</Typography>
                                    </Box>
                                    <Typography variant="h4" sx={{fontWeight: 600, color: 'warning.main', textTransform: 'capitalize'}}>
                                        {activity.additionalMetric.focus.toLowerCase()}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">session focus</Typography>
                                </Paper>
                            </Grid>
                        )}

                        {activity.additionalMetric?.sets && (
                            <Grid size={{xs: 12, sm: 4}}>
                                <Paper sx={{
                                    p: 3,
                                    borderRadius: 2,
                                    bgcolor: 'secondary.50',
                                    border: '1px solid',
                                    borderColor: 'secondary.200',
                                    transition: "transform 0.25s ease, box-shadow 0.25s ease",
                                    "&:hover": { transform: "translateY(-4px)", boxShadow: 3 },
                                }}>
                                    <Box sx={{display: 'flex', alignItems: 'center', gap: 1, mb: 1}}>
                                        <FitnessCenterIcon sx={{color: 'secondary.main'}}/>
                                        <Typography variant="body2" color="text.secondary">Sets / Reps</Typography>
                                    </Box>
                                    <Typography variant="h4" sx={{fontWeight: 600, color: 'secondary.main'}}>
                                        {activity.additionalMetric.sets}{activity.additionalMetric.reps ? ` × ${activity.additionalMetric.reps}` : ''}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">completed</Typography>
                                </Paper>
                            </Grid>
                        )}
                    </Grid>
                    <Paper
                        sx={{
                            mt: 3,
                            p: 2.5,
                            borderRadius: 3,
                            bgcolor: "primary.50",
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                        }}
                        >
                        {/* <AutoAwesomeIcon sx={{ color: "primary.main" }} /> */}
                        <Typography variant="body1" fontWeight={500}>
                            {activity.type === "WALKING"
                            ? "Great consistency! Short walks add up over time."
                            : "Nice effort! Keep your activity streak going."}
                        </Typography>
                        </Paper>

                </CardContent>
            </Card>
)}
            {/* AI Recommendations */}
            {/* AI Recommendation Loading State */}
            {isAiPending && (
            <Card
                sx={{
                borderRadius: 4,
                border: "2px dashed",
                borderColor: "primary.200",
                mb: 4,
                background:
                    "linear-gradient(135deg, rgba(59,130,246,0.05), rgba(139,92,246,0.05))",
                }}
            >
                <CardContent sx={{ p: 4 }}>
                <Box
                    sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 2,
                    textAlign: "center",
                    }}
                >
                    <AutoAwesomeIcon
                    sx={{
                        fontSize: 48,
                        color: "primary.main",
                        animation: "pulse 1.5s infinite",
                    }}
                    />

                    <Typography variant="h6" fontWeight={600}>
                    Generating AI Recommendation
                    </Typography>

                    <Typography variant="body2" color="text.secondary" maxWidth={420}>
                    Our AI is analyzing your activity to generate personalized insights,
                    improvements, and safety tips. This may take a few moments.
                    </Typography>

                    <CircularProgress size={28} sx={{ mt: 1 }} />

                    <Chip
                    label="Powered by Gemini AI"
                    size="small"
                    sx={{
                        bgcolor: "primary.100",
                        color: "primary.main",
                        fontWeight: 500,
                        mt: 1,
                    }}
                    />
                </Box>
                </CardContent>
            </Card>
            )}

            {/* AI Recommendation Timed Out */}
            {aiTimedOut && !activity.recommendation && (
            <Card
                sx={{
                borderRadius: 4,
                border: "2px dashed",
                borderColor: "error.200",
                mb: 4,
                background:
                    "linear-gradient(135deg, rgba(239,68,68,0.05), rgba(239,68,68,0.02))",
                }}
            >
                <CardContent sx={{ p: 4 }}>
                <Box
                    sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 2,
                    textAlign: "center",
                    }}
                >
                    <AutoAwesomeIcon
                    sx={{
                        fontSize: 48,
                        color: "text.disabled",
                    }}
                    />

                    <Typography variant="h6" fontWeight={600}>
                    AI Analysis Unavailable
                    </Typography>

                    <Typography variant="body2" color="text.secondary" maxWidth={420}>
                    We were unable to generate an AI recommendation for this activity.
                    This could be due to high demand or a temporary service issue.
                    </Typography>

                    <Button
                        variant="outlined"
                        size="small"
                        onClick={async () => {
                            setAiPollCount(0);
                            setAiTimedOut(false);
                            try {
                                const response = await getActivityDetail(id);
                                setActivity(response.data);
                            } catch (err) {
                                console.error('Failed to fetch recommendation:', err);
                            }
                        }}
                        sx={{ mt: 1 }}
                    >
                        Retry
                    </Button>
                </Box>
                </CardContent>
            </Card>
            )}


            {activity.recommendation && activity.recommendation !== "Unable to generate detailed analysis" && (

                <Card sx={{borderRadius: 3, border: '2px solid', borderColor: 'primary.100', mb: 4}}>
                    <CardContent sx={{p: 4}}>
                        <Box sx={{display: 'flex', alignItems: 'center', gap: 2, mb: 3}}>
                            <AutoAwesomeIcon sx={{color: 'primary.main'}}/>
                            <Typography variant="h5" sx={{fontWeight: 600}}>
                                AI Analysis
                            </Typography>
                            <Chip
                                label="Powered by Gemini"
                                size="small"
                                sx={{
                                    bgcolor: 'primary.100',
                                    color: 'primary.main',
                                    fontWeight: 500
                                }}
                            />
                        </Box>

                        <Accordion
                            defaultExpanded
                            elevation={0}
                            sx={{
                                mb: 2,
                                borderRadius: 2,
                                '&:before': { display: 'none' },
                                bgcolor: 'grey.50',
                            }}
                            >
                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <AutoAwesomeIcon sx={{ color: 'primary.main' }} />
                                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                    Overall Analysis
                                </Typography>
                                </Box>
                            </AccordionSummary>

                            <AccordionDetails>
                                <Typography
                                variant="body1"
                                sx={{
                                    lineHeight: 1.8,
                                    color: 'text.primary',
                                }}
                                >
                                {activity.recommendation}
                                </Typography>
                            </AccordionDetails>
                            </Accordion>


                        {/* Improvements */}
                        {activity.improvements && activity.improvements.length > 0 && (
                            <Box sx={{mb: 2}}>
                                <Accordion>
                                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                        <TrendingUpIcon sx={{ mr: 1, color: "info.main" }} />
                                        <Typography variant='h6' fontWeight={600}>Areas for Improvement</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        {activity.improvements.map((improvement, index) => (
                                    <Paper key={index} sx={{
                                        p: 2,
                                        mb: 1.5,
                                        bgcolor: 'info.50',
                                        borderLeft: '4px solid',
                                        borderColor: 'info.main',
                                        transition: "transform 0.25s ease, box-shadow 0.25s ease",
                                "&:hover": {
                                    transform: "translateY(-4px)",
                                    boxShadow: 3,
                                },
                                    }}>
                                        <Typography variant="body2">
                                            {improvement}
                                        </Typography>
                                    </Paper>
                                ))}
                                    </AccordionDetails>
                                </Accordion> 
                            </Box>
                        )}

                        {/* Suggestions */}
                        {activity.suggestions && activity.suggestions.length > 0 && (
                            <Box sx={{mb: 2}}>
                                 <Accordion>
                                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                        <TrendingUpIcon sx={{ mr: 1, color: "info.main" }} />
                                        <Typography variant='h6' fontWeight={600}>Suggestions</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        {activity.suggestions.map((suggestion, index) => (
                                    <Paper key={index} sx={{
                                        p: 2,
                                        mb: 1.5,
                                        bgcolor: 'warning.50',
                                        borderLeft: '4px solid',
                                        borderColor: 'warning.main',
                                        transition: "transform 0.25s ease, box-shadow 0.25s ease",
                                "&:hover": {
                                    transform: "translateY(-4px)",
                                    boxShadow: 3,
                                },
                                    }}>
                                        <Typography variant="body2">
                                            {suggestion}
                                        </Typography>
                                    </Paper>
                                ))}
                                    </AccordionDetails>
                                </Accordion>
                            </Box>
                        )}

                        {/* Safety Guidelines */}
                        {activity.safety && activity.safety.length > 0 && (

                            <Box>
                                <Accordion>
                                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                        <TrendingUpIcon sx={{ mr: 1, color: "info.main" }} />
                                        <Typography variant='h6' fontWeight={600}>Safety Guidelines</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                       {activity.safety.map((safety, index) => (
                                    <Paper key={index} sx={{
                                        p: 2,
                                        mb: 1.5,
                                        bgcolor: 'success.50',
                                        borderLeft: '4px solid',
                                        borderColor: 'success.main',
                                        transition: "transform 0.25s ease, box-shadow 0.25s ease",
                                "&:hover": {
                                    transform: "translateY(-4px)",
                                    boxShadow: 3,
                                },
                                    }}>
                                        <Typography variant="body2">
                                            {safety}
                                        </Typography>
                                    </Paper>
                                ))}
                                    </AccordionDetails>
                                </Accordion>
                            </Box>
                        )}
                                  
                    </CardContent>
                </Card>
            )}
           
            {/* Edit Confirmation Dialog */}
            <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)}>
                <DialogTitle>Edit Activity</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to edit this activity? This will regenerate the AI recommendation based on the updated data.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
                    <Button
                        onClick={() => {
                            setEditDialogOpen(false);
                            setIsEditing(true);
                        }}
                        variant="contained"
                    >
                        Edit
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle>Delete Activity</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this activity? This will also remove the AI recommendation. This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
                    <Button
                        onClick={handleDelete}
                        color="error"
                        variant="contained"
                        disabled={deleting}
                    >
                        {deleting ? 'Deleting...' : 'Delete'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Prev / Next Navigation */}
            {allActivities.length > 1 && (
                <Paper
                    sx={{
                        mt: 4,
                        p: 2,
                        borderRadius: 3,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        border: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    <Button
                        size="small"
                        startIcon={<ArrowBackIcon />}
                        disabled={!prevActivity}
                        onClick={() => prevActivity && navigate(`/activities/${prevActivity.id}`)}
                        sx={{ textTransform: 'none', fontWeight: 500 }}
                    >
                        {prevActivity
                            ? `${(ACTIVITY_CONFIG[prevActivity.type] || ACTIVITY_CONFIG.OTHER).icon} ${(ACTIVITY_CONFIG[prevActivity.type] || ACTIVITY_CONFIG.OTHER).label}`
                            : 'No previous'}
                    </Button>
                    <Chip
                        label={`${currentIndex + 1} / ${allActivities.length}`}
                        size="small"
                        sx={{ fontWeight: 600 }}
                    />
                    <Button
                        size="small"
                        endIcon={<ArrowForwardIcon />}
                        disabled={!nextActivity}
                        onClick={() => nextActivity && navigate(`/activities/${nextActivity.id}`)}
                        sx={{ textTransform: 'none', fontWeight: 500 }}
                    >
                        {nextActivity
                            ? `${(ACTIVITY_CONFIG[nextActivity.type] || ACTIVITY_CONFIG.OTHER).icon} ${(ACTIVITY_CONFIG[nextActivity.type] || ACTIVITY_CONFIG.OTHER).label}`
                            : 'No next'}
                    </Button>
                </Paper>
            )}

            {/* Back to Dashboard */}
            <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Button
                    startIcon={<HomeIcon />}
                    onClick={() => navigate('/activities')}
                    sx={{
                        textTransform: 'none',
                        fontWeight: 500,
                        color: 'text.secondary',
                        '&:hover': { color: 'primary.main' },
                    }}
                >
                    Back to Dashboard
                </Button>
            </Box>
        </Container>
    );
}

export default ActivityDetail