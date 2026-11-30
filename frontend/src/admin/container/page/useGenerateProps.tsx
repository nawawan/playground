import { useState, useEffect, useRef } from 'react';
import * as Sentry from '@sentry/react';
import { type AdminHomeProps } from "../../presentation/page/AdminHome";
import { useNavigate } from "react-router-dom";
import type { BlogResponse } from '../../../shared/types/blog';
import EntryList from '../../../presentation/widgets/EntryList/EntryList';
import SiteHeader from '../../../presentation/widgets/SiteHeader/SiteHeader';
import SiteFooterContainer from '../../../presentation/widgets/SiteFooter/Container';
import { BLOG_TAG_TABS, capitalizeTag, toBlogSections } from '../../../helper/BlogSections';

const toEditLink = (blog: BlogResponse): string =>
    `/admin/blogs/${blog.id}/edit?title=${encodeURIComponent(blog.title)}`;

// 管理画面では公開状態も分かるように、未公開の記事には「下書き」を付ける
const toAdminTagLabel = (blog: BlogResponse): string | undefined => {
    const labels = [
        blog.tag ? capitalizeTag(blog.tag) : undefined,
        blog.status !== 'PUBLISHED' ? '下書き' : undefined,
    ].filter((label): label is string => !!label);
    return labels.length > 0 ? labels.join(' · ') : undefined;
};

const toSections = (data: BlogResponse[]) =>
    toBlogSections(
        data.map((blog) => ({ ...blog, title: blog.title || '(無題)' })),
        toEditLink,
        toAdminTagLabel,
    );

export const useGenerateProps = (): AdminHomeProps & { isLoading: boolean } => {
    const [blogs, setBlogs] = useState<BlogResponse[]>([]);
    const [selectedTag, setSelectedTag] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isFetching, setIsFetching] = useState(false);
    const blogsCacheRef = useRef(new Map<string, BlogResponse[]>());
    const requestIdRef = useRef(0);
    const navigate = useNavigate();

    useEffect(() => {
        const requestId = ++requestIdRef.current;
        const cacheKey = selectedTag;
        const cachedBlogs = blogsCacheRef.current.get(cacheKey);
        if (cachedBlogs) {
            setBlogs(cachedBlogs);
            setIsLoading(false);
            setIsFetching(false);
            return;
        }

        setIsFetching(true);

        const fetchData = async () => {
            try {
                const url = selectedTag ? `/api/admin/blogs?tag=${encodeURIComponent(selectedTag)}` : "/api/admin/blogs";
                const res = await fetch(url);
                if (!res.ok) throw new Error("Failed to fetch blogs");
                const fetchedBlogs = (await res.json()) as BlogResponse[];

                if (requestId !== requestIdRef.current) return;

                blogsCacheRef.current.set(cacheKey, fetchedBlogs);
                setBlogs(fetchedBlogs);
            } catch (e) {
                Sentry.captureException(new Error("Failed to fetch blogs: " + (e instanceof Error ? e.message : String(e))));
                // Keep the previous list on screen when a tag fetch fails.
            } finally {
                if (requestId === requestIdRef.current) {
                    setIsLoading(false);
                    setIsFetching(false);
                }
            }
        };
        fetchData();
    }, [selectedTag]);

    const onWriteClick = async () => {
        const res = await fetch("/api/admin/blogs/drafts", {
            method: 'POST',
        });
        const id: string = await res.json();
        navigate(`/admin/blogs/${id}/edit`);
    };

    const { sections, years } = toSections(blogs);

    return {
        tabs: BLOG_TAG_TABS,
        selectedTag,
        onTagFilterChange: setSelectedTag,
        years: years.map((year) => ({ year, href: `#y${year}` })),
        isFetching,
        isLoading,
        onWriteClick,
        header: <SiteHeader homeTo="/admin" homeLabel="admin" />,
        entryList: <EntryList sections={sections} />,
        footer: <SiteFooterContainer />,
    }
};

export default useGenerateProps;
