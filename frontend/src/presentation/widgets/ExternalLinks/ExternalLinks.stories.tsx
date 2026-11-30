import type { Meta, StoryObj } from "@storybook/react-vite";

import ExternalLinks from "./ExternalLinks";

const meta = {
  title: "ExternalLinks",
  component: ExternalLinks,
} satisfies Meta<typeof ExternalLinks>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { githubUrl: "https://github.com/nawawan", xUrl: "https://x.com/nawawan_kpr" },
};
