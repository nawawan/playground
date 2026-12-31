import { BLOG_TAGS, type BlogResponse } from "../shared/types/blog";

export const NO_DATE_SECTION_ID = "ynodate";

export type BlogEntry = {
    id: string;
    to: string;
    dateLabel: string;
    title: string;
    tagLabel?: string;
};

export type BlogSection = {
    id: string;
    heading: string;
    entries: BlogEntry[];
};

export const capitalizeTag = (tag: string): string =>
    tag.charAt(0).toUpperCase() + tag.slice(1).toLowerCase();

export const BLOG_TAG_TABS: { value: string; label: string }[] = [
    { value: "", label: "すべて" },
    ...BLOG_TAGS.map((tag) => ({ value: tag, label: capitalizeTag(tag) })),
];

const defaultTagLabel = (blog: BlogResponse): string | undefined =>
    blog.tag ? capitalizeTag(blog.tag) : undefined;

// published_at の年ごとに記事をまとめる。published_at の無い記事は「日付なし」に入れる。
export const toBlogSections = (
    data: BlogResponse[],
    linkTo: (blog: BlogResponse) => string,
    tagLabel: (blog: BlogResponse) => string | undefined = defaultTagLabel,
): { sections: BlogSection[]; years: string[] } => {
    const dated = data
        .filter((blog) => blog.published_at)
        .sort((a, b) => new Date(b.published_at!).getTime() - new Date(a.published_at!).getTime());
    const undated = data.filter((blog) => !blog.published_at);

    const sections: BlogSection[] = [];
    for (const blog of dated) {
        const date = new Date(blog.published_at!);
        const year = String(date.getFullYear());
        const dateLabel = `${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
        let section = sections.find((s) => s.heading === year);
        if (!section) {
            section = { id: `y${year}`, heading: year, entries: [] };
            sections.push(section);
        }
        section.entries.push({ id: blog.id, to: linkTo(blog), dateLabel, title: blog.title, tagLabel: tagLabel(blog) });
    }
    if (undated.length > 0) {
        sections.push({
            id: NO_DATE_SECTION_ID,
            heading: "日付なし",
            entries: undated.map((blog) => ({
                id: blog.id,
                to: linkTo(blog),
                dateLabel: "--.--",
                title: blog.title,
                tagLabel: tagLabel(blog),
            })),
        });
    }
    return { sections, years: sections.filter((s) => s.id !== NO_DATE_SECTION_ID).map((s) => s.heading) };
};
