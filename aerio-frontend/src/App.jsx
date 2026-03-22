import {BrowserRouter as Router, Navigate, Route, Routes} from "react-router";
import {Box, Button, ThemeProvider, createTheme, CssBaseline, AppBar, Toolbar, Typography, Container, Avatar, Popover, Divider, Chip, Fab, Dialog, DialogTitle, DialogContent, IconButton} from "@mui/material";
import {useContext, useEffect, useState} from "react";
import {AuthContext} from "react-oauth2-code-pkce";
import {useDispatch} from "react-redux";
import {setCredentials} from "./store/authSlice.js";
import ActivityForm from "./components/ActivityForm.jsx";
import ActivityDetail from "./components/ActivityDetail.jsx";
import ActivityList from "./components/ActivityList.jsx";
import { authConfig } from "./authConfig.js";
import AERIOLogo from "./assets/aerio-logo.png";
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SecurityIcon from '@mui/icons-material/Security';
import CloudQueueIcon from '@mui/icons-material/CloudQueue';
import StorageIcon from '@mui/icons-material/Storage';
import GitHubIcon from '@mui/icons-material/GitHub';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';

const theme = createTheme({
    palette: {
        primary: {
            main: '#1e6ae3',
            light: '#60a5fa',
            dark: '#2563eb',
        },
        secondary: {
            main: '#8b5cf6',
            light: '#a78bfa',
            dark: '#7c3aed',
        },
        background: {
            default: '#f9fafb',
            paper: '#ffffff',
        },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        h1: {
            fontWeight: 700,
        },
        h2: {
            fontWeight: 600,
        },
        h3: {
            fontWeight: 600,
        },
    },
    shape: {
        borderRadius: 12,
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 500,
                    borderRadius: 8,
                    padding: '10px 20px',
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
                    borderRadius: 12,
                },
            },
        },
    },
});

const logout = () => {
  const idToken = localStorage.getItem("id_token");

  // Clear app state first
  localStorage.clear();
  sessionStorage.clear();

  const logoutUrl =
    `${authConfig.logoutEndpoint}` +
    `?client_id=${authConfig.clientId}` +
    `&post_logout_redirect_uri=${encodeURIComponent(authConfig.redirectUri)}`;

  window.location.href = logoutUrl;
};

const ActivitiesPage = () => {
    const [refreshKey, setRefreshKey] = useState(0);
    const [formOpen, setFormOpen] = useState(false);

    return (
        <Container maxWidth="lg">
            <Box sx={{ py: 4 }}>
                {/* Header Row */}
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
                    <Box>
                        <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
                            Dashboard
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Track your fitness journey
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => setFormOpen(true)}
                        sx={{
                            borderRadius: 2,
                            px: 3,
                            background: "linear-gradient(45deg, #3b82f6 30%, #8b5cf6 90%)",
                            "&:hover": {
                                background: "linear-gradient(45deg, #2563eb 30%, #7c3aed 90%)",
                            },
                        }}
                    >
                        Log Activity
                    </Button>
                </Box>

                {/* Activity List with Stats */}
                <ActivityList key={refreshKey} />

                {/* FAB for mobile */}
                <Fab
                    color="primary"
                    onClick={() => setFormOpen(true)}
                    sx={{
                        position: "fixed",
                        bottom: 24,
                        right: 24,
                        display: { xs: "flex", md: "none" },
                        background: "linear-gradient(45deg, #3b82f6 30%, #8b5cf6 90%)",
                    }}
                >
                    <AddIcon />
                </Fab>

                {/* Log Activity Dialog */}
                <Dialog
                    open={formOpen}
                    onClose={() => setFormOpen(false)}
                    maxWidth="md"
                    fullWidth
                    PaperProps={{
                        sx: { borderRadius: 3, overflow: "visible" },
                    }}
                >
                    <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pb: 0 }}>
                        <Typography variant="h6" fontWeight={600}>Log New Activity</Typography>
                        <IconButton onClick={() => setFormOpen(false)} size="small">
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>
                    <DialogContent sx={{ pt: 2 }}>
                        <ActivityForm
                            onActivitiesAdded={() => {
                                setRefreshKey(prev => prev + 1);
                                setFormOpen(false);
                            }}
                        />
                    </DialogContent>
                </Dialog>
            </Box>
        </Container>
    );
};


