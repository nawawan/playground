import sanitizeHtml from 'sanitize-html';
import { markdown_to_html } from '../../../../wasm/pkg/wasm.js';
import { highlightCodeBlocks } from '../../hooks/useHighlight';

// エディタは入力のたびに HTML を作り直すので、DOM に入れる前 (sanitize の前) にハイライトしておく。
const highlight = (html: string): string => {
    // template の中身は document に属さないので、スクリプト実行や画像の読み込みは起きない。
    const template = document.createElement('template');
    template.innerHTML = html;
    highlightCodeBlocks(template.content);
    return template.innerHTML;
};

const sanitize = (html: string): string =>
    sanitizeHtml(html, {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat(['pre', 'code', 'span', 'img', 'del', 'input']),
        disallowedTagsMode: 'recursiveEscape',
        allowedAttributes: {
            ...sanitizeHtml.defaults.allowedAttributes,
            code: ['class'],
            span: ['class'],
            img: ['src', 'alt', 'title', 'width', 'height', 'style'],
            // タスクリスト (- [x]) のチェックボックス。pulldown-cmark は disabled 付きで出力する。
            input: [{ name: 'type', values: ['checkbox'] }, 'checked', 'disabled'],
            // 脚注 ([^1]) の参照と定義をつなぐ id / class。
            sup: ['class'],
            // speech 吹き出し (```speech <character>) はインラインの style でレイアウトしている。
            div: ['class', 'id', 'style'],
            // 表の列揃え (|:---|)。pulldown-cmark は style="text-align: ..." で出力する。
            th: ['style'],
            td: ['style'],
        },
        // style は、表の列揃えと speech 吹き出しが使うプロパティだけ通す。
        allowedStyles: {
            div: {
                display: [/^flex$/],
                'align-items': [/^flex-start$/],
                gap: [/^\d+px$/],
                border: [/^\d+px solid #[0-9a-f]{3,6}$/i],
                'border-radius': [/^\d+px$/],
                padding: [/^\d+px$/],
            },
            img: {
                width: [/^\d+px$/],
                height: [/^\d+px$/],
                'border-radius': [/^\d+%$/],
            },
            th: { 'text-align': [/^(left|center|right)$/] },
            td: { 'text-align': [/^(left|center|right)$/] },
        },
    });

/**
 * Markdown をプレビュー用の HTML に変換する。
 * 公開ページと表示を揃えるため、変換は backend と同じ pulldown-cmark (wasm) で行う。
 */
export const renderMarkdown = (text: string): string => sanitize(highlight(markdown_to_html(text)));
