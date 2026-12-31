import { Box, ButtonBase, LinearProgress } from "@mui/material";

export type FilterBarProps = {
  tabs: { value: string; label: string }[];
  selectedTag: string;
  onTagFilterChange?: (tag: string) => void;
  years: { year: string; href: string }[];
  isFetching?: boolean;
};

export const FilterBar = (props: FilterBarProps) => {
  const { tabs, selectedTag, onTagFilterChange, years, isFetching } = props;
  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          columnGap: 3,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Box component="nav" aria-label="カテゴリ" sx={{ display: "flex", flexWrap: "wrap", gap: "24px" }}>
          {tabs.map((tab) => {
            const selected = tab.value === selectedTag;
            return (
              <ButtonBase
                key={tab.value}
                onClick={() => onTagFilterChange?.(tab.value)}
                aria-current={selected ? "page" : undefined}
                sx={{
                  py: "10px",
                  fontSize: 14,
                  fontWeight: 500,
                  color: selected ? "text.primary" : "text.secondary",
                  borderBottom: "2px solid",
                  borderColor: selected ? "text.primary" : "transparent",
                  mb: "-1px",
                }}
              >
                {tab.label}
              </ButtonBase>
            );
          })}
        </Box>
        <Box component="nav" aria-label="年" sx={{ display: "flex", flexWrap: "wrap", gap: "16px", py: "10px" }}>
          {years.map((y) => (
            <Box
              key={y.year}
              component="a"
              href={y.href}
              sx={{ fontSize: 13, color: "primary.main", textDecoration: "none" }}
            >
              {y.year}
            </Box>
          ))}
        </Box>
      </Box>
      {isFetching && <LinearProgress />}
    </Box>
  );
};

export default FilterBar;
