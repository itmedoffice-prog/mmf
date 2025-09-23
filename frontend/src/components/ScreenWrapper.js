import React, { useContext } from 'react';
import { Box, Typography } from '@mui/material';
import DisplayedScreen from './DisplayedScreen';
import { AlertContext } from '../context/AlertContext';

function ScreenWrapper() {
  const { activeAlert } = useContext(AlertContext);

  return (
    <Box sx={{ p: 3 }}>
      {activeAlert ? (
        <Box
          sx={{
            backgroundColor: 'yellow',
            p: 3,
            border: '2px solid orange',
            borderRadius: 2,
            textAlign: 'center',
          }}
        >
          <Typography variant="h4" fontWeight="bold">
            {activeAlert.message} {/* artık null değil */}
          </Typography>
        </Box>
      ) : (
        <DisplayedScreen />
      )}
    </Box>
  );
}

export default ScreenWrapper;
