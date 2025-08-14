'use client';

import { useEffect, useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    Button,
    Stack,
    IconButton,
    Grid,
    Snackbar,
    Alert,
    Dialog,
    DialogActions,
    DialogTitle,
    DialogContent,
    Toolbar,
} from '@mui/material';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';
import DashboardLayout from '@/app/components/layout/layout';
import ReedemForm from '@/app/components/reedemCom/reedemForm';

export default function VendorsPage() {
    const [reedems, setReedems] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [pagination, setPagination] = useState({ page: 0, pageSize: 10 });

    const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

    const fetchReedems = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${BASE_URL}/reedem/getAllReedem`);
            setReedems(res.data.data || []);
        } catch (error) {
            console.error('Error fetching redeem records:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReedems();
    }, []);

    const handleDialogClose = () => {
        setOpenDialog(false);
    };

    const handleSnackbarClose = () => {
        setOpenSnackbar(false);
    };

    const handleFormSubmit = () => {
        handleDialogClose();
        fetchReedems();
        setOpenSnackbar(true);
    };

    const columns = [
        { field: 'id', headerName: 'ID', flex: 0.1 },
        { field: 'customerName', headerName: 'Customer Name', flex: 0.2 },
        { field: 'customerCategories', headerName: 'Customer Categories', flex: 0.2 },
        { field: 'vendorName', headerName: 'Vendor Name', flex: 0.2 },
        { field: 'customerId', headerName: 'Customer ID', flex: 0.2 },
        { field: 'vendorId', headerName: 'Vendor ID', flex: 0.2 },
        { field: 'otp', headerName: 'OTP', flex: 0.2 },
        { field: 'status', headerName: 'Status', flex: 0.2 },
    ];

    return (
        <DashboardLayout>
            <Grid>
                <Grid container justifyContent="space-between" alignItems="center">
                    <Grid item>
                        <Typography variant="h4" gutterBottom>
                            Redeem Submissions
                        </Typography>
                    </Grid>
                    <Grid item>
                        <Toolbar title="Redeem" >
                            <Button variant="contained" color="primary" onClick={() => setOpenDialog(true)}>
                                Redeem
                            </Button>
                        </Toolbar>
                    </Grid>
                </Grid>

                <Paper sx={{ p: 2, mt: 2 }}>
                    <Box sx={{ height: 430, width: '100%', overflowX: 'auto' }}>
                        <DataGrid
                            rows={reedems || []}
                            columns={columns.map((col) => ({ ...col, flex: 1, editable: false }))}
                            pageSizeOptions={[5, 10, 20, 50, 100]}
                            paginationModel={pagination}
                            onPaginationModelChange={setPagination}
                            disableRowSelectionOnClick
                            autoHeight
                            sortModel={[{ field: 'id', sort: 'desc' }]}
                            slots={{ toolbar: GridToolbar }}
                            slotProps={{
                                toolbar: {
                                    showQuickFilter: true,
                                    quickFilterProps: { debounceMs: 500 },
                                    sx: {
                                        backgroundColor: '#f5f5f5',
                                        borderRadius: '4px',
                                        padding: '8px',
                                        '& .MuiButton-text': {
                                            color: '#44a7a2',
                                        },
                                    },
                                },
                            }}
                        />
                    </Box>
                </Paper>

                {/* Add Redeem Dialog */}
                <Dialog
                    open={openDialog}
                    onClose={handleDialogClose}
                    maxWidth="sm"
                    fullWidth
                >
                    <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6">Add Redeem</Typography>
                        <IconButton onClick={handleDialogClose}>
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>

                    <DialogContent dividers sx={{ p: 2 }}>
                        <ReedemForm onSubmit={handleFormSubmit} />
                    </DialogContent>
                </Dialog>

                {/* Success Snackbar */}
                <Snackbar
                    open={openSnackbar}
                    autoHideDuration={3000}
                    onClose={handleSnackbarClose}
                    anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <Alert onClose={handleSnackbarClose} severity="success" sx={{ width: '100%' }}>
                        Redeem submitted successfully!
                    </Alert>
                </Snackbar>
            </Grid>
        </DashboardLayout>
    );
}
