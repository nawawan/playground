import type { Meta, StoryObj } from "@storybook/react-vite";

import AdminProfile from "./AdminProfile";

const meta = {
  title: "AdminProfile",
  component: AdminProfile,
} satisfies Meta<typeof AdminProfile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    values: { thumbnail: "", summary: "自己紹介と経歴のダミーです。\n2行目。", place: "Tokyo" },
    isEditing: false,
  },
};

export const Empty: Story = {
  args: { values: { thumbnail: "", summary: "", place: "" }, isEditing: false },
};

export const Editing: Story = {
  args: { ...Default.args, isEditing: true },
};

export const Saving: Story = {
  args: { ...Editing.args, isSaving: true },
};

export const Saved: Story = {
  args: { ...Default.args, notice: { type: "success", message: "保存しました" } },
};

export const SaveFailed: Story = {
  args: { ...Editing.args, notice: { type: "error", message: "保存に失敗しました" } },
};
