"use client";

import { ReactNode, useState, useEffect } from "react";
import Sidebar from "@/app/components/layout/sidebar";
import Header from "@/app/components/layout/header";
import { Box, useMediaQuery, Theme } from "@mui/material";

const HEADER_HEIGHT = 64;

export default function DashboardLayout({ children }: { children: ReactNode }) {
    const isMobile = useMediaQuery((theme: Theme) => theme.breakpoints.down("md"));

    const [isSidebarOpen, setSidebarOpen] = useState(true);
    const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    useEffect(() => {
        // Auto-close sidebar on mobile
        if (isMobile) {
            setSidebarOpen(false);
        } else {
            setSidebarOpen(true);
            setMobileSidebarOpen(false);
        }
    }, [isMobile]);

    const toggleSidebar = () => {
        if (isMobile) {
            setMobileSidebarOpen((prev) => !prev);
        } else {
            setSidebarOpen((prev) => !prev);
        }
    };

    return (
        <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
            {/* Sidebar */}
            <Sidebar
                isOpen={isSidebarOpen}
                isMobileOpen={isMobileSidebarOpen}
                onClose={() => setMobileSidebarOpen(false)}
            />

            {/* Main Content */}
            <Box
                sx={{
                    flexGrow: 1,
                    display: "flex",
                    flexDirection: "column",
                    width: isSidebarOpen && !isMobile ? "calc(100% - 240px)" : "100%",
                    transition: "width 0.3s ease",
                }}
            >
                {/* Header */}
                <Header toggleSidebar={toggleSidebar} />

                {/* Scrollable Content */}
                <Box
                    component="main"
                    sx={{
                        flexGrow: 1,
                        overflowY: "auto",
                        p: { xs: 1, sm: 2, md: 3 },
                        backgroundColor: "background.default",
                        minHeight: `calc(100vh - ${HEADER_HEIGHT}px)`,
                    }}
                >
                    {children}
                </Box>
            </Box>
        </Box>
    );
}
