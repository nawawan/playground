import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";
import FilterBar, { type FilterBarProps } from "../../../../presentation/widgets/FilterBar/FilterBar";

export type BlogTopProps = FilterBarProps & {
  header: ReactNode;
  entryList: ReactNode;
  footer: ReactNode;
};

export const BlogTop = (props: BlogTopProps) => {
  const { header, entryList, footer, ...filterBarProps } = props;
  return (
    <Box
      sx={{
        maxWidth: 800,
        mx: "auto",
        px: "24px",
        py: "48px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: "48px",
      }}
    >
      {header}

      <Box>
        <Typography component="h1" sx={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
          Blog
        </Typography>
        <Typography sx={{ mt: "8px", fontSize: 15, color: "text.secondary" }}>
          日々の出来事をつらつらと
        </Typography>
      </Box>

      <FilterBar {...filterBarProps} />

      {entryList}
      {footer}
    </Box>
  );
};

export default BlogTop;
