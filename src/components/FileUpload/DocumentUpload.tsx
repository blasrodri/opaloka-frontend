import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  LinearProgress,
  Chip,
} from '@mui/material';
import {
  CloudUpload,
  Description,
  Delete,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { DOCUMENT_TYPES } from '@/constants';
import { DocumentType } from '@/types';

interface DocumentUploadProps {
  onUpload: (file: File, type: DocumentType, notes?: string) => Promise<void>;
  onDelete?: (documentId: string) => Promise<void>;
  existingDocuments?: Array<{
    id: string;
    type: DocumentType;
    file_name: string;
    file_url: string;
    notes?: string;
  }>;
  vehicleId?: string;
  loading?: boolean;
}

const DocumentUpload: React.FC<DocumentUploadProps> = ({
  onUpload,
  onDelete,
  existingDocuments = [],
  vehicleId,
  loading = false,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<DocumentType>('other');
  const [notes, setNotes] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setSelectedFile(acceptedFiles[0]);
        setError(null);
      }
    },
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const handleUpload = async () => {
    if (!selectedFile) return;

    setError(null);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      await onUpload(selectedFile, documentType, notes);
      setUploadProgress(100);

      // Reset form
      setSelectedFile(null);
      setDocumentType('other');
      setNotes('');

      setTimeout(() => {
        setUploadProgress(0);
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Upload failed');
      setUploadProgress(0);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (onDelete) {
      try {
        await onDelete(documentId);
      } catch (err: any) {
        setError(err.message || 'Delete failed');
      }
    }
  };

  const getDocumentTypeLabel = (type: DocumentType): string => {
    const labels: Record<DocumentType, string> = {
      '08': 'Form 08',
      'free_debt': 'Free Debt Certificate',
      'domain': 'Domain Certificate',
      'transfer': 'Transfer Document',
      'insurance': 'Insurance Document',
      'other': 'Other Document',
    };
    return labels[type];
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Upload Document
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* File Drop Zone */}
      <Paper
        {...getRootProps()}
        sx={{
          p: 3,
          textAlign: 'center',
          cursor: 'pointer',
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.300',
          backgroundColor: isDragActive ? 'primary.50' : 'background.paper',
          transition: 'all 0.2s',
          '&:hover': {
            borderColor: 'primary.main',
            backgroundColor: 'primary.50',
          },
        }}
      >
        <input {...getInputProps()} />
        <Description sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
        <Typography variant="h6" gutterBottom>
          {isDragActive ? 'Drop document here' : 'Drag & drop document here'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          or click to select file
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          PDF, DOC, DOCX, JPG, PNG (max 10MB)
        </Typography>
      </Paper>

      {/* Selected File */}
      {selectedFile && (
        <Box sx={{ mt: 2 }}>
          <Chip
            label={selectedFile.name}
            onDelete={() => setSelectedFile(null)}
            color="primary"
            variant="outlined"
          />
        </Box>
      )}

      {/* Document Type and Notes */}
      {selectedFile && (
        <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <FormControl fullWidth>
            <InputLabel>Document Type</InputLabel>
            <Select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value as DocumentType)}
              label="Document Type"
            >
              {Object.entries(DOCUMENT_TYPES).map(([key, value]) => (
                <MenuItem key={key} value={value}>
                  {getDocumentTypeLabel(value as DocumentType)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            multiline
            rows={2}
          />

          <Button
            variant="contained"
            onClick={handleUpload}
            disabled={loading}
            startIcon={<CloudUpload />}
          >
            Upload Document
          </Button>
        </Box>
      )}

      {/* Upload Progress */}
      {uploadProgress > 0 && (
        <Box sx={{ mt: 2 }}>
          <LinearProgress variant="determinate" value={uploadProgress} />
          <Typography variant="caption" color="text.secondary">
            Uploading... {uploadProgress}%
          </Typography>
        </Box>
      )}

      {/* Existing Documents */}
      {existingDocuments.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            Existing Documents ({existingDocuments.length})
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {existingDocuments.map((doc) => (
              <Paper
                key={doc.id}
                sx={{
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography variant="body2" fontWeight="bold">
                    {doc.file_name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {getDocumentTypeLabel(doc.type)}
                  </Typography>
                  {doc.notes && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      {doc.notes}
                    </Typography>
                  )}
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    href={doc.file_url}
                    target="_blank"
                  >
                    View
                  </Button>
                  {onDelete && (
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => handleDeleteDocument(doc.id)}
                      disabled={loading}
                    >
                      Delete
                    </Button>
                  )}
                </Box>
              </Paper>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default DocumentUpload; 