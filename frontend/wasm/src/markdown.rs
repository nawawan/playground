//! Markdown → HTML 変換。
//!
//! blog editor のプレビューを公開ページと同じ見た目にするため、backend
//! (`backend/shared/src/markdown_converter.rs`) と同じ pulldown-cmark のバージョン・オプションで変換する。
//! どちらかのオプションを変えるときはもう一方も合わせること。
//! サニタイズは行わないので、DOM に挿入する前に呼び出し側でサニタイズすること。
use pulldown_cmark::{Options, Parser, html};
use wasm_bindgen::prelude::*;

fn options() -> Options {
    Options::ENABLE_TABLES
        | Options::ENABLE_FOOTNOTES
        | Options::ENABLE_STRIKETHROUGH
        | Options::ENABLE_TASKLISTS
}

#[wasm_bindgen]
pub fn markdown_to_html(markdown: &str) -> String {
    let parser = Parser::new_ext(markdown, options());
    let mut body = String::with_capacity(markdown.len() * 3 / 2);
    html::push_html(&mut body, parser);
    body
}

#[cfg(test)]
mod tests {
    use super::*;
    use rstest::rstest;

    #[rstest]
    #[case::empty("", "")]
    #[case::heading("# Title", "<h1>Title</h1>\n")]
    #[case::paragraph("hello", "<p>hello</p>\n")]
    #[case::strikethrough("~~gone~~", "<p><del>gone</del></p>\n")]
    #[case::code_block(
        "```rust\nfn main() {}\n```",
        "<pre><code class=\"language-rust\">fn main() {}\n</code></pre>\n"
    )]
    #[case::mermaid_block(
        "```mermaid\ngraph TD\n```",
        "<pre><code class=\"language-mermaid\">graph TD\n</code></pre>\n"
    )]
    #[case::escapes_text("a < b & c", "<p>a &lt; b &amp; c</p>\n")]
    fn converts_markdown(#[case] input: &str, #[case] expected: &str) {
        assert_eq!(markdown_to_html(input), expected);
    }

    #[test]
    fn converts_table() {
        let html = markdown_to_html("| a | b |\n|---|---|\n| 1 | 2 |");
        assert!(html.contains("<table>"));
        assert!(html.contains("<th>a</th>"));
        assert!(html.contains("<td>2</td>"));
    }

    #[test]
    fn converts_tasklist() {
        let html = markdown_to_html("- [x] done\n- [ ] todo");
        assert!(html.contains("<input disabled=\"\" type=\"checkbox\" checked=\"\"/>"));
        assert!(html.contains("<input disabled=\"\" type=\"checkbox\"/>"));
    }

    #[test]
    fn converts_footnote() {
        let html = markdown_to_html("text[^1]\n\n[^1]: note");
        assert!(html.contains("class=\"footnote-reference\""));
        assert!(html.contains("class=\"footnote-definition\""));
    }
}
