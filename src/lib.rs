use js_sys::Object;
use js_sys::Reflect;
use wasm_bindgen::prelude::*;

use exif::Tag;

#[wasm_bindgen]
pub fn parse_exif(data: &[u8]) -> JsValue {
    let mut buf = std::io::Cursor::new(data);
    let exif = match exif::Reader::new().read_from_container(&mut buf) {
        Ok(e) => e,
        Err(_) => return Object::new().into(),
    };

    let obj = Object::new();

    let get_str = |tag: Tag| -> Option<String> {
        exif.get_field(tag, exif::In::PRIMARY).map(|f| {
            let s = f.display_value().to_string();
            // kamadak-exif wraps ASCII values in quotes, strip them
            s.trim_matches('"').to_string()
        })
    };

    if let Some(v) = get_str(Tag::Make) {
        Reflect::set(&obj, &"make".into(), &JsValue::from_str(&v)).ok();
    }
    if let Some(v) = get_str(Tag::Model) {
        Reflect::set(&obj, &"model".into(), &JsValue::from_str(&v)).ok();
    }
    if let Some(v) = get_str(Tag::FocalLength) {
        Reflect::set(&obj, &"focal_length".into(), &JsValue::from_str(&v)).ok();
    }
    if let Some(v) = get_str(Tag::FNumber) {
        Reflect::set(&obj, &"aperture".into(), &JsValue::from_str(&v)).ok();
    }
    if let Some(v) = get_str(Tag::ExposureTime) {
        Reflect::set(&obj, &"exposure_time".into(), &JsValue::from_str(&v)).ok();
    }
    if let Some(v) = get_str(Tag::FocalLengthIn35mmFilm) {
        Reflect::set(&obj, &"focal_length_35mm".into(), &JsValue::from_str(&v)).ok();
    }
    if let Some(v) = get_str(Tag::PhotographicSensitivity) {
        Reflect::set(&obj, &"iso".into(), &JsValue::from_str(&v)).ok();
    }

    obj.into()
}
