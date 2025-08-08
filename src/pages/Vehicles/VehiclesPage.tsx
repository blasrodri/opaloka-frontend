import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  IconButton,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Add,
  Search,
  Visibility,
  Edit,
  Delete,
  FilterList,
  Build,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { fetchVehicles, updateVehicle, createVehicle } from '@/store/slices/vehicleSlice';
import { Vehicle, VehicleStage, VehicleStatus, SourceType, VehicleFormData } from '@/types';
import { formatCurrency, formatDate, getPhotoDisplayUrl } from '@/utils';
import * as yup from 'yup';
import PhotoUpload from '@/components/FileUpload/PhotoUpload';
import vehicleService from '@/services/vehicleService';
import { useNavigate } from 'react-router-dom';

// Validation schema for vehicle form
const vehicleValidationSchema = yup.object({
  vin: yup.string().required('VIN is required').min(17, 'VIN must be 17 characters').max(17, 'VIN must be 17 characters'),
  license_plate: yup.string().required('License plate is required'),
  brand: yup.string().required('Brand is required'),
  model: yup.string().required('Model is required'),
  year: yup.number().required('Year is required').min(1900, 'Year must be at least 1900').max(new Date().getFullYear() + 1, 'Year cannot be in the future'),
  km: yup.number().required('KM is required').min(0, 'KM cannot be negative'),
  source_type: yup.string().required('Source type is required'),
  source_name: yup.string().required('Source name is required'),
  notes: yup.string().optional(),
  current_stage: yup.string().oneOf(['received', 'quoted', 'in_repair', 'ready_for_sale', 'sold']).default('received'),
  status: yup.string().oneOf(['active', 'inactive', 'sold']).default('active'),
});

const VehiclesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { vehicles, loading, error } = useAppSelector((state) => state.vehicles);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<VehicleStage | ''>('');
  const [statusFilter, setStatusFilter] = useState<VehicleStatus | ''>('');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [editFormData, setEditFormData] = useState<VehicleFormData>({
    vin: '',
    license_plate: '',
    brand: '',
    model: '',
    year: 0,
    km: 0,
    source_type: 'insurance',
    source_name: '',
    notes: '',
    current_stage: 'received',
    status: 'active',
  });
  const [editLoading, setEditLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Add vehicle dialog state
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addFormData, setAddFormData] = useState<VehicleFormData>({
    vin: '',
    license_plate: '',
    brand: '',
    model: '',
    year: 0,
    km: 0,
    source_type: 'insurance',
    source_name: '',
    notes: '',
    current_stage: 'received',
    status: 'active',
  });
  const [addLoading, setAddLoading] = useState(false);
  const [addValidationErrors, setAddValidationErrors] = useState<Record<string, string>>({});

  // Repairs dialog state
  const [repairsDialogOpen, setRepairsDialogOpen] = useState(false);
  const [selectedVehicleForRepairs, setSelectedVehicleForRepairs] = useState<Vehicle | null>(null);
  const [vehicleRepairs, setVehicleRepairs] = useState<any[]>([]);
  const [repairsLoading, setRepairsLoading] = useState(false);

  // Photo gallery dialog state
  const [photoGalleryOpen, setPhotoGalleryOpen] = useState(false);
  const [selectedVehiclePhotos, setSelectedVehiclePhotos] = useState<string[]>([]);
  const [selectedVehicleName, setSelectedVehicleName] = useState<string>('');

  useEffect(() => {
    console.log('VehiclesPage: Component mounted, dispatching fetchVehicles');
    dispatch(fetchVehicles({}));
  }, [dispatch]);

  // Debug logging
  useEffect(() => {
    console.log('VehiclesPage: State updated:', { vehicles, loading, error });
  }, [vehicles, loading, error]);

  const handleEditClick = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setEditFormData({
      vin: vehicle.vin,
      license_plate: vehicle.license_plate,
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year,
      km: vehicle.km,
      source_type: vehicle.source_type,
      source_name: vehicle.source_name,
      notes: vehicle.notes || '',
      current_stage: vehicle.current_stage,
      status: vehicle.status,
    });
    setEditDialogOpen(true);
  };

  const handleEditClose = () => {
    setEditDialogOpen(false);
    setEditingVehicle(null);
    setEditFormData({
      vin: '',
      license_plate: '',
      brand: '',
      model: '',
      year: 0,
      km: 0,
      source_type: 'insurance',
      source_name: '',
      notes: '',
      current_stage: 'received',
      status: 'active',
    });
    setValidationErrors({});
  };

  // Photo handling for edit
  const handleEditPhotoUpload = async (files: File[]) => {
    if (!editingVehicle) return;

    try {
      await vehicleService.uploadVehiclePhotos(editingVehicle.id, files);
      // Refresh the vehicle data to show new photos
      dispatch(fetchVehicles({}));
    } catch (error: any) {
      console.error('Error uploading photos:', error);
      alert('Error uploading photos. Please try again.');
    }
  };

  const handleEditPhotoDelete = async (photoUrl: string) => {
    if (!editingVehicle) return;

    try {
      await vehicleService.deleteVehiclePhoto(editingVehicle.id, photoUrl);
      // Refresh the vehicle data to show updated photos
      dispatch(fetchVehicles({}));
    } catch (error: any) {
      console.error('Error deleting photo:', error);
      alert('Error deleting photo. Please try again.');
    }
  };

  const handleEditSubmit = async () => {
    if (!editingVehicle) return;

    setEditLoading(true);
    try {
      // Validate the form data
      await vehicleValidationSchema.validate(editFormData, { abortEarly: false });

      console.log('Updating vehicle:', editingVehicle.id, editFormData);

      // Dispatch the update action
      await dispatch(updateVehicle({
        id: editingVehicle.id,
        vehicleData: editFormData
      })).unwrap();

      // Close the dialog
      handleEditClose();

      // Show success message
      alert('Vehicle updated successfully!');
    } catch (error: any) {
      console.error('Error updating vehicle:', error);
      if (error.name === 'ValidationError') {
        const newErrors: Record<string, string> = {};
        error.inner.forEach((err: any) => {
          newErrors[err.path] = err.message;
        });
        setValidationErrors(newErrors);
        alert(`Validation error: ${error.message}`);
      } else {
        alert('Error updating vehicle. Please try again.');
      }
    } finally {
      setEditLoading(false);
    }
  };

  const handleInputChange = (field: keyof VehicleFormData, value: any) => {
    setEditFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    setValidationErrors(prev => ({
      ...prev,
      [field]: '',
    }));
  };

  // Add vehicle handlers
  const handleAddClick = () => {
    setAddFormData({
      vin: '',
      license_plate: '',
      brand: '',
      model: '',
      year: 0,
      km: 0,
      source_type: 'insurance',
      source_name: '',
      notes: '',
    });
    setAddValidationErrors({});
    setAddDialogOpen(true);
  };

  const handleAddClose = () => {
    setAddDialogOpen(false);
    setAddFormData({
      vin: '',
      license_plate: '',
      brand: '',
      model: '',
      year: 0,
      km: 0,
      source_type: 'insurance',
      source_name: '',
      notes: '',
    });
    setAddValidationErrors({});
  };

  const handleAddSubmit = async () => {
    setAddLoading(true);
    try {
      // Validate the form data
      await vehicleValidationSchema.validate(addFormData, { abortEarly: false });

      console.log('Creating vehicle with data:', addFormData);

      // Create the vehicle first
      const newVehicle = await dispatch(createVehicle({
        ...addFormData,
        current_stage: 'received',
        status: 'active'
      })).unwrap();

      console.log('Vehicle created successfully:', newVehicle);

      // Photos will be handled separately after creation

      // Close the dialog
      handleAddClose();

      // Show success message
      alert('Vehicle created successfully!');

      // Refresh the vehicle list
      dispatch(fetchVehicles({}));
    } catch (error: any) {
      console.error('Error creating vehicle:', error);
      console.error('Error details:', {
        response: error.response?.data,
        status: error.response?.status,
        message: error.message
      });

      if (error.name === 'ValidationError') {
        const newErrors: Record<string, string> = {};
        error.inner.forEach((err: any) => {
          newErrors[err.path] = err.message;
        });
        setAddValidationErrors(newErrors);
        alert(`Validation error: ${error.message}`);
      } else if (error.response?.data?.message) {
        // Show the specific error message from the backend
        alert(`Error: ${error.response.data.message}`);
      } else {
        alert(`Error creating vehicle: ${error.message || 'Please try again.'}`);
      }
    } finally {
      setAddLoading(false);
    }
  };

  const handleAddInputChange = (field: keyof VehicleFormData, value: any) => {
    setAddFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    setAddValidationErrors(prev => ({
      ...prev,
      [field]: '',
    }));
  };

  // Photo handling will be done separately after vehicle creation

  // Photo gallery handlers
  const handlePhotoGalleryOpen = (vehicle: Vehicle) => {
    console.log('Opening photo gallery for vehicle:', vehicle.id);
    console.log('Original photos:', vehicle.photos);
    // Filter out placeholder photos (photo1.jpg pattern)
    const realPhotos = vehicle.photos?.filter(photo =>
      !photo.match(/photo\d+\.jpg$/) && !photo.match(/^photo\d+$/)
    ) || [];
    const transformedPhotos = realPhotos.map(photo => {
      const transformed = getPhotoDisplayUrl(photo);
      console.log('Original photo URL:', photo);
      console.log('Transformed photo URL:', transformed);
      return transformed;
    });
    console.log('Transformed photos:', transformedPhotos);
    setSelectedVehiclePhotos(transformedPhotos);
    setSelectedVehicleName(`${vehicle.brand} ${vehicle.model} (${vehicle.license_plate})`);
    setPhotoGalleryOpen(true);
  };

  const handlePhotoGalleryClose = () => {
    setPhotoGalleryOpen(false);
    setSelectedVehiclePhotos([]);
    setSelectedVehicleName('');
  };

  // Repairs handling
  const handleViewRepairs = async (vehicle: Vehicle) => {
    setSelectedVehicleForRepairs(vehicle);
    setRepairsDialogOpen(true);
    setRepairsLoading(true);

    try {
      // Fetch repairs for this specific vehicle
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8080/api/v1'}/repairs?vehicle_id=${vehicle.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('opaloka_token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setVehicleRepairs(data.repairs || data || []);
      } else {
        console.error('Failed to fetch repairs for vehicle:', vehicle.id);
        setVehicleRepairs([]);
      }
    } catch (error) {
      console.error('Error fetching repairs for vehicle:', error);
      setVehicleRepairs([]);
    } finally {
      setRepairsLoading(false);
    }
  };

  const handleRepairsDialogClose = () => {
    setRepairsDialogOpen(false);
    setSelectedVehicleForRepairs(null);
    setVehicleRepairs([]);
  };

  const handleAddNewRepair = () => {
    if (selectedVehicleForRepairs) {
      // Store the selected vehicle license plate in localStorage so the repairs page can use it
      localStorage.setItem('selectedVehicleForRepair', selectedVehicleForRepairs.license_plate);
      // Close the dialog
      handleRepairsDialogClose();
      // Navigate to repairs page
      navigate('/repairs');
    }
  };

  const getStageColor = (stage: VehicleStage) => {
    switch (stage) {
      case 'received':
        return 'primary';
      case 'quoted':
        return 'info';
      case 'in_repair':
        return 'warning';
      case 'ready_for_sale':
        return 'success';
      case 'sold':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusColor = (status: VehicleStatus) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'error';
      case 'sold':
        return 'default';
      default:
        return 'default';
    }
  };

  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesSearch =
      vehicle.vin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.license_plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.model.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStage = !stageFilter || vehicle.current_stage === stageFilter;
    const matchesStatus = !statusFilter || vehicle.status === statusFilter;

    return matchesSearch && matchesStage && matchesStatus;
  });

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Vehicles
        </Typography>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={() => dispatch(fetchVehicles({}))}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{
      width: '100%',
      height: '100%',
      p: 0,
      m: '-24px -24px 0 -24px',
    }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, px: 3 }}>
        <Typography variant="h4" component="h1">
          Vehicles ({filteredVehicles.length})
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              console.log('VehiclesPage: Manual fetch triggered');
              dispatch(fetchVehicles({}));
            }}
          >
            Test Fetch
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<Add />}
            onClick={handleAddClick}
          >
            Add Vehicle
          </Button>
        </Box>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 2, mx: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Search vehicles"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Stage</InputLabel>
              <Select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value as VehicleStage | '')}
                label="Stage"
              >
                <MenuItem value="">All Stages</MenuItem>
                <MenuItem value="received">Received</MenuItem>
                <MenuItem value="quoted">Quoted</MenuItem>
                <MenuItem value="in_repair">In Repair</MenuItem>
                <MenuItem value="ready_for_sale">Ready for Sale</MenuItem>
                <MenuItem value="sold">Sold</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as VehicleStatus | '')}
                label="Status"
              >
                <MenuItem value="">All Status</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
                <MenuItem value="sold">Sold</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="outlined"
              size="small"
              startIcon={<FilterList />}
              onClick={() => {
                setSearchTerm('');
                setStageFilter('');
                setStatusFilter('');
              }}
            >
              Clear
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Debug Info */}
      <Paper sx={{ p: 2, mb: 2, mx: 3 }}>
        <Typography variant="h6" gutterBottom>
          Debug Info
        </Typography>
        <Typography variant="body2">
          Loading: {loading.toString()}
        </Typography>
        <Typography variant="body2">
          Error: {error || 'None'}
        </Typography>
        <Typography variant="body2">
          Vehicles Count: {vehicles.length}
        </Typography>
        <Typography variant="body2">
          Filtered Count: {filteredVehicles.length}
        </Typography>
        <Button
          size="small"
          variant="outlined"
          onClick={() => {
            console.log('Current vehicles:', vehicles);
            console.log('Current state:', { vehicles, loading, error });
          }}
        >
          Log State
        </Button>
      </Paper>

      {/* Vehicles Table */}
      <TableContainer
        component={Paper}
        sx={{
          maxHeight: 'calc(100vh - 300px)',
          overflow: 'auto',
          mx: 3,
          '& .MuiTable-root': {
            minWidth: 'auto',
            maxWidth: '100%',
          },
          '& .MuiTableCell-root': {
            whiteSpace: 'nowrap',
            padding: '6px 8px',
            fontSize: '0.875rem',
          },
          '& .MuiTableCell-head': {
            fontWeight: 600,
          }
        }}
      >
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 150, backgroundColor: 'background.paper' }}>VIN</TableCell>
              <TableCell sx={{ width: 100, backgroundColor: 'background.paper' }}>License Plate</TableCell>
              <TableCell sx={{ width: 120, backgroundColor: 'background.paper' }}>Brand/Model</TableCell>
              <TableCell sx={{ width: 60, backgroundColor: 'background.paper' }}>Year</TableCell>
              <TableCell sx={{ width: 80, backgroundColor: 'background.paper' }}>KM</TableCell>
              <TableCell sx={{ width: 100, backgroundColor: 'background.paper' }}>Stage</TableCell>
              <TableCell sx={{ width: 80, backgroundColor: 'background.paper' }}>Status</TableCell>
              <TableCell sx={{ width: 120, backgroundColor: 'background.paper' }}>Source</TableCell>
              <TableCell sx={{ width: 80, backgroundColor: 'background.paper' }}>Photos</TableCell>
              <TableCell sx={{ width: 100, backgroundColor: 'background.paper' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredVehicles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center">
                  <Typography variant="body2" color="text.secondary">
                    No vehicles found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredVehicles.map((vehicle) => (
                <TableRow key={vehicle.id} hover>
                  <TableCell>{vehicle.vin}</TableCell>
                  <TableCell>{vehicle.license_plate}</TableCell>
                  <TableCell>
                    {vehicle.brand} {vehicle.model}
                  </TableCell>
                  <TableCell>{vehicle.year}</TableCell>
                  <TableCell>{vehicle.km.toLocaleString()}</TableCell>
                  <TableCell>
                    <Chip
                      label={vehicle.current_stage}
                      color={getStageColor(vehicle.current_stage) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={vehicle.status}
                      color={getStatusColor(vehicle.status) as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {vehicle.source_type}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {vehicle.source_name}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {vehicle.photos && vehicle.photos.length > 0 ? (
                      (() => {
                        // Filter out placeholder photos (photo1.jpg pattern)
                        const realPhotos = vehicle.photos.filter(photo =>
                          !photo.match(/photo\d+\.jpg$/) && !photo.match(/^photo\d+$/)
                        );
                        return realPhotos.length > 0 ? (
                          <Chip
                            label={`${realPhotos.length} photo${realPhotos.length > 1 ? 's' : ''}`}
                            size="small"
                            color="primary"
                            variant="outlined"
                            onClick={() => handlePhotoGalleryOpen(vehicle)}
                            sx={{ cursor: 'pointer' }}
                          />
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            No photos
                          </Typography>
                        );
                      })()
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        No photos
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ minWidth: 120 }}>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton
                        size="small"
                        onClick={() => handlePhotoGalleryOpen(vehicle)}
                        title="View photos"
                      >
                        <Visibility fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleViewRepairs(vehicle)}
                        title="View repairs"
                        color="primary"
                      >
                        <Build fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleEditClick(vehicle)}
                        title="Edit vehicle"
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => {/* TODO: Delete vehicle */ }}
                        title="Delete vehicle"
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Edit Vehicle Dialog */}
      <Dialog open={editDialogOpen} onClose={handleEditClose} maxWidth="md" fullWidth>
        <DialogTitle>Edit Vehicle</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="VIN"
                value={editFormData.vin}
                onChange={(e) => handleInputChange('vin', e.target.value)}
                margin="normal"
                error={!!validationErrors.vin}
                helperText={validationErrors.vin}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="License Plate"
                value={editFormData.license_plate}
                onChange={(e) => handleInputChange('license_plate', e.target.value)}
                margin="normal"
                error={!!validationErrors.license_plate}
                helperText={validationErrors.license_plate}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Brand"
                value={editFormData.brand}
                onChange={(e) => handleInputChange('brand', e.target.value)}
                margin="normal"
                error={!!validationErrors.brand}
                helperText={validationErrors.brand}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Model"
                value={editFormData.model}
                onChange={(e) => handleInputChange('model', e.target.value)}
                margin="normal"
                error={!!validationErrors.model}
                helperText={validationErrors.model}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Year"
                type="number"
                value={editFormData.year}
                onChange={(e) => handleInputChange('year', parseInt(e.target.value) || 0)}
                margin="normal"
                error={!!validationErrors.year}
                helperText={validationErrors.year}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="KM"
                type="number"
                value={editFormData.km}
                onChange={(e) => handleInputChange('km', parseInt(e.target.value) || 0)}
                margin="normal"
                error={!!validationErrors.km}
                helperText={validationErrors.km}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="normal" error={!!validationErrors.source_type}>
                <InputLabel>Source Type</InputLabel>
                <Select
                  value={editFormData.source_type}
                  onChange={(e) => handleInputChange('source_type', e.target.value)}
                  label="Source Type"
                >
                  <MenuItem value="insurance">Insurance</MenuItem>
                  <MenuItem value="company">Company</MenuItem>
                  <MenuItem value="individual">Individual</MenuItem>
                </Select>
                {validationErrors.source_type && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {validationErrors.source_type}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Source Name"
                value={editFormData.source_name}
                onChange={(e) => handleInputChange('source_name', e.target.value)}
                margin="normal"
                error={!!validationErrors.source_name}
                helperText={validationErrors.source_name}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="normal" error={!!validationErrors.current_stage}>
                <InputLabel>Current Stage</InputLabel>
                <Select
                  value={editFormData.current_stage}
                  onChange={(e) => handleInputChange('current_stage', e.target.value)}
                  label="Current Stage"
                >
                  <MenuItem value="received">Received</MenuItem>
                  <MenuItem value="quoted">Quoted</MenuItem>
                  <MenuItem value="in_repair">In Repair</MenuItem>
                  <MenuItem value="ready_for_sale">Ready for Sale</MenuItem>
                  <MenuItem value="sold">Sold</MenuItem>
                </Select>
                {validationErrors.current_stage && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {validationErrors.current_stage}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="normal" error={!!validationErrors.status}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={editFormData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  label="Status"
                >
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                  <MenuItem value="sold">Sold</MenuItem>
                </Select>
                {validationErrors.status && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {validationErrors.status}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                value={editFormData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                margin="normal"
                multiline
                rows={3}
              />
            </Grid>
            <Grid item xs={12}>
              <PhotoUpload
                onUpload={handleEditPhotoUpload}
                onDelete={handleEditPhotoDelete}
                existingPhotos={editingVehicle?.photos?.map(photo => getPhotoDisplayUrl(photo)) || []}
                title="Vehicle Photos"
                loading={editLoading}
              />
              <Alert severity="info" sx={{ mt: 1 }}>
                Note: Photos are now publicly accessible through the new URL format.
              </Alert>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleEditClose} disabled={editLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            disabled={editLoading}
            startIcon={editLoading ? <CircularProgress size={16} /> : null}
          >
            {editLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Vehicle Dialog */}
      <Dialog open={addDialogOpen} onClose={handleAddClose} maxWidth="md" fullWidth>
        <DialogTitle>Add New Vehicle</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="VIN"
                value={addFormData.vin}
                onChange={(e) => handleAddInputChange('vin', e.target.value)}
                margin="normal"
                error={!!addValidationErrors.vin}
                helperText={addValidationErrors.vin}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="License Plate"
                value={addFormData.license_plate}
                onChange={(e) => handleAddInputChange('license_plate', e.target.value)}
                margin="normal"
                error={!!addValidationErrors.license_plate}
                helperText={addValidationErrors.license_plate}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Brand"
                value={addFormData.brand}
                onChange={(e) => handleAddInputChange('brand', e.target.value)}
                margin="normal"
                error={!!addValidationErrors.brand}
                helperText={addValidationErrors.brand}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Model"
                value={addFormData.model}
                onChange={(e) => handleAddInputChange('model', e.target.value)}
                margin="normal"
                error={!!addValidationErrors.model}
                helperText={addValidationErrors.model}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Year"
                type="number"
                value={addFormData.year}
                onChange={(e) => handleAddInputChange('year', parseInt(e.target.value) || 0)}
                margin="normal"
                error={!!addValidationErrors.year}
                helperText={addValidationErrors.year}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="KM"
                type="number"
                value={addFormData.km}
                onChange={(e) => handleAddInputChange('km', parseInt(e.target.value) || 0)}
                margin="normal"
                error={!!addValidationErrors.km}
                helperText={addValidationErrors.km}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="normal" error={!!addValidationErrors.source_type}>
                <InputLabel>Source Type</InputLabel>
                <Select
                  value={addFormData.source_type}
                  onChange={(e) => handleAddInputChange('source_type', e.target.value)}
                  label="Source Type"
                >
                  <MenuItem value="insurance">Insurance</MenuItem>
                  <MenuItem value="company">Company</MenuItem>
                  <MenuItem value="individual">Individual</MenuItem>
                </Select>
                {addValidationErrors.source_type && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {addValidationErrors.source_type}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Source Name"
                value={addFormData.source_name}
                onChange={(e) => handleAddInputChange('source_name', e.target.value)}
                margin="normal"
                error={!!addValidationErrors.source_name}
                helperText={addValidationErrors.source_name}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                value={addFormData.notes}
                onChange={(e) => handleAddInputChange('notes', e.target.value)}
                margin="normal"
                multiline
                rows={3}
              />
            </Grid>
            {/* Photos will be handled separately after creation */}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleAddClose} disabled={addLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleAddSubmit}
            variant="contained"
            disabled={addLoading}
            startIcon={addLoading ? <CircularProgress size={16} /> : null}
          >
            {addLoading ? 'Creating...' : 'Create Vehicle'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Photo Gallery Dialog */}
      <Dialog open={photoGalleryOpen} onClose={handlePhotoGalleryClose} maxWidth="lg" fullWidth>
        <DialogTitle>Photos - {selectedVehicleName}</DialogTitle>
        <DialogContent>
          {selectedVehiclePhotos.length > 0 ? (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 2, mt: 2 }}>
              {selectedVehiclePhotos.map((photo, index) => (
                <Box key={index} sx={{ position: 'relative', aspectRatio: '1', overflow: 'hidden', borderRadius: 1 }}>
                  <img
                    src={photo}
                    alt={`Photo ${index + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const placeholder = document.createElement('div');
                      placeholder.style.cssText = `
                        width: 100%;
                        height: 100%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background-color: #f5f5f5;
                        color: #666;
                        font-size: 12px;
                        text-align: center;
                        padding: 8px;
                      `;
                      placeholder.textContent = 'Photo Unavailable';
                      target.parentElement?.appendChild(placeholder);
                    }}
                  />
                </Box>
              ))}
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2 }}>
              No photos available for this vehicle.
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handlePhotoGalleryClose}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Repairs Dialog */}
      <Dialog open={repairsDialogOpen} onClose={handleRepairsDialogClose} maxWidth="lg" fullWidth>
        <DialogTitle>
          <Typography variant="h6" gutterBottom>
            Repairs for {selectedVehicleForRepairs?.license_plate} - {selectedVehicleForRepairs?.brand} {selectedVehicleForRepairs?.model}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {vehicleRepairs.length} repair{vehicleRepairs.length !== 1 ? 's' : ''} found • Stage: {selectedVehicleForRepairs?.current_stage}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {repairsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
            </Box>
          ) : vehicleRepairs.length > 0 ? (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Workshop</TableCell>
                    <TableCell>Estimated Cost</TableCell>
                    <TableCell>Actual Cost</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Start Date</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {vehicleRepairs.map((repair) => (
                    <TableRow key={repair.id}>
                      <TableCell>{repair.workshop_name}</TableCell>
                      <TableCell>{formatCurrency(repair.estimated_cost)}</TableCell>
                      <TableCell>
                        {repair.actual_cost ? formatCurrency(repair.actual_cost) : '-'}
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            {repair.estimated_duration} days
                          </Typography>
                          {repair.actual_duration && (
                            <Typography variant="caption" color="text.secondary">
                              Actual: {repair.actual_duration} days
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={repair.status}
                          color={repair.status === 'completed' ? 'success' :
                            repair.status === 'in_progress' ? 'primary' :
                              repair.status === 'cancelled' ? 'error' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{formatDate(repair.start_date)}</TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => {/* TODO: Navigate to repair detail */ }}
                          title="View repair details"
                        >
                          <Visibility fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2 }}>
              No repairs found for this vehicle. Click "Add New Repair" to create the first repair.
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleAddNewRepair}
            variant="contained"
            startIcon={<Add />}
            color="primary"
          >
            Add New Repair
          </Button>
          <Button onClick={handleRepairsDialogClose}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default VehiclesPage; 