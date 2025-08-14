'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import Grid from '@mui/material/Grid';
import {
    Button,
    Typography,
    Paper,
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Snackbar,
    Alert,
    Tooltip,
} from '@mui/material';
import CustomerForm from '@/app/components/customerCom/CustomerForm';
import AddIcon from '@mui/icons-material/Add';
import DashboardLayout from '@/app/components/layout/layout';

interface Customer {
    id: number;
    name: string;
    email: string;
    categories: string;
    phoneNo: string | null;
    location: string;
    message: string | null;
    otp?: string | null;
    status?: string | null;
}

export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [pagination, setPagination] = useState({ page: 0, pageSize: 10 });
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${BASE_URL}/customer/getCustomers`);
            const rawData = response.data.data || [];

            // Map API keys to match DataGrid columns
            const mappedData = rawData.map((item: any, index: number) => ({
                id: item.id || index + 1,
                name: item.name,
                email: item.email,
                categories: item.categories,
                phoneNo: item.phoneNo,
                location: item.location,
                message: item.message,
                otp: item.otp,
                status: item.status,
            }));

            setCustomers(mappedData);
        } catch (error) {
            console.error('Error fetching customers:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFormSubmit = async (formData: any) => {
        try {
            await axios.post(`${BASE_URL}/customer/addCustomer`, formData);
            setOpenSnackbar(true);
            setOpenDialog(false);
            fetchCustomers();
        } catch (error) {
            console.error("Submission error:", error);
        }
    };

    const columns = [
        { field: 'id', headerName: 'ID', flex: 0.1 },
        { field: 'name', headerName: 'Name', flex: 0.2 },
        { field: 'email', headerName: 'Email', flex: 0.2 },
        { field: 'categories', headerName: 'Category', flex: 0.2 },
        { field: 'phoneNo', headerName: 'Phone', flex: 0.2 },
        { field: 'location', headerName: 'Location', flex: 0.2 },
        { field: 'message', headerName: 'Message', flex: 0.2 },
        { field: 'otp', headerName: 'OTP', flex: 0.2 },
        { field: 'status', headerName: 'Status', flex: 0.2 },
    ];

    return (
        <DashboardLayout>
            <Grid>
                <Grid container justifyContent="space-between" alignItems="center">
                    <Grid>
                        <Typography variant="h4" gutterBottom>
                            Customer Submissions
                        </Typography>
                    </Grid>
                    <Grid>
                        <Tooltip title="Add Customer">
                            <Button variant="contained" color="primary" onClick={() => setOpenDialog(true)}>
                                <AddIcon /> Add
                            </Button>
                        </Tooltip>
                    </Grid>
                </Grid>
                <Paper sx={{ p: 2, mt: 2 }}>
                    <Box sx={{ height: 430, width: '100%', overflowX: 'auto' }}>
                        <DataGrid
                            rows={customers}
                            columns={columns.map((col) => ({ ...col, editable: false }))}
                            pageSizeOptions={[5, 10, 20, 50, 100]}
                            paginationModel={pagination}
                            onPaginationModelChange={setPagination}
                            disableRowSelectionOnClick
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
                                        '& .MuiButton-text': {
                                            color: '#44a7a2',
                                        },
                                    },
                                },
                            }}
                        />
                    </Box>
                </Paper>

                {/* Add Customer Dialog */}
                <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
                    <DialogTitle>Add Customer</DialogTitle>
                    <DialogContent dividers>
                        <CustomerForm onSubmit={handleFormSubmit} />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                        <Button type="submit" form="customer-form" variant="contained">
                            Submit
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Snackbar on success */}
                <Snackbar open={openSnackbar} autoHideDuration={3000} onClose={() => setOpenSnackbar(false)}>
                    <Alert onClose={() => setOpenSnackbar(false)} severity="success" sx={{ width: '100%' }}>
                        Customer added successfully!
                    </Alert>
                </Snackbar>
            </Grid>
        </DashboardLayout>
    );
}
