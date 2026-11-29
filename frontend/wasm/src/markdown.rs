//! Markdown → HTML 変換。
//!
//! blog editor のプレビューを公開ページと同じ見た目にするため、backend
//! (`backend/shared/src/markdown_converter.rs`) と同じ pulldown-cmark のバージョン・オプション・拡張 (speech 吹き出し) で変換する。
//! どちらかの変換を変えるときはもう一方も合わせること。
//! サニタイズは行わないので、DOM に挿入する前に呼び出し側でサニタイズすること。
use pulldown_cmark::{CodeBlockKind, CowStr::Borrowed, Event, Options, Parser, Tag, TagEnd, html};
use wasm_bindgen::prelude::*;

fn options() -> Options {
    Options::ENABLE_TABLES
        | Options::ENABLE_FOOTNOTES
        | Options::ENABLE_STRIKETHROUGH
        | Options::ENABLE_MATH
        | Options::ENABLE_TASKLISTS
}

/// ```speech <character> のコードブロックを、キャラクター画像付きの吹き出しに置き換える。
/// backend の markdown_converter と同じ変換。
fn speech_bubbles<'a>(parser: Parser<'a>) -> impl Iterator<Item = Event<'a>> {
    let mut is_speech = false;
    parser.map(move |event| match event {
        Event::Start(Tag::CodeBlock(CodeBlockKind::Fenced(Borrowed(ref info)))) => {
            let mut parts = info.split_whitespace();
            match (parts.next(), parts.next()) {
                (Some("speech"), Some(character)) => {
                    is_speech = true;
                    Event::Html(format!(
                        "<div class=\"speech\" style=\"display:flex;align-items:flex-start;gap:16px;\"><div class=\"character\"><img src=\"https://image.nawawan.com/characters/{}.png\" alt=\"{character}\" style=\"width:64px;height:64px;border-radius:50%;\"></div><div class=\"speech-text\" style=\"border:1px solid #ccc;border-radius:12px;padding:16px;\">",
                        character
                    )
                    .into())
                }
                _ => event,
            }
        }
        Event::End(TagEnd::CodeBlock) => {
            if is_speech {
                is_speech = false;
                Event::Html("</div></div>".into())
            } else {
                event
            }
        }
        _ => event,
    })
}

#[wasm_bindgen]
pub fn markdown_to_html(markdown: &str) -> String {
    let parser = Parser::new_ext(markdown, options());
    let mut body = String::with_capacity(markdown.len() * 3 / 2);
    html::push_html(&mut body, speech_bubbles(parser));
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
    fn converts_speech_block_into_bubble() {
        let html = markdown_to_html("```speech nawa\nHello\n```");
        assert!(html.starts_with("<div class=\"speech\""));
        assert!(html.contains("src=\"https://image.nawawan.com/characters/nawa.png\""));
        assert!(html.contains("alt=\"nawa\""));
        assert!(html.contains("Hello"));
        assert!(html.ends_with("</div></div>"));
        assert!(!html.contains("<pre>"));
    }

    #[test]
    fn keeps_speech_without_character_as_code_block() {
        let html = markdown_to_html("```speech\nHello\n```");
        assert!(html.starts_with("<pre><code class=\"language-speech\">"));
    }

    #[test]
    fn converts_math() {
        assert_eq!(
            markdown_to_html("$x^2$"),
            "<p><span class=\"math math-inline\">x^2</span></p>\n"
        );
    }

    #[test]
    fn converts_footnote() {
        let html = markdown_to_html("text[^1]\n\n[^1]: note");
        assert!(html.contains("class=\"footnote-reference\""));
        assert!(html.contains("class=\"footnote-definition\""));
    }
}
