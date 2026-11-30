import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import BlogEdit from "./BlogEdit";

import { Default as MarkdownEditorDefault }from "../../../../presentation/widgets/MarkdownEditor/MarkdownEditor.stories";
import MarkdownEditor from "../../../../presentation/widgets/MarkdownEditor/MarkdownEditor";
import SiteHeader from "../../../../presentation/widgets/SiteHeader/SiteHeader";
import SiteFooter from "../../../../presentation/widgets/SiteFooter/SiteFooter";

const meta = {
  title: 'BlogEdit',
  component: BlogEdit,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof BlogEdit>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    Editor: <MarkdownEditor {...MarkdownEditorDefault.args} />,
    header: <SiteHeader homeTo="/admin" homeLabel="admin" />,
    footer: <SiteFooter year={2026} />,
  },
};
