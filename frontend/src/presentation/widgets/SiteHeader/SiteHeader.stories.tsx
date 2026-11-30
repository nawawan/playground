import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";

import SiteHeader from "./SiteHeader";
import ExternalLinks from "../ExternalLinks/ExternalLinks";

const meta = {
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
  title: "SiteHeader",
  component: SiteHeader,
} satisfies Meta<typeof SiteHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Public: Story = {
  args: {
    homeTo: "/",
    homeLabel: "home",
    actions: <ExternalLinks githubUrl="https://github.com/nawawan" xUrl="https://x.com/nawawan_kpr" />,
  },
};

export const Admin: Story = {
  args: { homeTo: "/admin", homeLabel: "admin" },
};
