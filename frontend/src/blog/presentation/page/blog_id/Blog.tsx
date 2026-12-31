import {
  Box,
  Container,
  Divider,
  Paper,
  Stack,
  Grid,
  Typography,
} from "@mui/material";
import type { ReactNode } from "react";

export type BlogProps = {
  title: string;
  content: ReactNode;
  sidebar: ReactNode;
  header: ReactNode;
  footer: ReactNode;
};

export const Blog = (props: BlogProps) => {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        background: "linear-gradient(180deg, #f4f4f4 0%, #ededed 100%)",
        px: 2,
        py: 3,
        boxSizing: "border-box",
      }}
    >
      <Container>
        <Stack spacing={3}>
        {props.header}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 6 },
            border: "1px solid",
            borderColor: "grey.100",
          }}
        >
          <Stack spacing={3}>
            <Box textAlign="center">
              <Typography variant="h4" fontWeight={600}>
                {props.title}
              </Typography>
              <Divider sx={{ mt: 2 }} />
            </Box>

            <Grid 
              container
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 200px" },
                gap: { xs: 3, md: 4 },
              }}
            >
              {props.content}
              {props.sidebar}
            </Grid>
          </Stack>
        </Paper>
        {props.footer}
        </Stack>
      </Container>
    </Box>
  );
}

export default Blog;
