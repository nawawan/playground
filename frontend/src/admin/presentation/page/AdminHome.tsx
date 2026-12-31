import { Box, ButtonBase, Typography } from "@mui/material";
import type { ReactNode } from "react";
import FilterBar, { type FilterBarProps } from "../../../presentation/widgets/FilterBar/FilterBar";
import { BUTTON_BORDER_COLOR } from "../../../presentation/theme/theme";

export type AdminHomeProps = FilterBarProps & {
  header: ReactNode;
  entryList: ReactNode;
  footer: ReactNode;
  onWriteClick?: () => void;
};

const pillSx = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: 44,
  px: "18px",
  border: `1px solid ${BUTTON_BORDER_COLOR}`,
  borderRadius: "999px",
  fontSize: 14,
  fontWeight: 500,
  color: "text.primary",
  "&:hover": { borderColor: "primary.main", color: "primary.main" },
} as const;

const AdminHome = (props: AdminHomeProps) => {
  const { header, entryList, footer, onWriteClick, ...filterBarProps } = props;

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

      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography component="h1" sx={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
            Blog
          </Typography>
          <Typography sx={{ mt: "8px", fontSize: 15, color: "text.secondary" }}>
            記事の管理
          </Typography>
        </Box>
        <ButtonBase onClick={onWriteClick} sx={pillSx}>
          ブログを書く
        </ButtonBase>
      </Box>

      <FilterBar {...filterBarProps} />

      {entryList}
      {footer}
    </Box>
  );
};

export default AdminHome;
