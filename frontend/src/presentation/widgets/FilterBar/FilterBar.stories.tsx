import type { Meta, StoryObj } from "@storybook/react-vite";

import FilterBar from "./FilterBar";

const meta = {
  title: "FilterBar",
  component: FilterBar,
  args: {
    tabs: [
      { value: "", label: "すべて" },
      { value: "TRAVEL", label: "Travel" },
      { value: "TECH", label: "Tech" },
    ],
    selectedTag: "",
    years: [
      { year: "2026", href: "#y2026" },
      { year: "2025", href: "#y2025" },
    ],
  },
} satisfies Meta<typeof FilterBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Fetching: Story = {
  args: { selectedTag: "TECH", isFetching: true },
};
