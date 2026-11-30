import { Box } from '@mui/material';
import type { ReactNode } from 'react';

export type EditBlogProps = {
  Editor: ReactNode;
  header: ReactNode;
  footer: ReactNode;
};

const EditBlog = (props: EditBlogProps) => {
  const { Editor, header, footer } = props;
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      }}
    >
      <Box sx={{ px: '24px', pt: '8px' }}>{header}</Box>
      <Box sx={{ flex: 1, minHeight: 0 }}>{Editor}</Box>
      <Box sx={{ px: '24px', pb: '8px' }}>{footer}</Box>
    </Box>
  );
};

export default EditBlog;
