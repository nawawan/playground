import { useEffect, useId, type RefObject } from "react";

const MERMAID_SELECTOR = "pre > code.language-mermaid";

let mermaidPromise: Promise<typeof import("mermaid").default> | null = null;

// mermaid は重いので、図を含む記事を開いたときだけ読み込む。
const loadMermaid = () => {
  mermaidPromise ??= import("mermaid").then(({ default: mermaid }) => {
    mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "default" });
    return mermaid;
  });
  return mermaidPromise;
};

/**
 * container 内の ```mermaid コードブロック (<pre><code class="language-mermaid">) を SVG に置き換える。
 * 構文エラーの図はコードブロックのまま残す。
 */
export const useMermaid = (containerRef: RefObject<HTMLElement | null>, html: string) => {
  // useId は ":" を含み、mermaid が内部で使う CSS セレクタとして不正になるので取り除く。
  const idPrefix = `mermaid-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const codes = Array.from(container.querySelectorAll<HTMLElement>(MERMAID_SELECTOR));
    if (codes.length === 0) return;

    let cancelled = false;
    void (async () => {
      const mermaid = await loadMermaid();
      for (const [i, code] of codes.entries()) {
        if (cancelled) return;
        const pre = code.parentElement;
        if (!pre) continue;
        const source = code.textContent ?? "";
        try {
          // 不正な図を render すると、mermaid がエラー表示用の SVG を body に残してしまうので先に検証する。
          if (!(await mermaid.parse(source, { suppressErrors: true }))) continue;
          const { svg } = await mermaid.render(`${idPrefix}-${i}`, source);
          if (cancelled) return;
          const figure = document.createElement("div");
          figure.className = "mermaid";
          figure.innerHTML = svg;
          pre.replaceWith(figure);
        } catch (e) {
          console.warn("mermaid の描画に失敗しました", e);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [containerRef, html, idPrefix]);
};
