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
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import {
  Add,
  Search,
  Visibility,
  Edit,
  Delete,
  FilterList,
  Clear,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { fetchRepairs, createRepair } from '@/store/slices/repairSlice';
import { fetchVehicles } from '@/store/slices/vehicleSlice';
import { Repair, RepairStatus, RepairFormData, Vehicle } from '@/types';
import { formatCurrency, formatDate } from '@/utils';
import * as yup from 'yup';
import repairService from '@/services/repairService';
import { VEHICLE_STAGES } from '@/constants';

// Override with actual stages from API
const ACTUAL_VEHICLE_STAGES = {
  received: 'received',
  quoted: 'quoted',
  in_repair: 'in_repair',
  ready_for_sale: 'ready_for_sale',
  sold: 'sold',
} as const;

const RepairsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { repairs, loading, error } = useAppSelector((state) => state.repairs);
  const { vehicles: reduxVehicles } = useAppSelector((state) => state.vehicles);
  const { isAuthenticated, user, token } = useAppSelector((state) => state.auth);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<RepairStatus | ''>('');

  // Debug authentication status
  useEffect(() => {
    console.log('RepairsPage: Authentication status:', {
      isAuthenticated,
      hasUser: !!user,
      hasToken: !!token,
      localStorageToken: !!localStorage.getItem('opaloka_token'),
      localStorageUser: !!localStorage.getItem('opaloka_user')
    });
  }, [isAuthenticated, user, token]);

  // Add repair dialog state
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [vehicleSearchTerm, setVehicleSearchTerm] = useState<string>('');
  const [debouncedVehicleSearchTerm, setDebouncedVehicleSearchTerm] = useState<string>('');
  const [vehiclesLoading, setVehiclesLoading] = useState(false);
  const [selectedStages, setSelectedStages] = useState<string[]>(['received', 'in_repair']);
  const [stageCounts, setStageCounts] = useState<Record<string, number>>({});
  const [addFormData, setAddFormData] = useState<RepairFormData>({
    vehicle_id: '',
    estimated_cost: 0,
    buffer_amount: 0,
    estimated_duration: 0,
    workshop_name: '',
    estimation_notes: '',
    notes: '',
  });
  const [addValidationErrors, setAddValidationErrors] = useState<Record<string, string>>({});

  // Validation schema
  const repairValidationSchema = yup.object({
    vehicle_id: yup.string().required('Vehicle is required'),
    estimated_cost: yup.number().required('Estimated cost is required').min(0, 'Cost cannot be negative'),
    buffer_amount: yup.number().required('Buffer amount is required').min(0, 'Buffer cannot be negative'),
    estimated_duration: yup.number().required('Estimated duration is required').min(1, 'Duration must be at least 1 day'),
    workshop_name: yup.string().required('Workshop name is required'),
    estimation_notes: yup.string().optional(),
    notes: yup.string().optional(),
  });

  useEffect(() => {
    console.log('RepairsPage: Component mounted, dispatching fetchRepairs');
    dispatch(fetchRepairs({}));

    // Fetch vehicles suitable for repairs (received, in_repair stages)
    const fetchVehiclesForRepairs = async () => {
      setVehiclesLoading(true);
      try {
        console.log('RepairsPage: Attempting to fetch vehicles from repair service...');
        const vehiclesData = await repairService.getLicensePlatesByStage(selectedStages);
        console.log('RepairsPage: Got vehicles from repair service:', vehiclesData);
        console.log('RepairsPage: Vehicles data type:', typeof vehiclesData);
        console.log('RepairsPage: Vehicles data length:', Array.isArray(vehiclesData) ? vehiclesData.length : 'Not an array');

        if (Array.isArray(vehiclesData) && vehiclesData.length > 0) {
          console.log('RepairsPage: Setting vehicles from repair service:', vehiclesData.length, 'vehicles');
          setVehicles(vehiclesData);
        } else {
          console.log('RepairsPage: No vehicles from repair service, falling back to Redux vehicles');
          dispatch(fetchVehicles({}));
        }
      } catch (error: any) {
        console.error('RepairsPage: Error fetching vehicles for repairs:', error);
        console.log('RepairsPage: Error details:', {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status
        });
        // Fallback to fetching all vehicles if the new endpoint fails
        console.log('RepairsPage: Falling back to Redux vehicles');
        dispatch(fetchVehicles({}));
      } finally {
        setVehiclesLoading(false);
      }
    };

    fetchVehiclesForRepairs();
  }, [dispatch, selectedStages]);

  // Debug logging
  useEffect(() => {
    console.log('RepairsPage: State updated:', { repairs, loading, error });
  }, [repairs, loading, error]);

  // Debug vehicles data
  useEffect(() => {
    console.log('RepairsPage: Vehicles updated:', {
      vehicles,
      vehiclesLoading,
      vehiclesLength: vehicles.length,
      vehiclesType: typeof vehicles,
      isArray: Array.isArray(vehicles),
      firstVehicle: vehicles[0],
      firstVehicleKeys: vehicles[0] ? Object.keys(vehicles[0]) : []
    });
  }, [vehicles, vehiclesLoading]);

  // Use Redux vehicles as fallback if local vehicles is empty
  useEffect(() => {
    if (vehicles.length === 0 && reduxVehicles.length > 0 && !vehiclesLoading) {
      console.log('RepairsPage: Using Redux vehicles as fallback:', reduxVehicles);
      setVehicles(reduxVehicles);
    }
  }, [vehicles.length, reduxVehicles, vehiclesLoading]);

  // Additional fallback: if no vehicles after a delay, try to fetch from Redux again
  useEffect(() => {
    if (vehicles.length === 0 && !vehiclesLoading && reduxVehicles.length === 0) {
      console.log('RepairsPage: No vehicles available, dispatching fetchVehicles again');
      dispatch(fetchVehicles({}));
    }
  }, [vehicles.length, vehiclesLoading, reduxVehicles.length, dispatch]);

  // Debounce vehicle search term for better performance
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedVehicleSearchTerm(vehicleSearchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [vehicleSearchTerm]);

  // Add repair handlers
  const handleAddClick = () => {
    setAddDialogOpen(true);
    // Fetch stage counts when dialog opens
    const fetchStageCounts = async () => {
      try {
        const allVehicles = await repairService.getLicensePlatesByStage([]); // Get all vehicles
        const counts: Record<string, number> = {};
        Object.values(ACTUAL_VEHICLE_STAGES).forEach(stage => {
          counts[stage] = allVehicles.filter((v: any) => v.current_stage === stage).length;
        });
        setStageCounts(counts);
        console.log('RepairsPage: Stage counts fetched:', counts);
      } catch (error) {
        console.error('RepairsPage: Error fetching stage counts:', error);
      }
    };
    fetchStageCounts();
  };

  const handleAddClose = () => {
    setAddDialogOpen(false);
    setAddFormData({
      vehicle_id: '',
      estimated_cost: 0,
      buffer_amount: 0,
      estimated_duration: 0,
      workshop_name: '',
      estimation_notes: '',
      notes: '',
    });
    setAddValidationErrors({});
    setVehicleSearchTerm(''); // Clear search when dialog closes
    setSelectedStages(['received', 'in_repair']); // Reset to default stages
    setStageCounts({}); // Clear stage counts
  };

  const handleAddInputChange = (field: keyof RepairFormData, value: any) => {
    setAddFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    setAddValidationErrors(prev => ({
      ...prev,
      [field]: '',
    }));
  };

  const handleAddSubmit = async () => {
    setAddLoading(true);
    try {
      await repairValidationSchema.validate(addFormData, { abortEarly: false });
      console.log('Creating repair with data:', addFormData);

      const newRepair = await dispatch(createRepair(addFormData)).unwrap();
      console.log('Repair created successfully:', newRepair);

      // Close the dialog
      handleAddClose();

      // Show success message
      alert('Repair created successfully!');

      // Refresh the repair list
      dispatch(fetchRepairs({}));
    } catch (error: any) {
      console.error('Error creating repair:', error);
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
        alert(`Error creating repair: ${error.message || 'Please try again.'}`);
      }
    } finally {
      setAddLoading(false);
    }
  };

  const filteredRepairs = repairs.filter((repair) => {
    const matchesSearch =
      repair.workshop_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      repair.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      repair.vehicle?.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      repair.vehicle?.model?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = !statusFilter || repair.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: RepairStatus) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'in_progress':
        return 'warning';
      case 'pending':
        return 'info';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: RepairStatus) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      case 'pending':
        return 'Pending';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  // Refetch vehicles when selected stages change
  useEffect(() => {
    if (addDialogOpen) {
      console.log('RepairsPage: Selected stages changed, refetching vehicles:', selectedStages);
      const fetchVehiclesForStages = async () => {
        setVehiclesLoading(true);
        try {
          const vehiclesData = await repairService.getLicensePlatesByStage(selectedStages);
          console.log('RepairsPage: Refetched vehicles for stages:', selectedStages, vehiclesData);
          setVehicles(vehiclesData);
        } catch (error) {
          console.error('RepairsPage: Error refetching vehicles for stages:', error);
        } finally {
          setVehiclesLoading(false);
        }
      };
      fetchVehiclesForStages();
    }
  }, [selectedStages, addDialogOpen]);

  // Check for pre-selected vehicle from vehicles page
  useEffect(() => {
    const selectedVehicleLicensePlate = localStorage.getItem('selectedVehicleForRepair');
    if (selectedVehicleLicensePlate) {
      console.log('RepairsPage: Found pre-selected vehicle license plate:', selectedVehicleLicensePlate);
      // Clear the localStorage
      localStorage.removeItem('selectedVehicleForRepair');
      // Auto-open the add repair dialog
      setAddDialogOpen(true);

      // Find the vehicle by license plate and set it in the form
      const findAndSelectVehicle = async () => {
        try {
          console.log('RepairsPage: Fetching vehicles for selection...');
          const vehiclesData = await repairService.getLicensePlatesByStage([]); // Get all vehicles
          console.log('RepairsPage: All available vehicles:', vehiclesData);
          console.log('RepairsPage: Looking for license plate:', selectedVehicleLicensePlate);

          const matchingVehicle = vehiclesData.find((v: any) => v.license_plate === selectedVehicleLicensePlate);

          if (matchingVehicle) {
            console.log('RepairsPage: Found matching vehicle:', matchingVehicle);
            console.log('RepairsPage: Setting vehicle_id to:', matchingVehicle.id);

            // Add a small delay to ensure the dialog is ready
            setTimeout(() => {
              setAddFormData(prev => ({
                ...prev,
                vehicle_id: matchingVehicle.id
              }));
              // Also set the vehicles state to ensure the dropdown has the data
              setVehicles(vehiclesData);
            }, 100);
          } else {
            console.log('RepairsPage: No matching vehicle found for license plate:', selectedVehicleLicensePlate);
            console.log('RepairsPage: Available license plates:', vehiclesData.map((v: any) => v.license_plate));
            // Still set the vehicles state so the dropdown works
            setVehicles(vehiclesData);
          }
        } catch (error) {
          console.error('RepairsPage: Error finding vehicle by license plate:', error);
        }
      };

      findAndSelectVehicle();
    }
  }, []);

  // Debug form data changes
  useEffect(() => {
    console.log('RepairsPage: Form data updated:', addFormData);
  }, [addFormData]);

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
          Repairs
        </Typography>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={() => dispatch(fetchRepairs({}))}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Repairs ({filteredRepairs.length})
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            onClick={() => {
              console.log('RepairsPage: Manual fetch triggered');
              dispatch(fetchRepairs({}));
            }}
          >
            Test Fetch
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              console.log('RepairsPage: Auth test clicked');
              console.log('Current auth state:', { isAuthenticated, user, token });
              console.log('localStorage token:', localStorage.getItem('opaloka_token'));
              console.log('localStorage user:', localStorage.getItem('opaloka_user'));

              // Try to fetch vehicles manually
              repairService.getLicensePlatesByStage(selectedStages)
                .then(vehicles => {
                  console.log('Manual vehicle fetch successful:', vehicles);
                  setVehicles(vehicles);
                })
                .catch(error => {
                  console.error('Manual vehicle fetch failed:', error);
                });
            }}
          >
            Test Auth & Vehicles
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              console.log('RepairsPage: Setting test token');
              // Set the working token we know works
              const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3NTQ3NzE3NjEsImlhdCI6MTc1NDY4NTM2MSwidXNlcl9pZCI6ImUzNjYyN2Y5LTk5ZWUtNGZkZS05YTc3LWZiNjFmOGFjNzgyYiJ9.1nFSpfKTUyURjBpDpLScr8sxAGWsO5zWYBFUOx2eGbw';
              localStorage.setItem('opaloka_token', testToken);
              console.log('Test token set, now trying to fetch vehicles...');

              // Try to fetch vehicles with the test token
              repairService.getLicensePlatesByStage(selectedStages)
                .then(vehicles => {
                  console.log('Vehicle fetch with test token successful:', vehicles);
                  setVehicles(vehicles);
                })
                .catch(error => {
                  console.error('Vehicle fetch with test token failed:', error);
                });
            }}
          >
            Set Test Token
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              console.log('RepairsPage: Testing vehicle selection');
              if (vehicles.length > 0) {
                const firstVehicle = vehicles[0];
                console.log('RepairsPage: Setting first vehicle as test:', firstVehicle);
                setAddFormData(prev => ({
                  ...prev,
                  vehicle_id: firstVehicle.id
                }));
              }
            }}
          >
            Test Vehicle Selection
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddClick}
          >
            Add Repair
          </Button>
        </Box>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Search repairs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as RepairStatus | '')}
                label="Status"
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="in_progress">In Progress</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Repairs Table */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Vehicle</TableCell>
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
              {filteredRepairs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Typography variant="body2" color="text.secondary">
                      No repairs found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredRepairs.map((repair) => (
                  <TableRow key={repair.id}>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {repair.vehicle?.brand} {repair.vehicle?.model}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {repair.vehicle?.license_plate}
                        </Typography>
                      </Box>
                    </TableCell>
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
                        label={getStatusLabel(repair.status)}
                        color={getStatusColor(repair.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{formatDate(repair.start_date)}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton size="small" onClick={() => {/* TODO: View repair details */ }}>
                          <Visibility />
                        </IconButton>
                        <IconButton size="small" onClick={() => {/* TODO: Edit repair */ }}>
                          <Edit />
                        </IconButton>
                        <IconButton size="small" onClick={() => {/* TODO: Delete repair */ }}>
                          <Delete />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Add Repair Dialog */}
      <Dialog open={addDialogOpen} onClose={handleAddClose} maxWidth="md" fullWidth>
        <DialogTitle>Add New Repair</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="normal" error={!!addValidationErrors.vehicle_id}>
                <InputLabel>Vehicle</InputLabel>
                <Select
                  value={addFormData.vehicle_id}
                  onChange={(e) => handleAddInputChange('vehicle_id', e.target.value)}
                  label="Vehicle"
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: 300,
                      },
                    },
                  }}
                >
                  <MenuItem value="" disabled>
                    {vehiclesLoading ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CircularProgress size={16} />
                        <em>Loading vehicles...</em>
                      </Box>
                    ) : vehicles.length === 0 ? (
                      <em>No vehicles available - Click "Refresh Vehicles" to try again</em>
                    ) : (
                      <em>
                        {debouncedVehicleSearchTerm ? `Searching for "${debouncedVehicleSearchTerm}"...` : `Select a vehicle (${vehicles.length} available)`}
                      </em>
                    )}
                  </MenuItem>
                  {(() => {
                    try {
                      console.log('RepairsPage: Rendering vehicle dropdown with:', {
                        selectedVehicleId: addFormData.vehicle_id,
                        vehiclesCount: vehicles.length,
                        vehicles: vehicles.map(v => ({ id: v.id, license_plate: v.license_plate }))
                      });
                      // Safety check: ensure vehicles is an array
                      if (!Array.isArray(vehicles) || vehicles.length === 0) {
                        return (
                          <MenuItem disabled>
                            <Typography variant="body2" color="text.secondary">
                              {vehiclesLoading ? 'Loading vehicles...' : 'No vehicles available'}
                            </Typography>
                          </MenuItem>
                        );
                      }

                      const filteredVehicles = vehicles.filter(vehicle => {
                        try {
                          // Safe property access with null checks
                          const licensePlate = vehicle.license_plate?.toLowerCase() || '';
                          const brand = vehicle.brand?.toLowerCase() || '';
                          const model = vehicle.model?.toLowerCase() || '';
                          const vin = vehicle.vin?.toLowerCase() || '';
                          const searchTerm = (debouncedVehicleSearchTerm || '').toLowerCase();

                          const matches = licensePlate.includes(searchTerm) ||
                            brand.includes(searchTerm) ||
                            model.includes(searchTerm) ||
                            vin.includes(searchTerm);

                          console.log('RepairsPage: Filtering vehicle:', {
                            licensePlate,
                            brand,
                            model,
                            vin,
                            searchTerm,
                            matches
                          });

                          return matches;
                        } catch (filterError) {
                          console.error('Error filtering vehicle:', vehicle, filterError);
                          return false; // Skip this vehicle if there's an error
                        }
                      });

                      console.log('RepairsPage: Filtered vehicles result:', {
                        totalVehicles: vehicles.length,
                        filteredCount: filteredVehicles.length,
                        searchTerm: debouncedVehicleSearchTerm
                      });

                      // Filter out invalid vehicles before rendering
                      const validVehicles = filteredVehicles.filter(vehicle => {
                        if (!vehicle) return false;
                        if (!vehicle.license_plate && !vehicle.brand && !vehicle.model) {
                          console.warn('Skipping vehicle with no identifying information:', vehicle);
                          return false;
                        }
                        return true;
                      });

                      console.log('RepairsPage: Valid vehicles for rendering:', validVehicles.length);

                      if (validVehicles.length === 0) {
                        return (
                          <MenuItem disabled>
                            <Typography variant="body2" color="text.secondary">
                              {debouncedVehicleSearchTerm ? `No vehicles found matching "${debouncedVehicleSearchTerm}"` : 'No vehicles available'}
                            </Typography>
                            {debouncedVehicleSearchTerm && (
                              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                                Try a different search term or clear the search
                              </Typography>
                            )}
                          </MenuItem>
                        );
                      }

                      return validVehicles.map((vehicle) => {
                        try {
                          // Safety check for vehicle.id - should now be handled by service
                          if (!vehicle.id) {
                            console.error('Vehicle still missing ID after service mapping:', vehicle);
                            return null;
                          }

                          return (
                            <MenuItem key={vehicle.id} value={vehicle.id}>
                              <Box>
                                <Typography variant="body2" fontWeight="medium">
                                  {vehicle.license_plate || 'No License Plate'} - {vehicle.brand || 'Unknown Brand'} {vehicle.model || 'Unknown Model'}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {vehicle.year || 'N/A'} • {(vehicle.km || 0).toLocaleString()} km • Stage: {vehicle.current_stage || 'N/A'}
                                </Typography>
                                {vehicle.vin && (
                                  <Typography variant="caption" color="text.secondary" display="block">
                                    VIN: {vehicle.vin}
                                  </Typography>
                                )}
                              </Box>
                            </MenuItem>
                          );
                        } catch (renderError) {
                          console.error('Error rendering vehicle:', vehicle, renderError);
                          return (
                            <MenuItem key={vehicle.id || 'unknown'} value={vehicle.id || ''} disabled>
                              <Typography variant="body2" color="error">
                                Error displaying vehicle
                              </Typography>
                            </MenuItem>
                          );
                        }
                      }).filter(Boolean); // Remove any null items
                    } catch (error) {
                      console.error('Error in vehicle filtering/render:', error);
                      return (
                        <MenuItem disabled>
                          <Typography variant="body2" color="error">
                            Error loading vehicles
                          </Typography>
                        </MenuItem>
                      );
                    }
                  })()}
                </Select>
                {addValidationErrors.vehicle_id && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {addValidationErrors.vehicle_id}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Search Vehicles"
                placeholder="Search by license plate, brand, model, or VIN"
                value={vehicleSearchTerm || ''}
                onChange={(e) => setVehicleSearchTerm(e.target.value || '')}
                margin="normal"
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                  endAdornment: vehicleSearchTerm && (
                    <IconButton
                      size="small"
                      onClick={() => setVehicleSearchTerm('')}
                      sx={{ mr: -0.5 }}
                    >
                      <Clear />
                    </IconButton>
                  ),
                }}
                helperText={`Type to filter vehicles. Found ${vehicles.filter(vehicle => {
                  const searchTerm = (debouncedVehicleSearchTerm || '').toLowerCase();
                  const licensePlate = vehicle.license_plate?.toLowerCase() || '';
                  const brand = vehicle.brand?.toLowerCase() || '';
                  const model = vehicle.model?.toLowerCase() || '';
                  const vin = vehicle.vin?.toLowerCase() || '';
                  return licensePlate.includes(searchTerm) || brand.includes(searchTerm) || model.includes(searchTerm) || vin.includes(searchTerm);
                }).length} of ${vehicles.length} vehicles in selected stages`}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Vehicle Stages
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 1 }}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setSelectedStages(Object.values(ACTUAL_VEHICLE_STAGES))}
                  sx={{ mr: 1 }}
                >
                  Select All
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setSelectedStages([])}
                  sx={{ mr: 1 }}
                >
                  Clear All
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setSelectedStages(['received', 'in_repair'])}
                >
                  Default
                </Button>
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                Total available vehicles: {Object.values(stageCounts).reduce((sum, count) => sum + count, 0)}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                {Object.entries(ACTUAL_VEHICLE_STAGES).map(([key, stage]) => {
                  const stageCount = stageCounts[stage] || 0;
                  return (
                    <FormControlLabel
                      key={stage}
                      control={
                        <Checkbox
                          checked={selectedStages.includes(stage)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedStages([...selectedStages, stage]);
                            } else {
                              setSelectedStages(selectedStages.filter(s => s !== stage));
                            }
                          }}
                          size="small"
                        />
                      }
                      label={`${key.charAt(0) + key.slice(1).toLowerCase()} (${stageCount})`}
                      sx={{ minWidth: 120 }}
                    />
                  );
                })}
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                <Alert severity="info" sx={{ flex: 1 }}>
                  Showing vehicles in <strong>{selectedStages.join(', ')}</strong> stages ({vehicles.length} available)
                </Alert>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    console.log('RepairsPage: Manual vehicle refresh clicked');
                    setVehiclesLoading(true);

                    // Try multiple approaches to get vehicles
                    const refreshVehicles = async () => {
                      try {
                        // First try the repair service
                        console.log('RepairsPage: Trying repair service...');
                        const repairVehicles = await repairService.getLicensePlatesByStage(selectedStages);
                        if (Array.isArray(repairVehicles) && repairVehicles.length > 0) {
                          console.log('RepairsPage: Got vehicles from repair service:', repairVehicles);
                          setVehicles(repairVehicles);
                          return;
                        }
                      } catch (error) {
                        console.log('RepairsPage: Repair service failed:', error);
                      }

                      try {
                        // Then try Redux vehicles
                        console.log('RepairsPage: Trying Redux vehicles...');
                        if (reduxVehicles.length > 0) {
                          console.log('RepairsPage: Using Redux vehicles:', reduxVehicles);
                          setVehicles(reduxVehicles);
                          return;
                        }
                      } catch (error) {
                        console.log('RepairsPage: Redux vehicles failed:', error);
                      }

                      // Finally, dispatch a fresh fetch
                      console.log('RepairsPage: Dispatching fresh fetchVehicles...');
                      dispatch(fetchVehicles({}));
                    };

                    refreshVehicles().finally(() => setVehiclesLoading(false));
                  }}
                  sx={{ ml: 2 }}
                >
                  Refresh Vehicles
                </Button>
              </Box>
            </Grid>

            {/* Debug section - remove in production */}
            {process.env.NODE_ENV === 'development' && (
              <Grid item xs={12}>
                <Alert severity="warning" sx={{ mt: 1 }}>
                  <Typography variant="body2">
                    <strong>Debug Info:</strong> Local vehicles: {vehicles.length}, Redux vehicles: {reduxVehicles.length}, Loading: {vehiclesLoading.toString()}
                  </Typography>
                  <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                    If vehicles are empty, check the browser console for detailed logs and try the Refresh Vehicles button.
                  </Typography>
                  <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                    <strong>Note:</strong> The repair service endpoint is working and should return vehicles. If empty, check console logs.
                  </Typography>
                </Alert>
              </Grid>
            )}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Workshop Name"
                value={addFormData.workshop_name}
                onChange={(e) => handleAddInputChange('workshop_name', e.target.value)}
                margin="normal"
                error={!!addValidationErrors.workshop_name}
                helperText={addValidationErrors.workshop_name}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Estimated Cost"
                type="number"
                value={addFormData.estimated_cost}
                onChange={(e) => handleAddInputChange('estimated_cost', parseFloat(e.target.value) || 0)}
                margin="normal"
                error={!!addValidationErrors.estimated_cost}
                helperText={addValidationErrors.estimated_cost}
                InputProps={{
                  startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>$</Typography>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Buffer Amount"
                type="number"
                value={addFormData.buffer_amount}
                onChange={(e) => handleAddInputChange('buffer_amount', parseFloat(e.target.value) || 0)}
                margin="normal"
                error={!!addValidationErrors.buffer_amount}
                helperText={addValidationErrors.buffer_amount}
                InputProps={{
                  startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>$</Typography>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Estimated Duration (days)"
                type="number"
                value={addFormData.estimated_duration}
                onChange={(e) => handleAddInputChange('estimated_duration', parseInt(e.target.value) || 0)}
                margin="normal"
                error={!!addValidationErrors.estimated_duration}
                helperText={addValidationErrors.estimated_duration}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Estimation Notes"
                value={addFormData.estimation_notes}
                onChange={(e) => handleAddInputChange('estimation_notes', e.target.value)}
                margin="normal"
                multiline
                rows={3}
                error={!!addValidationErrors.estimation_notes}
                helperText={addValidationErrors.estimation_notes}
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
                error={!!addValidationErrors.notes}
                helperText={addValidationErrors.notes}
              />
            </Grid>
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
            {addLoading ? 'Creating...' : 'Create Repair'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RepairsPage; 