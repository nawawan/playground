import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';

import BlogTop from './BlogTop';
import EntryList from "../../../../presentation/widgets/EntryList/EntryList";
import * as EntryListStories from "../../../../presentation/widgets/EntryList/EntryList.stories";
import SiteFooter from "../../../../presentation/widgets/SiteFooter/SiteFooter";
import SiteHeader from "../../../../presentation/widgets/SiteHeader/SiteHeader";
import ExternalLinks from "../../../../presentation/widgets/ExternalLinks/ExternalLinks";

const meta = {
    decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
    title: "BlogTop",
    component: BlogTop,
    args: {
        tabs: [
            { value: "", label: "すべて" },
            { value: "TRAVEL", label: "Travel" },
            { value: "RETROSPECTIVE", label: "Retrospective" },
            { value: "DIARY", label: "Diary" },
            { value: "TECH", label: "Tech" },
        ],
        selectedTag: "",
        years: [
            { year: "2026", href: "#y2026" },
            { year: "2025", href: "#y2025" },
        ],
        header: (
            <SiteHeader
                homeTo="/"
                homeLabel="home"
                actions={<ExternalLinks githubUrl="https://github.com/nawawan" xUrl="https://x.com/nawawan_kpr" />}
            />
        ),
        entryList: <EntryList {...EntryListStories.Default.args} />,
        footer: <SiteFooter year={2026} />,
    },
} satisfies Meta<typeof BlogTop>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TechSelected: Story = {
    args: { selectedTag: "TECH" },
};

export const FetchingNextTag: Story = {
    args: { selectedTag: "TRAVEL", isFetching: true },
};
