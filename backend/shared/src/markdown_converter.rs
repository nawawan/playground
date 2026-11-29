use anyhow::Error;
use pulldown_cmark::{CodeBlockKind, CowStr::Borrowed, Event, Options, Parser, Tag, TagEnd, html};

pub fn convert(markdown: &str) -> Result<String, Error> {
    let options = Options::ENABLE_TABLES
        | Options::ENABLE_FOOTNOTES
        | Options::ENABLE_STRIKETHROUGH
        | Options::ENABLE_MATH
        | Options::ENABLE_TASKLISTS;

    let parser = Parser::new_ext(markdown, options);

    let mut is_speech = false;
    let events = parser.map(|event| {
        match event {
            Event::Start(Tag::CodeBlock(CodeBlockKind::Fenced(Borrowed(ref info))))
                => {
                    let mut parts = info.split_whitespace();
                    match (parts.next(), parts.next()) {
                        (Some("speech"), Some(character)) => {
                            is_speech = true;
                            Event::Html(format!(
                                "<div class=\"speech\" style=\"display:flex;align-items:flex-start;gap:16px;\"><div class=\"character\"><img src=\"https://image.nawawan.com/characters/{}.png\" alt=\"{character}\" style=\"width:64px;height:64px;border-radius:50%;\"></div><div class=\"speech-text\" style=\"border:1px solid #ccc;border-radius:12px;padding:16px;\">",
                                character
                            ).into()
                            )
                        }
                        _ => event
                    }
                }
            Event::End(TagEnd::CodeBlock) => {
                if is_speech {
                    is_speech = false;
                    Event::Html("</div></div>".into())
                }
                else {
                    event
                }
            }
            _ => event
        }
    });

    let mut body = String::new();
    html::push_html(&mut body, events);

    Ok(body)
}

#[cfg(test)]
mod test {
    use super::*;

    #[test]
    fn run_convert() {
        let markdown = r#"
```speech character1
Hello
```"#;
        let html = convert(markdown).unwrap();
        println!("{}", html);
    }
}
