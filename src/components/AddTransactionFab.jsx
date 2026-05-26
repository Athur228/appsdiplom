import { useState } from 'react';
import { Fab } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TransactionDialog from './TransactionDialog';

export default function AddTransactionFab() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Fab
        color="primary"
        onClick={() => setOpen(true)}
        sx={{
          position: 'fixed',
          bottom: 76,
          right: 'calc(50% - 240px + 16px)',
          zIndex: 1300,
        }}
      >
        <AddIcon />
      </Fab>
      <TransactionDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
