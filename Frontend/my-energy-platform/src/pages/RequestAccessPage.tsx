import React, { useState, type FormEvent } from 'react';
import apiClient from '../api/apiClient';
import { Link } from 'react-router-dom';

// NEW: Import Material-UI components
import { Box, TextField, Button, Typography, CircularProgress, Alert } from '@mui/material';

function RequestAccessPage() {
  const [formData, setFormData] = useState({
    email: '',
    contactInfo: '',
    companyName: '',
    companyLocation: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);
    try {
      const response = await apiClient.post('/request-access', formData);
      setMessage(response.data.message);
    } catch (err) {
      setError('Something went wrong. Please try again later.');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        bgcolor: '#121212'
    }}>
      <Box 
        component="form" 
        onSubmit={handleSubmit}
        sx={{
            bgcolor: '#1e1e1e',
            p: 4,
            borderRadius: 2,
            boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.5)',
            width: '100%',
            maxWidth: '400px',
            color: '#e0e0e0',
            border: '1px solid #333'
        }}
      >
        <Typography variant="h4" component="h1" gutterBottom textAlign="center" fontWeight="bold">
          Request Access
        </Typography>

        {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        {!message && (
          <>
            <Typography variant="body1" textAlign="center" mb={2} color="text.secondary">
              Submit your details and our team will contact you to set up your organization.
            </Typography>
            
            <TextField label="Company Name" name="companyName" fullWidth required margin="normal" onChange={handleChange} autoComplete="organization" />
            <TextField label="Company Location" name="companyLocation" fullWidth required margin="normal" onChange={handleChange} autoComplete="address-line1" />
            <TextField label="Your Contact Email" name="email" type="email" fullWidth required margin="normal" onChange={handleChange} autoComplete="email" />
            <TextField label="Contact Info (Phone, etc.)" name="contactInfo" fullWidth required margin="normal" onChange={handleChange} autoComplete="tel" />
            
            <Button 
              type="submit" 
              variant="contained" 
              fullWidth 
              size="large"
              disabled={isLoading}
              sx={{ mt: 2, mb: 2, py: 1.5, fontWeight: 'bold' }}
            >
              {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Submit Request'}
            </Button>
          </>
        )}
        
        <Typography textAlign="center" color="text.secondary">
          Already have an account? <Link to="/login" style={{ color: '#90caf9' }}>Login</Link>
        </Typography>
      </Box>
    </Box>
  );
}
export default RequestAccessPage;