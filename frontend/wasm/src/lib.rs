//! frontend 共通の wasm ライブラリ。
//!
//! - [`maze`]: 迷路の生成・canvas 描画 (maze-creator)
//! - [`markdown`]: Markdown → HTML 変換 (blog editor のプレビュー。backend と同じ pulldown-cmark を使う)
pub mod markdown;
pub mod maze;

use wasm_bindgen::prelude::*;

#[wasm_bindgen(start)]
pub fn start() {
    #[cfg(debug_assertions)]
    console_error_panic_hook::set_once();
    wasm_logger::init(wasm_logger::Config::new(log::Level::Error));
}
