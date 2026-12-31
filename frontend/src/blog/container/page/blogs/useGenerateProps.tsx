import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import * as Sentry from "@sentry/react";
import { type BlogTopProps } from "../../../presentation/page/blogs/BlogTop";
import EntryList from "../../../../presentation/widgets/EntryList/EntryList";
import ExternalLinks from "../../../../presentation/widgets/ExternalLinks/ExternalLinks";
import SiteFooterContainer from "../../../../presentation/widgets/SiteFooter/Container";
import SiteHeader from "../../../../presentation/widgets/SiteHeader/SiteHeader";
import { BLOG_TAGS, type BlogResponse } from "../../../../shared/types/blog";
import { GITHUB_URL, X_URL } from "../../../../shared/constants/links";
import { BLOG_TAG_TABS, toBlogSections, type BlogSection } from "../../../../helper/BlogSections";

const toSections = (data: BlogResponse[]) => toBlogSections(data, (blog) => `/blogs/${blog.id}`);

export const useGenerateProps = (initialBlogs?: BlogResponse[]): BlogTopProps => {
    const [searchParams, setSearchParams] = useSearchParams();
    // Unknown tags are treated as "all", matching what the server renders.
    const tagParam = searchParams.get("tag") ?? "";
    const selectedTag = (BLOG_TAGS as readonly string[]).includes(tagParam) ? tagParam : "";
    const seededBlogs = initialBlogs ?? (typeof window !== "undefined" ? window.__BLOG_LIST_INITIAL_DATA__ : undefined);
    const [seeded] = useState(() => (seededBlogs ? toSections(seededBlogs) : undefined));
    const [sections, setSections] = useState<BlogSection[]>(seeded?.sections ?? []);
    const [years, setYears] = useState<string[]>(seeded?.years ?? []);
    const [isFetching, setIsFetching] = useState(false);

    // Keep the previously rendered posts on screen while a new tag is being
    // fetched, guarding against a superseded request resolving out of order.
    const requestIdRef = useRef(0);
    const hasSeededRef = useRef(!!seeded);

    useEffect(() => {
        if (typeof window !== "undefined") {
            window.__BLOG_LIST_INITIAL_DATA__ = undefined;
        }
        // SSR already provided the list for the tag in the URL, so skip the redundant first fetch.
        if (hasSeededRef.current) {
            hasSeededRef.current = false;
            return;
        }
        hasSeededRef.current = false;

        const requestId = ++requestIdRef.current;
        setIsFetching(true);

        const fetchData = async () => {
            try {
                const url = selectedTag
                    ? `/api/blogs?tag=${encodeURIComponent(selectedTag)}`
                    : "/api/blogs";
                const res = await fetch(url);
                if (!res.ok) throw new Error("Failed to fetch blogs");
                const data = (await res.json()) as BlogResponse[];
                const result = toSections(data);

                // A newer tag switch superseded this request; ignore its result.
                if (requestId !== requestIdRef.current) return;

                setSections(result.sections);
                setYears(result.years);
            } catch (e) {
                Sentry.captureException(new Error("Failed to fetch blogs: " + (e instanceof Error ? e.message : String(e))));
                // Keep whatever was previously displayed rather than clearing it.
            } finally {
                if (requestId === requestIdRef.current) {
                    setIsFetching(false);
                }
            }
        };
        fetchData();
    }, [selectedTag]);

    const handleTagFilterChange = (tag: string) => {
        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                if (tag) {
                    next.set("tag", tag);
                } else {
                    next.delete("tag");
                }
                return next;
            },
            { replace: true }
        );
    };

    return {
        tabs: BLOG_TAG_TABS,
        selectedTag,
        onTagFilterChange: handleTagFilterChange,
        years: years.map((year) => ({ year, href: `#y${year}` })),
        isFetching,
        header: (
            <SiteHeader
                homeTo="/"
                homeLabel="home"
                actions={<ExternalLinks githubUrl={GITHUB_URL} xUrl={X_URL} />}
            />
        ),
        entryList: <EntryList sections={sections} />,
        footer: <SiteFooterContainer />,
    };
};
