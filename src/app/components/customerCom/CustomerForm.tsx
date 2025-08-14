'use client';

import { Grid, TextField, Button } from '@mui/material';
import { useState, useEffect } from 'react';
import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

interface CustomerFormProps {
    onSubmit: (formData: any) => void;
    initialData?: any;
}

const CustomerForm = ({ onSubmit, initialData = {} }: CustomerFormProps) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        categories: '',
        phoneNo: '',
        location: '',
        message: '',
        vendors: [] as { id: number; name: string }[], // NEW
        ...initialData,
    });

    const [errors, setErrors] = useState({
        name: '',
        email: '',
        categories: '',
        phoneNo: '',
        location: '',
    });

    const [vendorList, setVendorList] = useState<{ id: number; businessName: string; representativeName: string; address: string }[]>([]);

    const validateField = (name: string, value: string) => {
        let error = '';

        switch (name) {
            case 'name':
                if (!value.trim()) error = 'Name is required';
                break;
            case 'email':
                if (!value.trim()) error = 'Email is required';
                else if (!/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(value))
                    error = 'Invalid email format';
                break;
            case 'categories':
                if (!value.trim()) error = 'Category is required';
                break;
            case 'phoneNo':
                if (!value.trim()) error = 'Phone number is required';
                else if (!/^\d{10}$/.test(value)) error = 'Phone number must be exactly 10 digits';
                break;
            case 'location':
                if (!value.trim()) error = 'Location is required';
                break;
        }

        setErrors((prev) => ({ ...prev, [name]: error }));
        return error === '';
    };

    const handleChange = async (e: any) => {
        const { name, value } = e.target;
        setFormData((prev: any) => ({ ...prev, [name]: value }));
        validateField(name, value);

        // When categories change → fetch vendors
        if (name === 'categories' && value.trim()) {
            try {
                const vendorRes = await axios.post(`${BASE_URL}/vendor/getVendorByCategories`, {
                    categories: value
                });
                if (vendorRes.data?.status && Array.isArray(vendorRes.data.data)) {
                    setVendorList(vendorRes.data.data);

                    // auto-select all vendors
                    const selectedVendors = vendorRes.data.data.map((v: any) => ({
                        id: v.id,
                        name: v.businessName,
                        address: v.address,
                        representativeName: v.representativeName
                    }));

                    setFormData((prev: any) => ({
                        ...prev,
                        vendors: selectedVendors
                    }));
                } else {
                    setVendorList([]);
                    setFormData((prev: any) => ({ ...prev, vendors: [] }));
                }
            } catch (err) {
                console.error('Error fetching vendors:', err);
                setVendorList([]);
                setFormData((prev: any) => ({ ...prev, vendors: [] }));
            }
        }
    };

    const handleBlur = (e: any) => {
        const { name, value } = e.target;
        validateField(name, value);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        let isValid = true;
        Object.keys(errors).forEach((field) => {
            const value = formData[field as keyof typeof formData] as string;
            if (!validateField(field, value)) {
                isValid = false;
            }
        });

        if (!isValid) return;
        onSubmit(formData);
    };

    return (
        <form id="customer-form" onSubmit={handleSubmit}>
            <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                    <TextField
                        fullWidth
                        label="Name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={!!errors.name}
                        helperText={errors.name}
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        fullWidth
                        label="Email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={!!errors.email}
                        helperText={errors.email}
                    />
                </Grid>
                <Grid item xs={12} sm={6}>
                    <TextField
                        fullWidth
                        label="Categories"
                        name="categories"
                        value={formData.categories}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={!!errors.categories}
                        helperText={errors.categories}
                    />
                </Grid>

                {/* New Vendors Field (Read-only, auto-selected) */}

                <Grid item xs={12} sm={6}>
                    <TextField
                        fullWidth
                        label="Vendors (Auto-selected)"
                        value={vendorList.map((v) => ` (ID: ${v.id}) ${v.businessName}  ${v.representativeName}  ${v.address}`).join(', ')}
                        InputProps={{ readOnly: true }}
                    />
                </Grid>

                <Grid item xs={12} sm={6}>
                    <TextField
                        fullWidth
                        label="Phone Number"
                        name="phoneNo"
                        type="tel"
                        value={formData.phoneNo}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={!!errors.phoneNo}
                        helperText={errors.phoneNo}
                        inputProps={{ maxLength: 10 }}
                    />
                </Grid>
                <Grid item xs={6} sm={6}>
                    <TextField
                        fullWidth
                        label="Location"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={!!errors.location}
                        helperText={errors.location}
                    />
                </Grid>
                <Grid item xs={12}>
                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                    />
                </Grid>
            </Grid>
        </form>
    );
};

export default CustomerForm;
