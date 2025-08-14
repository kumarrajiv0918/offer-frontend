"use client";
import {
    AppBar,
    Toolbar,
    IconButton,
    Tooltip,
    Box,
    Avatar,
    Menu,
    MenuItem,
    Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Header({ toggleSidebar }: { toggleSidebar: () => void }) {
    const router = useRouter();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        localStorage.clear();
        handleMenuClose();
        router.push("/");
    };

    return (
        <AppBar position="sticky" sx={{ backgroundColor: "grey" }}>
            <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
                {/* Sidebar Toggle */}
                <Box>
                    <Tooltip title="Toggle Sidebar" arrow>
                        <IconButton color="inherit" edge="start" onClick={toggleSidebar}>
                            <MenuIcon />
                        </IconButton>
                    </Tooltip>
                </Box>

                {/* Profile Menu */}
                <Box>
                    <Tooltip title="Profile" arrow>
                        <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
                            <Avatar alt="User Profile" src="/profile-pic.jpg" />
                        </IconButton>
                    </Tooltip>
                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleMenuClose}
                        anchorOrigin={{
                            vertical: "bottom",
                            horizontal: "right",
                        }}
                        transformOrigin={{
                            vertical: "top",
                            horizontal: "right",
                        }}
                    >
                        <MenuItem onClick={handleLogout}>
                            <Typography textAlign="center">Log Out</Typography>
                        </MenuItem>
                    </Menu>
                </Box>
            </Toolbar>
        </AppBar>
    );
}
