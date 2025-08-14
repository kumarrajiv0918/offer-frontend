'use client';

import { Grid, TextField, MenuItem, Button, Snackbar, Alert } from '@mui/material';
import { useState } from 'react';
import axios from 'axios';
import { time } from 'console';

interface ReedemFormProps {
    onSubmit?: (formData: any) => void;
    initialData?: any;
}

const ReedemForm = ({ onSubmit, initialData = {} }: ReedemFormProps) => {
    const [formData, setFormData] = useState<any>({
        otp: "",
        customerName: "",
        customerCategories: "",
        vendorName: "",
        customerId: "",
        vendorId: "",
        email: "",
        address: "",
        businessRepresentative: "",
        status: "Reedemed",
        ...initialData,
    });

    const [vendorList, setVendorList] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<any>({});
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error"; }>({ open: false, message: "", severity: "success" });
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setFormData((prev: any) => ({ ...prev, [name]: value }));
        setErrors((prev: any) => ({ ...prev, [name]: "" }));
    };

    const validateOtp = () => {
        if (!formData.otp || formData.otp.trim().length !== 6) {
            setErrors((prev: any) => ({ ...prev, otp: "OTP must be 6 digits" }));
            return false;
        }
        return true;
    };

    const handleOtpBlur = async () => {
        if (!validateOtp()) return;

        try {
            setLoading(true);

            const customerRes = await axios.get(`${BASE_URL}/customer/getCustomerByOTP/${formData.otp}`);
            const { status, message, data } = customerRes?.data;

            if (!status || !data || data.length === 0) {
                setErrors((prev: any) => ({ ...prev, otp: message || "Invalid OTP" }));
                setSnackbar({ open: true, message: message || "Invalid OTP", severity: "error" });
                return;
            }

            const customerData = data[0];

            setFormData((prev: any) => ({
                ...prev,
                customerName: customerData.name,
                customerCategories: customerData.categories,
                customerId: customerData.id
            }));

            const vendorRes = await axios.post(`${BASE_URL}/vendor/getVendorByCategories`, {
                categories: customerData.categories
            });

            if (vendorRes.data.data.length > 0) {
                setFormData((prev: any) => ({
                    ...prev,
                    vendorId: vendorRes.data.data[0].id,
                    vendorName: vendorRes.data.data[0].businessName,
                    address: vendorRes.data.data[0].address,
                    email: vendorRes.data.data[0].email,
                    businessRepresentative: vendorRes.data.data[0].businessRepresentative,
                }));
            }

            setVendorList(vendorRes.data.data);

            // Optional: Show success message from customer API
            setSnackbar({
                open: true,
                message: message || "OTP verified successfully",
                severity: "success"
            });

        } catch (err: any) {
            console.error(err);
            const errorMessage =
                err?.response?.data?.message || "Failed to fetch customer data";
            setErrors((prev: any) => ({ ...prev, otp: errorMessage }));
            setSnackbar({ open: true, message: errorMessage, severity: "error" });
        } finally {
            setLoading(false);
        }
    };

    const handleVendorChange = (e: any) => {
        const selectedVendor = vendorList.find(v => v.id === e.target.value);
        setFormData((prev: any) => ({
            ...prev,
            vendorId: selectedVendor?.id || "",
            vendorName: selectedVendor?.businessName || ""
        }));
        setErrors((prev: any) => ({ ...prev, vendorId: "" }));
    };

    const validateForm = () => {
        const newErrors: any = {};
        if (!formData.otp) newErrors.otp = "OTP is required";
        if (!formData.customerName) newErrors.customerName = "Customer Name is required";
        if (!formData.customerCategories) newErrors.customerCategories = "Customer Category is required";
        if (!formData.vendorId) newErrors.vendorId = "Please select a vendor";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            setLoading(true);

            const res = await axios.post(`${BASE_URL}/reedem/addReedem`, formData);
            const { status, message } = res.data;

            if (status) {
                setSnackbar({
                    open: true,
                    message: message || "Redeem submitted successfully!",
                    severity: "success"
                });
                onSubmit && onSubmit(formData);
            } else {
                // Handle OTP already used or other failure cases
                setSnackbar({
                    open: true,
                    message: message || "Failed to submit redeem.",
                    severity: "error"
                });
            }
        } catch (err: any) {
            console.error(err);
            const apiErrorMessage = err?.response?.data?.message || "Server error during redeem submission.";
            setSnackbar({
                open: true,
                message: apiErrorMessage,
                severity: "error"
            });
        } finally {
            setLoading(false);
        }
    };


    const handleCloseSnackbar = () => {
        setTimeout(() => {
            setSnackbar(prev => ({ ...prev, open: false }));
            setSuccessMessage("");
            setErrorMessage("");
        }, 3000);

    };

    return (
        <>
            <form onSubmit={handleSubmit}>
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            fullWidth
                            label="OTP"
                            name="otp"
                            value={formData.otp}
                            onChange={handleChange}
                            onBlur={handleOtpBlur}
                            disabled={loading}
                            error={!!errors.otp}
                            helperText={errors.otp}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            fullWidth
                            label="Customer Name"
                            name="customerName"
                            value={formData.customerName}
                            disabled
                            error={!!errors.customerName}
                            helperText={errors.customerName}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            fullWidth
                            label="Customer Category"
                            name="customerCategories"
                            value={formData.customerCategories}
                            disabled
                            error={!!errors.customerCategories}
                            helperText={errors.customerCategories}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            select
                            fullWidth
                            label="Select Vendor"
                            name="vendorId"
                            value={formData.vendorId}
                            onChange={handleVendorChange}
                            disabled={vendorList.length === 0 || loading}
                            error={!!errors.vendorId}
                            helperText={errors.vendorId}
                        >
                            {vendorList.map(vendor => (
                                <MenuItem key={vendor.id} value={vendor.id}>
                                    {vendor.businessName}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>

                    <Grid item xs={12} sx={{ textAlign: 'right' }}>
                        <Button type="submit" variant="contained" color="primary" disabled={loading}>
                            {loading ? "Submitting..." : "Submit"}
                        </Button>
                    </Grid>
                </Grid>
            </form>

            {/* Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {successMessage || errorMessage || snackbar.message}
                </Alert>
            </Snackbar>
        </>
    );
};

export default ReedemForm;
