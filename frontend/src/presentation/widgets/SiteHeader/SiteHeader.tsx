import { Box } from "@mui/material";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export type SiteHeaderProps = {
  // 一般閲覧ページは "/"、管理者ページは "/admin"
  homeTo: string;
  homeLabel: string;
  // 右側に並べるリンクやボタン
  actions?: ReactNode;
};

export const SiteHeader = (props: SiteHeaderProps) => {
  const { homeTo, homeLabel, actions } = props;
  return (
    <Box
      component="nav"
      aria-label="サイト"
      sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}
    >
      <Box
        component={Link}
        to={homeTo}
        sx={{
          display: "inline-flex",
          alignItems: "center",
          minHeight: 44,
          fontSize: 14,
          fontWeight: 600,
          color: "text.primary",
          textDecoration: "none",
        }}
      >
        {`← ${homeLabel}`}
      </Box>
      {actions && <Box sx={{ display: "flex", alignItems: "center", gap: "20px" }}>{actions}</Box>}
    </Box>
  );
};

export default SiteHeader;
