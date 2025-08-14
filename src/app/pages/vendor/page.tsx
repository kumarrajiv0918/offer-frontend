'use client';

import { useEffect, useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    Stack,
    IconButton,
    Grid,
    Snackbar,
    Alert,
    Dialog,
    DialogActions,
    DialogTitle,
    DialogContent,
    DialogContentText,
    Tooltip,
    TextField,
    Button
} from '@mui/material';
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import EditIcon from '@mui/icons-material/Edit';
import axios, { AxiosError } from 'axios';
import DashboardLayout from '@/app/components/layout/layout';

interface Vendor {
    id: number;
    businessName: string;
    email: string;
    phoneNo: string;
    representativeName: string;
    address: string;
    categories: string;
}

export default function VendorsPage() {
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(false);

    // Edit dialog state
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [selectedVendorId, setSelectedVendorId] = useState<number | null>(null);
    const [categories, setCategories] = useState("");

    // Snackbar state
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");

    // Pagination state
    const [pagination, setPagination] = useState({ page: 0, pageSize: 10 });

    const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

    /** Show snackbar helper */
    const showSnackbar = (message: string, severity: "success" | "error") => {
        setSnackbarMessage(message);
        setSnackbarSeverity(severity);
        setOpenSnackbar(true);
    };

    /** Fetch Vendors */
    const fetchVendors = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${BASE_URL}/vendor/vendors`);
            setVendors(res.data?.data || []);
        } catch (error) {
            handleApiError(error, "Failed to fetch vendors");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVendors();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /** Handle API Errors */
    const handleApiError = (error: unknown, defaultMessage: string) => {
        if (axios.isAxiosError(error)) {
            const axiosError = error as AxiosError<{ error?: string; message?: string }>;
            const errorMsg =
                axiosError.response?.data?.error ||
                axiosError.response?.data?.message ||
                axiosError.message ||
                defaultMessage;
            showSnackbar(errorMsg, "error");
        } else {
            showSnackbar(defaultMessage, "error");
        }
    };

    /** Handle Edit Button Click */
    const handleEditClick = (vendor: Vendor) => {
        setSelectedVendorId(vendor.id);
        setCategories(vendor.categories || "");
        setEditDialogOpen(true);
    };

    /** Handle Update */
    const handleUpdate = async () => {
        if (!categories.trim()) {
            showSnackbar("Categories is required", "error");
            return;
        }

        if (!selectedVendorId) {
            showSnackbar("Invalid vendor selected", "error");
            return;
        }

        try {
            setLoading(true);
            await axios.put(`${BASE_URL}/vendor/updateVendorCategories/${selectedVendorId}`, { categories });
            showSnackbar("Vendor category updated successfully!", "success");
            setEditDialogOpen(false);
            fetchVendors();
        } catch (error) {
            handleApiError(error, "Failed to update categories");
        } finally {
            setLoading(false);
        }
    };

    /** Table Columns */
    const columns = [
        { field: 'id', headerName: 'ID', flex: 0.1 },
        { field: 'businessName', headerName: 'Business Name', flex: 0.2 },
        { field: 'email', headerName: 'Email', flex: 0.2 },
        { field: 'phoneNo', headerName: 'Phone', flex: 0.2 },
        { field: 'representativeName', headerName: 'Business Rep', flex: 0.2 },
        { field: 'address', headerName: 'Address', flex: 0.2 },
        { field: 'categories', headerName: 'Categories', flex: 0.2 },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 120,
            sortable: false,
            renderCell: (params: any) => (
                <Stack direction="row" spacing={1}>
                    <Tooltip title='Update Categories'>
                        <IconButton
                            color="primary"
                            size="small"
                            onClick={() => handleEditClick(params.row)}
                        >
                            <EditIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>
            ),
        },
    ];

    return (
        <DashboardLayout>
            <Grid>
                <Grid container justifyContent="space-between" alignItems="center">
                    <Typography variant="h4" gutterBottom>
                        Vendor Submissions
                    </Typography>
                </Grid>

                <Paper sx={{ p: 2, mt: 2 }}>
                    <Box sx={{ height: 430, width: '100%', overflowX: 'auto' }}>
                        <DataGrid
                            rows={vendors}
                            columns={columns.map((col) => ({ ...col, flex: 1, editable: false }))}
                            pageSizeOptions={[5, 10, 20, 50, 100]}
                            paginationModel={pagination}
                            onPaginationModelChange={setPagination}
                            disableRowSelectionOnClick
                            autoHeight
                            loading={loading}
                            sortModel={[{ field: "id", sort: "desc" }]}
                            slots={{ toolbar: GridToolbar }}
                            slotProps={{
                                toolbar: {
                                    showQuickFilter: true,
                                    quickFilterProps: { debounceMs: 500 },
                                    sx: {
                                        backgroundColor: "#f5f5f5",
                                        borderRadius: "4px",
                                        padding: "8px",
                                        '& .MuiButton-text': { color: '#44a7a2' },
                                    },
                                },
                            }}
                        />
                    </Box>
                </Paper>

                {/* Edit Dialog */}
                <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="xs" fullWidth>
                    <DialogTitle>Update Vendor Categories</DialogTitle>
                    <DialogContent>
                        <DialogContentText>Enter new category for this vendor.</DialogContentText>
                        <TextField
                            margin="normal"
                            label="Categories"
                            fullWidth
                            value={categories}
                            onChange={(e) => setCategories(e.target.value)}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleUpdate} variant="contained" disabled={loading}>
                            {loading ? "Updating..." : "Update"}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Snackbar */}
                <Snackbar
                    open={openSnackbar}
                    autoHideDuration={3000}
                    anchorOrigin={{ vertical: "top", horizontal: "right" }}
                    onClose={() => setOpenSnackbar(false)}
                >
                    <Alert
                        onClose={() => setOpenSnackbar(false)}
                        severity={snackbarSeverity}
                        sx={{ width: '100%' }}
                    >
                        {snackbarMessage}
                    </Alert>
                </Snackbar>
            </Grid>
        </DashboardLayout>
    );
}