function App() {
    const { token, tokenData, logIn, logOut } = useContext(AuthContext);
    const dispatch = useDispatch();
    const [profileAnchor, setProfileAnchor] = useState(null);
    const [aboutAnchor, setAboutAnchor] = useState(null);
    useEffect(() => {
  console.log("token:", token);
  console.log("tokenData:", tokenData);
}, [token, tokenData]);
    useEffect(() => {
        if (token) {
            dispatch(setCredentials({ token, user: tokenData }));
        }
    }, [token, tokenData, dispatch]);

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Router>
                {!token ? (
        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundImage: `
              linear-gradient(rgba(0,0,0,0.65), rgba(0,0,0,0.75)),
              url('/src/constants/6827d772b274bc989d88057da0a3dda0.jpg')
            `,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          {/* Floating Card */}
          <Box
            sx={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              px: { xs: 3, sm: 5 },
              py: 5,
              borderRadius: 4,
              maxWidth: 420,
              width: "100%",

              /* Glass + depth */
              background:
                "linear-gradient(180deg, rgba(17,24,39,0.95), rgba(2,6,23,0.95))",
              backdropFilter: "blur(14px)",

              /* Glow + separation */
              boxShadow: `
                0 0 0 1px rgba(255,255,255,0.08),
                0 30px 80px rgba(0,0,0,0.75),
                0 0 80px rgba(255,255,255,0.12)
              `,

              transform: "translateY(-6px)",
              transition: "all 0.35s ease",

              "&:hover": {
                transform: "translateY(-10px)",
                boxShadow: `
                  0 0 0 1px rgba(255,255,255,0.15),
                  0 40px 120px rgba(0,0,0,0.85),
                  0 0 120px rgba(96,165,250,0.25)
                `,
              },
            }}
          >
            {/* Brand */}
            <Box
            component="img"
            src={AERIOLogo}
            alt="AERIO"
            sx={{
                height: 60,
                mb: 2,
                
            }}
            />
            <Typography
              variant="h3"
              sx={{
                fontWeight: 900,
                letterSpacing: "0.18em",
                color: "#60a5fa",
              }}
            >
              AERIO
            </Typography>

            {/* Tagline */}
            <Typography
              sx={{
                mt: 1,
                mb: 3,
                fontSize: "0.95rem",
                color: "rgba(255,255,255,0.85)",
                maxWidth: 340,
              }}
            >
              Track smarter. Train better. Powered by AI.
            </Typography>

            {/* CTA */}
            <Button
              size="large"
              onClick={() => logIn({ prompt: "login" })}
              sx={{
                px: 6,
                py: 1.6,
                borderRadius: 999,
                fontSize: "1rem",
                fontWeight: 600,
                color: "#fff",
                background:
                  "linear-gradient(45deg, #3b82f6 30%, #8b5cf6 90%)",
                boxShadow: "0 12px 36px rgba(59,130,246,0.45)",
                transition: "all 0.3s ease",

                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: "0 18px 50px rgba(139,92,246,0.65)",
                },
              }}
            >
              Continue to AERIO 
            </Button>

            {/* Trust text */}
            <Typography
              variant="caption"
              sx={{
                mt: 2,
                color: "rgba(255,255,255,0.65)",
                letterSpacing: "0.04em",
              }}
            >
              Secure authentication powered by Keycloak
            </Typography>
          </Box>
        </Box>


                ) : (
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            minHeight: "100vh",
                            background:
                                "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
                        }}
                    >
                        <AppBar
                            position="sticky"
                            elevation={0}
                            sx={{
                                bgcolor: "rgba(255,255,255,0.8)",
                                backdropFilter: "blur(10px)",
                                borderBottom: "1px solid",
                                borderColor: "divider",
                            }}
                        >
                            
                            <Toolbar>
                                <Box
                                    onClick={(e) => setAboutAnchor(e.currentTarget)}
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        cursor: "pointer",
                                        px: 1,
                                        py: 0.5,
                                        borderRadius: 2,
                                        transition: "background 0.2s",
                                        "&:hover": { bgcolor: "action.hover" },
                                        flexGrow: 1,
                                    }}
                                >
                                    <Box
                                        component="img"
                                        src={AERIOLogo}
                                        alt="AERIO logo"
                                        sx={{ height: 28, width: "auto" }}
                                    />
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 700, color: "primary.main" }}
                                    >
                                        AERIO
                                    </Typography>
                                </Box>

                                {/* About Popover */}
                                <Popover
                                    open={Boolean(aboutAnchor)}
                                    anchorEl={aboutAnchor}
                                    onClose={() => setAboutAnchor(null)}
                                    anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                                    transformOrigin={{ vertical: "top", horizontal: "left" }}
                                    slotProps={{
                                        paper: {
                                            sx: {
                                                mt: 1.5,
                                                borderRadius: 3,
                                                width: 360,
                                                overflow: "hidden",
                                                boxShadow: "0 10px 40px rgba(0,0,0,0.12)",
                                                border: "1px solid",
                                                borderColor: "divider",
                                            },
                                        },
                                    }}
                                >
                                    {/* Header */}
                                    <Box sx={{
                                        p: 2.5,
                                        background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                                        color: "white",
                                        textAlign: "center",
                                    }}>
                                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mb: 0.5 }}>
                                            <Box
                                                component="img"
                                                src={AERIOLogo}
                                                alt="AERIO"
                                                sx={{ height: 36, filter: "brightness(0) invert(1)" }}
                                            />
                                            <Typography variant="h5" fontWeight={900} letterSpacing="0.12em">
                                                AERIO
                                            </Typography>
                                        </Box>
                                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                            Track smarter. Train better. Powered by AI.
                                        </Typography>
                                        <Chip
                                            label="v1.0.0"
                                            size="small"
                                            sx={{
                                                mt: 1,
                                                bgcolor: "rgba(255,255,255,0.2)",
                                                color: "white",
                                                fontWeight: 600,
                                                fontSize: "0.7rem",
                                            }}
                                        />
                                    </Box>

                                    {/* Features */}
                                    <Box sx={{ px: 2.5, py: 1.5 }}>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>
                                            Features
                                        </Typography>

                                        {[
                                            { icon: <FitnessCenterIcon sx={{ fontSize: 16 }} />, label: "Activity Tracking", desc: "Log workouts with detailed metrics" },
                                            { icon: <AutoAwesomeIcon sx={{ fontSize: 16 }} />, label: "AI-Powered Insights", desc: "Personalized recommendations via Gemini" },
                                            { icon: <SecurityIcon sx={{ fontSize: 16 }} />, label: "Secure Auth", desc: "OAuth2 PKCE with Keycloak" },
                                        ].map((feature, i) => (
                                            <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1.5, mt: 1 }}>
                                                <Box sx={{ color: "primary.main" }}>{feature.icon}</Box>
                                                <Box>
                                                    <Typography variant="body2" fontWeight={600} sx={{ lineHeight: 1.3 }}>{feature.label}</Typography>
                                                    <Typography variant="caption" color="text.secondary">{feature.desc}</Typography>
                                                </Box>
                                            </Box>
                                        ))}
                                    </Box>

                                    <Divider />

                                    {/* Tech Stack */}
                                    <Box sx={{ px: 2.5, py: 1.5 }}>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>
                                            Tech Stack
                                        </Typography>
                                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 1 }}>
                                            {[
                                                "React 19", "Spring Boot", "Kafka", "MongoDB",
                                                "PostgreSQL", "Keycloak", "Gemini AI", "Docker",
                                                "Spring Cloud", "Eureka",
                                            ].map((tech) => (
                                                <Chip
                                                    key={tech}
                                                    label={tech}
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{
                                                        fontSize: "0.65rem",
                                                        height: 24,
                                                        fontWeight: 500,
                                                    }}
                                                />
                                            ))}
                                        </Box>
                                    </Box>

                                    <Divider />

                                    {/* Architecture */}
                                    <Box sx={{ px: 2.5, py: 1.5 }}>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>
                                            Architecture
                                        </Typography>
                                        <Box sx={{ mt: 1 }}>
                                            {[
                                                { icon: <CloudQueueIcon sx={{ fontSize: 14 }} />, label: "Microservices with Spring Cloud Gateway" },
                                                { icon: <StorageIcon sx={{ fontSize: 14 }} />, label: "Event-driven via Apache Kafka" },
                                                { icon: <SecurityIcon sx={{ fontSize: 14 }} />, label: "Centralized config with Config Server" },
                                            ].map((item, i) => (
                                                <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                                                    <Box sx={{ color: "text.secondary" }}>{item.icon}</Box>
                                                    <Typography variant="caption" fontWeight={500}>{item.label}</Typography>
                                                </Box>
                                            ))}
                                        </Box>
                                    </Box>

                                    <Divider />

                                    {/* Footer */}
                                    <Box sx={{ py: 1.5, textAlign: "center", bgcolor: "grey.50" }}>
                                        <Typography variant="caption" color="text.secondary">
                                            Built by <strong>Nimish Sikri</strong>
                                        </Typography>
                                    </Box>
                                </Popover>

                                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                    <Box
                                        onClick={(e) => setProfileAnchor(e.currentTarget)}
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 1.5,
                                            cursor: "pointer",
                                            px: 1.5,
                                            py: 0.5,
                                            borderRadius: 2,
                                            transition: "background 0.2s",
                                            "&:hover": { bgcolor: "action.hover" },
                                        }}
                                    >
                                        <Box sx={{ textAlign: "right" }}>
                                            <Typography variant="body2" fontWeight={600} color="text.primary">
                                                {tokenData?.name || tokenData?.preferred_username}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {tokenData?.email}
                                            </Typography>
                                        </Box>
                                        <Avatar
                                            sx={{
                                                width: 36,
                                                height: 36,
                                                bgcolor: "primary.main",
                                                fontSize: "0.95rem",
                                                fontWeight: 600,
                                            }}
                                        >
                                            {(tokenData?.name || tokenData?.preferred_username || "U")
                                                .split(" ")
                                                .map(n => n[0])
                                                .join("")
                                                .toUpperCase()
                                                .slice(0, 2)}
                                        </Avatar>
                                    </Box>

                                    {/* Profile Popover */}
                                    <Popover
                                        open={Boolean(profileAnchor)}
                                        anchorEl={profileAnchor}
                                        onClose={() => setProfileAnchor(null)}
                                        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                        transformOrigin={{ vertical: "top", horizontal: "right" }}
                                        slotProps={{
                                            paper: {
                                                sx: {
                                                    mt: 1.5,
                                                    borderRadius: 3,
                                                    minWidth: 300,
                                                    boxShadow: "0 10px 40px rgba(0,0,0,0.12)",
                                                    border: "1px solid",
                                                    borderColor: "divider",
                                                },
                                            },
                                        }}
                                    >
                                        {/* Header */}
                                        <Box sx={{
                                            p: 3,
                                            background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                                            color: "white",
                                            textAlign: "center",
                                        }}>
                                            <Avatar
                                                sx={{
                                                    width: 64,
                                                    height: 64,
                                                    mx: "auto",
                                                    mb: 1.5,
                                                    bgcolor: "rgba(255,255,255,0.2)",
                                                    fontSize: "1.5rem",
                                                    fontWeight: 700,
                                                    border: "3px solid rgba(255,255,255,0.3)",
                                                }}
                                            >
                                                {(tokenData?.name || tokenData?.preferred_username || "U")
                                                    .split(" ")
                                                    .map(n => n[0])
                                                    .join("")
                                                    .toUpperCase()
                                                    .slice(0, 2)}
                                            </Avatar>
                                            <Typography variant="h6" fontWeight={700}>
                                                {tokenData?.name || tokenData?.preferred_username}
                                            </Typography>
                                            <Chip
                                                label="Active Member"
                                                size="small"
                                                sx={{
                                                    mt: 1,
                                                    bgcolor: "rgba(255,255,255,0.2)",
                                                    color: "white",
                                                    fontWeight: 500,
                                                    fontSize: "0.75rem",
                                                }}
                                            />
                                        </Box>

                                        {/* Details */}
                                        <Box sx={{ p: 2.5 }}>
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
                                                <EmailOutlinedIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">Email</Typography>
                                                    <Typography variant="body2" fontWeight={500}>
                                                        {tokenData?.email || "Not provided"}
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
                                                <PersonOutlineIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">Username</Typography>
                                                    <Typography variant="body2" fontWeight={500}>
                                                        {tokenData?.preferred_username || "N/A"}
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                                <BadgeOutlinedIcon sx={{ color: "text.secondary", fontSize: 20 }} />
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">User ID</Typography>
                                                    <Typography variant="body2" fontWeight={500} sx={{ fontSize: "0.75rem", wordBreak: "break-all" }}>
                                                        {tokenData?.sub || "N/A"}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </Box>

                                        <Divider />

                                        {/* Logout */}
                                        <Box sx={{ p: 1.5 }}>
                                            <Button
                                                fullWidth
                                                color="error"
                                                startIcon={<LogoutIcon />}
                                                onClick={() => {
                                                    setProfileAnchor(null);
                                                    logout();
                                                }}
                                                sx={{
                                                    justifyContent: "flex-start",
                                                    px: 2,
                                                    borderRadius: 2,
                                                }}
                                            >
                                                Logout
                                            </Button>
                                        </Box>
                                    </Popover>
                                </Box>
                            </Toolbar>
                        </AppBar>

                        <Box component="main" sx={{ flexGrow: 1, py: 4 }}>
                            <Routes>
                                <Route path="/activities" element={<ActivitiesPage />} />
                                <Route path="/activities/:id" element={<ActivityDetail />} />
                                <Route path="/" element={<Navigate to="/activities" replace />} />
                            </Routes>
                        </Box>
                    </Box>
                )}
            </Router>
        </ThemeProvider>
    );
}


export default App