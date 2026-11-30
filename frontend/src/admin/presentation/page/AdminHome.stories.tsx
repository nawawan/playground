import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";

import AdminHome from "./AdminHome";
import EntryList from "../../../presentation/widgets/EntryList/EntryList";
import SiteHeader from "../../../presentation/widgets/SiteHeader/SiteHeader";
import SiteFooter from "../../../presentation/widgets/SiteFooter/SiteFooter";

const meta = {
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
  title: "AdminHome",
  component: AdminHome,
  args: {
    tabs: [
      { value: "", label: "すべて" },
      { value: "TRAVEL", label: "Travel" },
      { value: "RETROSPECTIVE", label: "Retrospective" },
      { value: "DIARY", label: "Diary" },
      { value: "TECH", label: "Tech" },
    ],
    selectedTag: "",
    years: [{ year: "2026", href: "#y2026" }],
    header: <SiteHeader homeTo="/admin" homeLabel="admin" />,
    entryList: (
      <EntryList
        sections={[
          {
            id: "y2026",
            heading: "2026",
            entries: [
              { id: "1", to: "/admin/blogs/1/edit", dateLabel: "07.31", title: "公開済みの記事", tagLabel: "Tech" },
            ],
          },
          {
            id: "ynodate",
            heading: "日付なし",
            entries: [
              { id: "2", to: "/admin/blogs/2/edit", dateLabel: "--.--", title: "書きかけの記事", tagLabel: "Diary · 下書き" },
              { id: "3", to: "/admin/blogs/3/edit", dateLabel: "--.--", title: "(無題)", tagLabel: "下書き" },
            ],
          },
        ]}
      />
    ),
    footer: <SiteFooter year={2026} />,
  },
} satisfies Meta<typeof AdminHome>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TechTabSelected: Story = {
  args: { selectedTag: "TECH" },
};

export const Fetching: Story = {
  args: { selectedTag: "TRAVEL", isFetching: true },
};
